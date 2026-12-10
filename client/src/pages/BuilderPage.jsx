import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Rocket } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useProjectStore } from '../store/useProjectStore';

const STEPS = ['Basic Info', 'Technologies', 'Features', 'Structure', 'Review'];

const FEATURE_LIST = [
  { id: 'authentication', label: 'JWT Authentication' },
  { id: 'registration_login', label: 'User Registration & Login' },
  { id: 'rbac', label: 'Role-Based Access Control (RBAC)' },
  { id: 'crud', label: 'CRUD Operations' },
  { id: 'admin_dashboard', label: 'Admin Dashboard' },
  { id: 'user_dashboard', label: 'User Dashboard' },
  { id: 'rest_api', label: 'REST API' },
  { id: 'file_uploads', label: 'File Uploads' },
  { id: 'search_filtering', label: 'Search & Filtering' },
  { id: 'pagination', label: 'Pagination' },
  { id: 'form_validation', label: 'Form Validation (Zod)' },
  { id: 'error_handling', label: 'Centralized Error Handling' },
  { id: 'logging', label: 'Request Logging' },
  { id: 'env_config', label: 'Environment Configuration' },
];

export default function BuilderPage() {
  const [step, setStep] = useState(0);
  const { configuration, setConfiguration, createAndGenerate, loading, error } = useProjectStore();
  const navigate = useNavigate();

  const updateField = (key, value) => {
    setConfiguration((prev) => ({ ...prev, [key]: value }));
  };

  const toggleFeature = (id) => {
    setConfiguration((prev) => {
      const exists = prev.selectedFeatures.includes(id);
      return {
        ...prev,
        selectedFeatures: exists
          ? prev.selectedFeatures.filter((f) => f !== id)
          : [...prev.selectedFeatures, id],
      };
    });
  };

  const handleGenerate = async () => {
    const project = await createAndGenerate(configuration);
    if (project) {
      navigate('/architecture');
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Project Builder</h1>
          <p className="text-sm text-slate-500 mt-1">Configure your MERN stack, features, and folder structure.</p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              onClick={() => setStep(idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap border transition ${
                idx === step
                  ? 'bg-blue-600 text-white border-blue-600'
                  : idx < step
                  ? 'bg-blue-600/10 text-blue-500 border-blue-500/30'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500'
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Project Name</label>
                <input
                  type="text"
                  value={configuration.projectName}
                  onChange={(e) => {
                    const name = e.target.value;
                    updateField('projectName', name);
                    updateField('identifier', name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mern-app');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Project Identifier (slug)</label>
                <input
                  type="text"
                  value={configuration.identifier}
                  onChange={(e) => updateField('identifier', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Application Category</label>
                <select
                  value={configuration.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="saas">SaaS Platform</option>
                  <option value="ecommerce">E-Commerce</option>
                  <option value="internal-tool">Internal Tool</option>
                  <option value="crm">CRM</option>
                  <option value="api-platform">API Platform</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <textarea
                  rows={3}
                  value={configuration.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Frontend Framework', value: 'React + Vite' },
                { label: 'Backend Framework', value: 'Node.js + Express' },
                { label: 'Database', value: 'MongoDB + Mongoose' },
                { label: 'CSS Framework', value: 'Tailwind CSS' },
                { label: 'API Architecture', value: 'REST API' },
              ].map((item) => (
                <div key={item.label} className="p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="font-medium mt-1">{item.value}</p>
                </div>
              ))}
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Authentication Method</p>
                <select
                  value={configuration.technologies.auth}
                  onChange={(e) =>
                    setConfiguration((prev) => ({
                      ...prev,
                      technologies: { ...prev.technologies, auth: e.target.value },
                    }))
                  }
                  className="mt-1 w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-sm"
                >
                  <option value="jwt">JWT (JSON Web Tokens)</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FEATURE_LIST.map((f) => {
                const selected = configuration.selectedFeatures.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFeature(f.id)}
                    className={`flex items-center justify-between p-3.5 rounded-lg border text-left text-sm transition ${
                      selected
                        ? 'border-blue-500 bg-blue-600/10 text-blue-400'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{f.label}</span>
                    {selected && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Architecture Pattern</label>
                <select
                  value={configuration.structure.architecturePattern}
                  onChange={(e) =>
                    setConfiguration((prev) => ({
                      ...prev,
                      structure: { ...prev.structure, architecturePattern: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="mvc">MVC Architecture (Models, Views, Controllers)</option>
                  <option value="feature-based">Feature-Based Architecture</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Frontend Folder Name</label>
                  <input
                    type="text"
                    value={configuration.structure.clientFolder}
                    onChange={(e) =>
                      setConfiguration((prev) => ({
                        ...prev,
                        structure: { ...prev.structure, clientFolder: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Backend Folder Name</label>
                  <input
                    type="text"
                    value={configuration.structure.serverFolder}
                    onChange={(e) =>
                      setConfiguration((prev) => ({
                        ...prev,
                        structure: { ...prev.structure, serverFolder: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-slate-500 text-xs">Project</p>
                  <p className="font-semibold">{configuration.projectName}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Identifier</p>
                  <p className="font-mono">{configuration.identifier}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Pattern</p>
                  <p className="uppercase">{configuration.structure.architecturePattern}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Auth</p>
                  <p className="uppercase">{configuration.technologies.auth}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-2">Selected Features ({configuration.selectedFeatures.length})</p>
                <div className="flex flex-wrap gap-2">
                  {configuration.selectedFeatures.map((f) => (
                    <span key={f} className="px-2.5 py-1 rounded-md bg-blue-600/15 text-blue-400 text-xs">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              <Rocket className="w-4 h-4" /> {loading ? 'Generating...' : 'Generate Project'}
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
