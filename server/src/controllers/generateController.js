import archiver from 'archiver';
import { projectConfigSchema } from '../validators/projectValidator.js';
import { validateDependencies } from '../services/codeGenerator/dependencyResolver.js';
import { generateArchitecture } from '../services/architectureService.js';
import { generateProjectCode, sanitizeRelativePath } from '../services/codeGenerator/index.js';
import { AppError } from '../middleware/errorHandler.js';

function parseConfig(body) {
  const config = body?.configuration || body;
  const parsed = projectConfigSchema.safeParse(config);
  if (!parsed.success) {
    throw new AppError('Invalid project configuration', 400, parsed.error.flatten().fieldErrors);
  }
  return parsed.data;
}

export async function validateConfig(req, res, next) {
  try {
    const config = parseConfig(req.body);
    const result = validateDependencies(config);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function buildArchitecture(req, res, next) {
  try {
    const config = parseConfig(req.body);
    const architecture = generateArchitecture(config);
    res.json({ success: true, data: { architecture } });
  } catch (err) {
    next(err);
  }
}

export async function previewCode(req, res, next) {
  try {
    const config = parseConfig(req.body);
    const generated = generateProjectCode(config);
    res.json({ success: true, data: generated });
  } catch (err) {
    next(err);
  }
}

export async function exportZip(req, res, next) {
  try {
    const config = parseConfig(req.body);
    const generated = generateProjectCode(config);
    const folderName = config.identifier || 'stackforge-project';

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${folderName}.zip"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.on('error', (err) => next(err));
    archive.pipe(res);

    for (const file of generated.files) {
      const safePath = sanitizeRelativePath(file.path);
      archive.append(file.content, { name: `${folderName}/${safePath}` });
    }

    await archive.finalize();
  } catch (err) {
    next(err);
  }
}
