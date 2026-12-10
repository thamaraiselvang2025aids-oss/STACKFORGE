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

export default function Dashboard() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.get('/health').then((res) => setHealth(res.data)).catch(() => setHealth({ status: 'offline' }));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">${cfg.projectName}</h1>
        <p className="text-slate-400">${cfg.description}</p>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">API Status</p>
          <p className="text-lg font-semibold text-blue-400">{health?.status || 'checking...'}</p>
        </div>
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
