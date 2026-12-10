import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderKanban, Sparkles, Trash2, ArrowRight } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuthStore } from '../store/useAuthStore';
import { useProjectStore, defaultConfiguration } from '../store/useProjectStore';

const templates = [
  {
    name: 'SaaS Starter',
    desc: 'JWT Auth + RBAC + CRUD + Admin Dashboard',
    config: {
      ...defaultConfiguration,
      projectName: 'SaaS Starter',
      identifier: 'saas-starter',
      category: 'saas',
      selectedFeatures: ['authentication', 'registration_login', 'rbac', 'crud', 'admin_dashboard', 'user_dashboard', 'rest_api', 'form_validation', 'error_handling', 'logging', 'env_config'],
    },
  },
  {
    name: 'REST API Platform',
    desc: 'Express + MongoDB + Search + Pagination + Logging',
    config: {
      ...defaultConfiguration,
      projectName: 'API Platform',
      identifier: 'api-platform',
      category: 'api-platform',
      selectedFeatures: ['authentication', 'crud', 'rest_api', 'search_filtering', 'pagination', 'error_handling', 'logging', 'env_config'],
    },
  },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { projects, fetchProjects, loadProject, deleteProject, setConfiguration, loading } = useProjectStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const startFromTemplate = (tpl) => {
    setConfiguration(tpl.config);
    navigate('/builder');
  };

  const openProject = async (project) => {
    await loadProject(project);
    navigate('/architecture');
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name || 'Developer'}</h1>
            <p className="text-sm text-slate-500 mt-1">Manage your MERN architectures and generated projects.</p>
          </div>
          <button
            onClick={() => {
              setConfiguration(defaultConfiguration);
              navigate('/builder');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition"
          >
            <Plus className="w-4 h-4" /> Create New Project
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <p className="text-xs font-medium text-slate-500 uppercase">Total Projects</p>
            <p className="text-2xl font-bold mt-2">{projects.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <p className="text-xs font-medium text-slate-500 uppercase">Generated Architectures</p>
            <p className="text-2xl font-bold mt-2">{projects.filter((p) => p.architecture?.nodes?.length).length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <p className="text-xs font-medium text-slate-500 uppercase">Stack Target</p>
            <p className="text-2xl font-bold mt-2 text-blue-500">MERN</p>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-500" /> Quick-Start Templates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tpl) => (
              <div
                key={tpl.name}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-semibold">{tpl.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{tpl.desc}</p>
                </div>
                <button
                  onClick={() => startFromTemplate(tpl)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-blue-500" /> Recent Projects
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Loading projects...</p>
          ) : projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
              No projects yet. Click &quot;Create New Project&quot; to launch the StackForge builder.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((p) => (
                <div
                  key={p._id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-base">{p.projectName}</h3>
                      <button
                        onClick={() => deleteProject(p._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Delete project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{p.description || 'No description'}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(p.selectedFeatures || []).slice(0, 4).map((f) => (
                        <span key={f} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => openProject(p)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-500 hover:text-blue-400"
                  >
                    Open Architecture & Code <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
