export function generateServerFiles(cfg) {
  const files = [];
  const s = cfg.serverDir;

  const dependencies = {
    cors: '^2.8.5',
    dotenv: '^16.4.7',
    express: '^4.21.2',
    helmet: '^8.0.0',
    mongoose: '^8.9.5',
  };

  if (cfg.authEnabled) {
    dependencies.bcrypt = '^5.1.1';
    dependencies.jsonwebtoken = '^9.0.2';
  }
  if (cfg.formValidation) {
    dependencies.zod = '^3.24.1';
  }
  if (cfg.fileUploads) {
    dependencies.multer = '^1.4.5-lts.1';
  }

  files.push({
    path: `${s}/package.json`,
    language: 'json',
    content: JSON.stringify(
      {
        name: `${cfg.identifier}-server`,
        version: '1.0.0',
        description: cfg.description,
        main: 'src/server.js',
        type: 'module',
        scripts: {
          start: 'node src/server.js',
          dev: 'nodemon src/server.js',
        },
        dependencies,
        devDependencies: {
          nodemon: '^3.1.9',
        },
      },
      null,
      2
    ),
  });

  files.push({
    path: `${s}/.env.example`,
    language: 'plaintext',
    content: [
      'PORT=5000',
      `MONGODB_URI=mongodb://127.0.0.1:27017/${cfg.identifier}`,
      cfg.authEnabled ? 'JWT_SECRET=replace_with_a_long_random_secret' : null,
      cfg.authEnabled ? 'JWT_EXPIRES_IN=7d' : null,
      'CLIENT_URL=http://localhost:5173',
      'NODE_ENV=development',
    ]
      .filter(Boolean)
      .join('\n') + '\n',
  });

  files.push({
    path: `${s}/src/config/db.js`,
    language: 'javascript',
    content: `import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/${cfg.identifier}';
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
`,
  });

  files.push({
    path: `${s}/src/middleware/errorHandler.js`,
    language: 'javascript',
    content: `export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}
`,
  });

  if (cfg.logging) {
    files.push({
      path: `${s}/src/middleware/logger.js`,
      language: 'javascript',
      content: `export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.originalUrl} \${res.statusCode} (\${ms}ms)\`);
  });
  next();
}
`,
    });
  }

  if (cfg.authEnabled) {
    files.push({
      path: `${s}/src/models/User.js`,
      language: 'javascript',
      content: `import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    ${cfg.rbac ? "role: { type: String, enum: ['user', 'admin'], default: 'user' }," : ''}
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
`,
    });

    files.push({
      path: `${s}/src/middleware/auth.js`,
      language: 'javascript',
      content: `import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export async function protect(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}
${
  cfg.rbac
    ? `
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    next();
  };
}
`
    : ''
}`,
    });

    files.push({
      path: `${s}/src/controllers/authController.js`,
      language: 'javascript',
      content: `import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      data: { user: { id: user._id, name: user.name, email: user.email${cfg.rbac ? ', role: user.role' : ''} }, token },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = signToken(user._id);
    res.json({
      success: true,
      data: { user: { id: user._id, name: user.name, email: user.email${cfg.rbac ? ', role: user.role' : ''} }, token },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.json({ success: true, data: { user: req.user } });
}
`,
    });

    files.push({
      path: `${s}/src/routes/authRoutes.js`,
      language: 'javascript',
      content: `import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
`,
    });
  }

  if (cfg.crud) {
    files.push({
      path: `${s}/src/models/Item.js`,
      language: 'javascript',
      content: `import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    ${cfg.authEnabled ? "owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }," : ''}
  },
  { timestamps: true }
);

export const Item = mongoose.model('Item', itemSchema);
`,
    });

    files.push({
      path: `${s}/src/controllers/itemController.js`,
      language: 'javascript',
      content: `import { Item } from '../models/Item.js';

export async function getItems(req, res, next) {
  try {
    const filter = {};
    ${cfg.authEnabled ? 'if (req.user) filter.owner = req.user._id;' : ''}
    ${cfg.searchFiltering ? 'if (req.query.q) filter.title = { $regex: req.query.q, $options: "i" };' : ''}
    ${cfg.pagination ? 'const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(50, Number(req.query.limit) || 10);' : ''}
    const query = Item.find(filter).sort({ createdAt: -1 });
    ${cfg.pagination ? 'query.skip((page - 1) * limit).limit(limit);' : ''}
    const items = await query;
    res.json({ success: true, data: { items } });
  } catch (err) {
    next(err);
  }
}

export async function createItem(req, res, next) {
  try {
    const payload = { ...req.body${cfg.authEnabled ? ', owner: req.user._id' : ''} };
    const item = await Item.create(payload);
    res.status(201).json({ success: true, data: { item } });
  } catch (err) {
    next(err);
  }
}

export async function deleteItem(req, res, next) {
  try {
    const filter = { _id: req.params.id${cfg.authEnabled ? ', owner: req.user._id' : ''} };
    const item = await Item.findOneAndDelete(filter);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    next(err);
  }
}
`,
    });

    files.push({
      path: `${s}/src/routes/itemRoutes.js`,
      language: 'javascript',
      content: `import { Router } from 'express';
import { getItems, createItem, deleteItem } from '../controllers/itemController.js';
${cfg.authEnabled ? "import { protect } from '../middleware/auth.js';" : ''}

const router = Router();
${cfg.authEnabled ? 'router.use(protect);' : ''}
router.get('/', getItems);
router.post('/', createItem);
router.delete('/:id', deleteItem);

export default router;
`,
    });
  }

  if (cfg.fileUploads) {
    files.push({
      path: `${s}/src/routes/uploadRoutes.js`,
      language: 'javascript',
      content: `import { Router } from 'express';
import multer from 'multer';
${cfg.authEnabled ? "import { protect } from '../middleware/auth.js';" : ''}

const upload = multer({ dest: 'uploads/' });
const router = Router();
${cfg.authEnabled ? 'router.use(protect);' : ''}

router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  res.status(201).json({ success: true, data: { filename: req.file.filename, originalname: req.file.originalname, size: req.file.size } });
});

export default router;
`,
    });
  }

  if (cfg.adminDashboard) {
    files.push({
      path: `${s}/src/routes/adminRoutes.js`,
      language: 'javascript',
      content: `import { Router } from 'express';
import { protect${cfg.rbac ? ', authorize' : ''} } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = Router();
router.use(protect${cfg.rbac ? ", authorize('admin')" : ''});

router.get('/stats', async (_req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    res.json({ success: true, data: { totalUsers } });
  } catch (err) {
    next(err);
  }
});

export default router;
`,
    });
  }

  files.push({
    path: `${s}/src/app.js`,
    language: 'javascript',
    content: `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
${cfg.logging ? "import { requestLogger } from './middleware/logger.js';" : ''}
${cfg.authEnabled ? "import authRoutes from './routes/authRoutes.js';" : ''}
${cfg.crud ? "import itemRoutes from './routes/itemRoutes.js';" : ''}
${cfg.fileUploads ? "import uploadRoutes from './routes/uploadRoutes.js';" : ''}
${cfg.adminDashboard ? "import adminRoutes from './routes/adminRoutes.js';" : ''}

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
${cfg.logging ? 'app.use(requestLogger);' : ''}

app.get('/api/health', (_req, res) => {
  res.json({ success: true, service: '${cfg.identifier}', status: 'ok' });
});

${cfg.authEnabled ? "app.use('/api/auth', authRoutes);" : ''}
${cfg.crud ? "app.use('/api/items', itemRoutes);" : ''}
${cfg.fileUploads ? "app.use('/api/uploads', uploadRoutes);" : ''}
${cfg.adminDashboard ? "app.use('/api/admin', adminRoutes);" : ''}

app.use(errorHandler);
export default app;
`,
  });

  files.push({
    path: `${s}/src/server.js`,
    language: 'javascript',
    content: `import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(\`${cfg.projectName} server listening on port \${PORT}\`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
`,
  });

  return files;
}
