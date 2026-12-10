import { create } from 'zustand';
import api from '../services/api';

export const defaultConfiguration = {
  projectName: 'My MERN App',
  description: 'Full-stack MERN application generated with StackForge',
  category: 'saas',
  identifier: 'my-mern-app',
  technologies: {
    frontend: 'react-vite',
    backend: 'express',
    database: 'mongodb',
    css: 'tailwind',
    auth: 'jwt',
    api: 'rest',
  },
  selectedFeatures: ['authentication', 'registration_login', 'crud', 'rest_api', 'form_validation', 'error_handling', 'env_config'],
  structure: {
    architecturePattern: 'mvc',
    clientFolder: 'client',
    serverFolder: 'server',
    separateFrontendBackend: true,
  },
};

export const useProjectStore = create((set, get) => ({
  projects: [],
  activeProject: null,
  configuration: defaultConfiguration,
  architecture: { nodes: [], edges: [] },
  generated: null,
  loading: false,
  error: null,

  setConfiguration: (updater) =>
    set((state) => ({
      configuration: typeof updater === 'function' ? updater(state.configuration) : updater,
    })),

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/projects');
      set({ projects: data.data.projects, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load projects', loading: false });
    }
  },

  createAndGenerate: async (config) => {
    set({ loading: true, error: null });
    try {
      const archRes = await api.post('/generate/architecture', { configuration: config });
      const architecture = archRes.data.data.architecture;

      const projRes = await api.post('/projects', {
        projectName: config.projectName,
        description: config.description,
        configuration: config,
        selectedFeatures: config.selectedFeatures,
        architecture,
      });

      const previewRes = await api.post('/generate/preview', { configuration: config });

      set({
        activeProject: projRes.data.data.project,
        configuration: config,
        architecture,
        generated: previewRes.data.data,
        loading: false,
      });
      return projRes.data.data.project;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Generation failed', loading: false });
      return null;
    }
  },

  loadProject: async (project) => {
    set({
      activeProject: project,
      configuration: project.configuration,
      architecture: project.architecture || { nodes: [], edges: [] },
    });
    const previewRes = await api.post('/generate/preview', { configuration: project.configuration });
    set({ generated: previewRes.data.data });
  },

  deleteProject: async (id) => {
    await api.delete(`/projects/${id}`);
    set({ projects: get().projects.filter((p) => p._id !== id) });
  },
}));
