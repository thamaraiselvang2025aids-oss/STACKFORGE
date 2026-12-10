import path from 'path';
import { resolveConfiguration, validateDependencies } from './dependencyResolver.js';
import { generateServerFiles } from './templates/serverTemplates.js';
import { generateClientFiles } from './templates/clientTemplates.js';
import { generateRootFiles } from './templates/rootTemplates.js';

export function sanitizeRelativePath(filePath) {
  const normalized = path.posix.normalize(filePath.replace(/\\/g, '/'));
  if (normalized.startsWith('..') || path.posix.isAbsolute(normalized)) {
    throw new Error(`Unsafe file path detected: ${filePath}`);
  }
  return normalized;
}

function buildFileTree(files) {
  const root = [];
  const dirMap = new Map();

  for (const file of files) {
    const parts = file.path.split('/');
    let currentLevel = root;
    let currentPath = '';

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      const isFile = i === parts.length - 1;

      if (isFile) {
        currentLevel.push({
          name: part,
          path: file.path,
          type: 'file',
          language: file.language,
        });
      } else {
        if (!dirMap.has(currentPath)) {
          const dirNode = {
            name: part,
            path: currentPath,
            type: 'folder',
            children: [],
          };
          dirMap.set(currentPath, dirNode);
          currentLevel.push(dirNode);
        }
        currentLevel = dirMap.get(currentPath).children;
      }
    }
  }

  return root;
}

export function generateProjectCode(configuration) {
  const validation = validateDependencies(configuration);
  const cfg = resolveConfiguration(configuration);

  const serverFiles = generateServerFiles(cfg);
  const clientFiles = generateClientFiles(cfg);
  const preliminaryPaths = [...serverFiles, ...clientFiles].map((f) => f.path);
  const rootFiles = generateRootFiles(cfg, preliminaryPaths);

  const allFiles = [...rootFiles, ...serverFiles, ...clientFiles].map((f) => ({
    ...f,
    path: sanitizeRelativePath(f.path),
  }));

  const tree = buildFileTree(allFiles);

  return {
    warnings: validation.warnings,
    manifest: allFiles.map((f) => ({ path: f.path, language: f.language })),
    files: allFiles,
    tree,
    summary: {
      projectName: cfg.projectName,
      identifier: cfg.identifier,
      totalFiles: allFiles.length,
      clientDir: cfg.clientDir,
      serverDir: cfg.serverDir,
      authEnabled: cfg.authEnabled,
    },
  };
}
