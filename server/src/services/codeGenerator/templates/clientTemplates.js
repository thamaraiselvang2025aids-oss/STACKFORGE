
export function generateClientFiles(cfg) {
  const files = [];
  const c = cfg.clientDir;

  files.push({
    path: `${c}/package.json`,
    language: 'json',
    content: JSON.stringify(
      {
        name: `${cfg.identifier}-client`,
        private: true,
        version: '1.0.0',
        type: 'module',
        scripts: {
          dev: 'vite',
          build: 'vite build',
          preview: 'vite preview',
        },
        dependencies: {
          axios: '^1.7.9',
          'lucide-react': '^0.469.0',
          react: '^18.3.1',
          'react-dom': '^18.3.1',
          'react-router-dom': '^7.1.1',
          zustand: '^5.0.3',
        },
        devDependencies: {
          '@vitejs/plugin-react': '^4.3.4',
          autoprefixer: '^10.4.20',
          postcss: '^8.4.49',
          tailwindcss: '^3.4.17',
        },
      },
      null,
      2
    ),
  });

  files.push({
    path: `${c}/index.html`,
    language: 'html',
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${cfg.projectName}</title>
  </head>
  <body class="bg-slate-950 text-slate-100 antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
  });

  files.push({
    path: `${c}/vite.config.js`,
    language: 'javascript',
    content: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
`,
  });

  files.push({
    path: `${c}/tailwind.config.js`,
    language: 'javascript',
    content: `export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [],
};
`,
  });

  files.push({
    path: `${c}/postcss.config.js`,
    language: 'javascript',
    content: `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`,
  });

  files.push({
    path: `${c}/src/index.css`,
    language: 'css',
    content: `@tailwind base;
@tailwind components;
@tailwind utilities;
`,
  });

  files.push({
    path: `${c}/src/services/api.js`,
    language: 'javascript',
    content: `import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

${
  cfg.authEnabled
    ? `api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});`
    : ''
}

export default api;
`,
  });

  if (cfg.authEnabled) {
    files.push({
      path: `${c}/src/store/useAuthStore.js`,
      language: 'javascript',
      content: `import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  login: async (email, password) => {
    set({ loading: true });
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.data.token);
    set({ user: data.data.user, token: data.data.token, loading: false });
  },
  register: async (name, email, password) => {
    set({ loading: true });
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('token', data.data.token);
    set({ user: data.data.user, token: data.data.token, loading: false });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },
}));
`,
    });
  }

  files.push({
    path: `${c}/src/pages/Dashboard.jsx`,
    language: 'javascript',
    content: `import { useEffect, useState } from 'react';
import api from '../services/api';
${cfg.authEnabled ? "import { useAuthStore } from '../store/useAuthStore';" : ''}

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  ${cfg.authEnabled ? 'const { user, token, login, register, logout } = useAuthStore();' : ''}
  ${cfg.authEnabled ? "const [isRegister, setIsRegister] = useState(false);\n  const [name, setName] = useState('');\n  const [email, setEmail] = useState('');\n  const [password, setPassword] = useState('');\n  const [authError, setAuthError] = useState('');" : ''}
  ${cfg.crud ? "const [items, setItems] = useState([]);\n  const [title, setTitle] = useState('');\n  const [description, setDescription] = useState('');" : ''}

  useEffect(() => {
    api.get('/health').then((res) => setHealth(res.data)).catch(() => setHealth({ status: 'offline' }));
  }, []);

  ${
    cfg.crud
      ? `const loadItems = async () => {
    try {
      const { data } = await api.get('/items');
      setItems(data.data.items || []);
    } catch {}
  };

  useEffect(() => {
    ${cfg.authEnabled ? 'if (token) loadItems();' : 'loadItems();'}
  }, [${cfg.authEnabled ? 'token' : ''}]);

  const handleCreateItem = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.post('/items', { title, description });
    setTitle('');
    setDescription('');
    loadItems();
  };

  const handleDeleteItem = async (id) => {
    await api.delete(\`/items/\${id}\`);
    loadItems();
  };`
      : ''
  }

  ${
    cfg.authEnabled
      ? `const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Authentication failed');
    }
  };`
      : ''
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">${cfg.projectName}</h1>
            <p className="text-slate-400">${cfg.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs bg-slate-900 border border-slate-800 text-blue-400">
              API: {health?.status || 'checking...'}
            </span>
            ${cfg.authEnabled ? '{token && <button onClick={logout} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs hover:bg-slate-700">Logout</button>}' : ''}
          </div>
        </div>

        ${
          cfg.authEnabled
            ? `{!token ? (
          <form onSubmit={handleAuth} className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4 max-w-md">
            <h2 className="text-lg font-semibold">{isRegister ? 'Create Account' : 'Sign In'}</h2>
            {authError && <p className="text-sm text-red-400">{authError}</p>}
            {isRegister && (
              <input
                type="text"
                required
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              />
            )}
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 text-sm font-medium hover:bg-blue-500">
              {isRegister ? 'Register' : 'Login'}
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              {isRegister ? 'Already have an account? Sign in' : 'Need an account? Register'}
            </button>
          </form>
        ) : (`
            : ''
        }
        ${
          cfg.crud
            ? `<div className="space-y-4">
            <form onSubmit={handleCreateItem} className="rounded-xl border border-slate-800 bg-slate-900 p-5 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="New item title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium hover:bg-blue-500">
                Add Item
              </button>
            </form>

            <div className="space-y-2">
              {items.map((item) => (
                <div key={item._id} className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    {item.description && <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>}
                  </div>
                  <button
                    onClick={() => handleDeleteItem(item._id)}
                    className="px-3 py-1 rounded bg-red-500/10 text-red-400 text-xs hover:bg-red-500/20"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>`
            : `<div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Authenticated as {user?.email || 'Guest'}</p>
          </div>`
        }
        ${cfg.authEnabled ? ')}' : ''}
      </div>
    </div>
  );
}
`,
  });

  files.push({
    path: `${c}/src/App.jsx`,
    language: 'javascript',
    content: `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
`,
  });

  files.push({
    path: `${c}/src/main.jsx`,
    language: 'javascript',
    content: `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`,
  });

  return files;
}
