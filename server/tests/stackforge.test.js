import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { generateArchitecture } from '../src/services/architectureService.js';
import { generateProjectCode, sanitizeRelativePath } from '../src/services/codeGenerator/index.js';
import { validateDependencies } from '../src/services/codeGenerator/dependencyResolver.js';

const sampleConfig = {
  projectName: 'Acme SaaS',
  description: 'A test SaaS application',
  category: 'saas',
  identifier: 'acme-saas',
  technologies: {
    frontend: 'react-vite',
    backend: 'express',
    database: 'mongodb',
    css: 'tailwind',
    auth: 'jwt',
    api: 'rest',
  },
  selectedFeatures: ['authentication', 'crud', 'rbac', 'search_filtering', 'pagination', 'logging'],
  structure: {
    architecturePattern: 'mvc',
    clientFolder: 'client',
    serverFolder: 'server',
    separateFrontendBackend: true,
  },
};

describe('StackForge Core & API Tests', () => {
  let mongod;
  let server;
  let baseUrl;
  let token;
  let createdProjectId;

  before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_stackforge_suite_12345';
    mongod = await MongoMemoryServer.create({ instance: { launchTimeout: 30000 } });
    await mongoose.connect(mongod.getUri());
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  it('validates dependencies and resolves configuration', () => {
    const res = validateDependencies(sampleConfig);
    assert.equal(res.valid, true);
    assert.equal(res.resolved.authEnabled, true);
    assert.equal(res.resolved.crud, true);
  });

  it('generates dynamic React Flow architecture', () => {
    const arch = generateArchitecture(sampleConfig);
    assert.ok(arch.nodes.length >= 6);
    assert.ok(arch.edges.length >= 5);
    assert.ok(arch.nodes.some((n) => n.id === 'auth-middleware'));
    assert.ok(arch.nodes.some((n) => n.id === 'logger'));
  });

  it('generates consistent client, server, and root files', () => {
    const generated = generateProjectCode(sampleConfig);
    const paths = generated.files.map((f) => f.path);
    assert.ok(paths.includes('package.json'));
    assert.ok(paths.includes('README.md'));
    assert.ok(paths.includes('server/src/server.js'));
    assert.ok(paths.includes('server/src/routes/authRoutes.js'));
    assert.ok(paths.includes('server/src/routes/itemRoutes.js'));
    assert.ok(paths.includes('client/src/App.jsx'));
  });

  it('blocks unsafe path traversal', () => {
    assert.throws(() => sanitizeRelativePath('../../etc/passwd'), /Unsafe file path/);
    assert.throws(() => sanitizeRelativePath('/etc/passwd'), /Unsafe file path/);
  });

  it('registers and logs in a user via API', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'test@stackforge.dev', password: 'password123' }),
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.equal(regData.success, true);
    assert.ok(regData.data.token);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@stackforge.dev', password: 'password123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    token = loginData.data.token;
    assert.ok(token);
  });

  it('creates, lists, and deletes a project', async () => {
    const createRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        projectName: sampleConfig.projectName,
        description: sampleConfig.description,
        configuration: sampleConfig,
        selectedFeatures: sampleConfig.selectedFeatures,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdProjectId = created.data.project._id;
    assert.ok(createdProjectId);

    const listRes = await fetch(`${baseUrl}/api/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.data.projects.length, 1);

    const delRes = await fetch(`${baseUrl}/api/projects/${createdProjectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delRes.status, 200);
  });

  it('exports a valid ZIP archive', async () => {
    const zipRes = await fetch(`${baseUrl}/api/generate/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ configuration: sampleConfig }),
    });
    assert.equal(zipRes.status, 200);
    assert.equal(zipRes.headers.get('content-type'), 'application/zip');
    const buf = Buffer.from(await zipRes.arrayBuffer());
    assert.ok(buf.length > 500);
    assert.equal(buf[0], 0x50); // 'P'
    assert.equal(buf[1], 0x4b); // 'K'
  });
});
