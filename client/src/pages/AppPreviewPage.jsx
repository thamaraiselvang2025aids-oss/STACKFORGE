import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Monitor,
  Smartphone,
  CheckCircle2,
  Lock,
  Database,
  Layout,
  Download,
  Search,
  Upload,
  Shield,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useProjectStore } from '../store/useProjectStore';

const CATEGORY_PRESETS = {
  saas: {
    itemLabel: 'Project',
    items: ['Workspace Onboarding', 'Billing Integration'],
    metrics: [
      { label: 'Active Users', value: '1,240' },
      { label: 'MRR', value: '$4,890' },
    ],
  },
  ecommerce: {
    itemLabel: 'Product',
    items: ['Wireless Headphones — $129', 'Mechanical Keyboard — $89'],
    metrics: [
      { label: 'Orders Today', value: '84' },
      { label: 'Revenue', value: '$6,420' },
    ],
  },
  crm: {
    itemLabel: 'Lead',
    items: ['Acme Corp — Qualified', 'Globex Inc — Proposal Sent'],
    metrics: [
      { label: 'Open Deals', value: '36' },
      { label: 'Pipeline', value: '$92,000' },
    ],
  },
  'api-platform': {
    itemLabel: 'Endpoint',
    items: ['GET /v1/users — 99.98% uptime', 'POST /v1/webhooks — 14ms avg'],
    metrics: [
      { label: 'Requests / min', value: '3,410' },
      { label: 'Error Rate', value: '0.02%' },
    ],
  },
  'internal-tool': {
    itemLabel: 'Ticket',
    items: ['Provision staging DB', 'Audit IAM permissions'],
    metrics: [
      { label: 'Open Tasks', value: '19' },
      { label: 'Resolved', value: '142' },
    ],
  },
  custom: {
    itemLabel: 'Item',
    items: ['Sample Item 1', 'Sample Item 2'],
    metrics: [
      { label: 'Records', value: '128' },
      { label: 'Status', value: 'Healthy' },
    ],
  },
};

export default function AppPreviewPage() {
  const { configuration } = useProjectStore();
  const [viewport, setViewport] = useState('desktop');
  const [activeTab, setActiveTab] = useState('dashboard');

  const features = configuration.selectedFeatures || [];
  const authEnabled = configuration.technologies?.auth === 'jwt' || features.includes('authentication');
  const crudEnabled = features.includes('crud');
  const searchEnabled = features.includes('search_filtering');
  const paginationEnabled = features.includes('pagination');
  const uploadsEnabled = features.includes('file_uploads');
  const adminEnabled = features.includes('admin_dashboard');
  const rbacEnabled = features.includes('rbac');

  const preset = CATEGORY_PRESETS[configuration.category] || CATEGORY_PRESETS.custom;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">App Preview (Interactive Mockup)</h1>
            <p className="text-sm text-slate-600 mt-1">
              Live visual preview of <span className="font-semibold">{configuration.projectName}</span> ({configuration.category})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-2 rounded-lg border text-sm ${
                viewport === 'desktop' ? 'bg-violet-500/15 border-violet-300 text-violet-700' : 'border-orange-200 text-slate-600'
              }`}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-2 rounded-lg border text-sm ${
                viewport === 'mobile' ? 'bg-violet-500/15 border-violet-300 text-violet-700' : 'border-orange-200 text-slate-600'
              }`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <Link to="/export" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium glow-btn">
              <Download className="w-4 h-4" /> Export ZIP
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Figma-style Canvas */}
          <div className="lg:col-span-3 glass-card rounded-2xl p-6 flex justify-center bg-slate-100/60">
            <div
              className={`rounded-xl border border-slate-300 bg-slate-950 text-slate-100 shadow-xl overflow-hidden transition-all duration-300 ${
                viewport === 'mobile' ? 'w-[360px]' : 'w-full'
              }`}
            >
              {/* Browser Chrome */}
              <div className="h-9 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <span className="font-mono text-[11px]">
                  http://localhost:5173/{activeTab === 'auth' ? 'login' : activeTab === 'admin' ? 'admin' : ''}
                </span>
                <span className="text-emerald-400 text-[11px]">API: ok</span>
              </div>

              {/* Simulated App Body */}
              <div className="p-6 space-y-5 min-h-[400px]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold">{configuration.projectName}</h2>
                      {rbacEnabled && (
                        <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 text-[10px] font-medium flex items-center gap-1">
                          <Shield className="w-3 h-3" /> RBAC
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{configuration.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTab('dashboard')}
                      className={`px-3 py-1 rounded text-xs ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                    >
                      Dashboard
                    </button>
                    {adminEnabled && (
                      <button
                        onClick={() => setActiveTab('admin')}
                        className={`px-3 py-1 rounded text-xs ${activeTab === 'admin' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                      >
                        Admin
                      </button>
                    )}
                    {authEnabled && (
                      <button
                        onClick={() => setActiveTab('auth')}
                        className={`px-3 py-1 rounded text-xs ${activeTab === 'auth' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                      >
                        Auth Screen
                      </button>
                    )}
                  </div>
                </div>

                {activeTab === 'auth' && authEnabled ? (
                  <div className="max-w-xs mx-auto rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                    <p className="font-semibold text-sm">Sign In / Register</p>
                    <div className="h-8 rounded bg-slate-950 border border-slate-800 px-3 flex items-center text-xs text-slate-500">user@example.com</div>
                    <div className="h-8 rounded bg-slate-950 border border-slate-800 px-3 flex items-center text-xs text-slate-500">••••••••</div>
                    <div className="h-8 rounded bg-blue-600 flex items-center justify-center text-xs font-medium">Sign In (JWT)</div>
                  </div>
                ) : activeTab === 'admin' && adminEnabled ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {preset.metrics.map((m) => (
                        <div key={m.label} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                          <p className="text-[11px] text-slate-400">{m.label}</p>
                          <p className="text-lg font-bold text-blue-400 mt-1">{m.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                      Admin Role Guard active — manage users, roles, and audit logs.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {preset.metrics.map((m) => (
                        <div key={m.label} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                          <p className="text-[11px] text-slate-400">{m.label}</p>
                          <p className="text-base font-bold text-slate-100 mt-0.5">{m.value}</p>
                        </div>
                      ))}
                    </div>

                    {searchEnabled && (
                      <div className="h-9 rounded-lg bg-slate-900 border border-slate-800 px-3 flex items-center gap-2 text-xs text-slate-500">
                        <Search className="w-3.5 h-3.5" /> Search {preset.itemLabel.toLowerCase()}s...
                      </div>
                    )}

                    {crudEnabled ? (
                      <>
                        <div className="flex gap-2">
                          <div className="flex-1 h-9 rounded-lg bg-slate-900 border border-slate-800 px-3 flex items-center text-xs text-slate-500">
                            New {preset.itemLabel.toLowerCase()} title...
                          </div>
                          <div className="px-4 h-9 rounded-lg bg-blue-600 flex items-center text-xs font-medium">
                            Add {preset.itemLabel}
                          </div>
                        </div>
                        <div className="space-y-2">
                          {preset.items.map((item) => (
                            <div key={item} className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                              <span>{item}</span>
                              <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400">Delete</span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
                        Core API & Dashboard ready. Enable CRUD in the Builder to preview {preset.itemLabel.toLowerCase()} management.
                      </div>
                    )}

                    {uploadsEnabled && (
                      <div className="p-3 rounded-lg border border-dashed border-slate-700 bg-slate-900/50 flex items-center gap-2 text-xs text-slate-400">
                        <Upload className="w-3.5 h-3.5 text-blue-400" /> File Upload Dropzone (Multer)
                      </div>
                    )}

                    {paginationEnabled && (
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span>Page 1 of 5</span>
                        <div className="flex gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Prev</span>
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Next</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Feature & Workflow Inspector */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Layout className="w-4 h-4 text-violet-600" /> How It Works
            </h3>
            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Frontend:</strong> React + Vite + Tailwind + Zustand</span>
              </div>
              {authEnabled && (
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                  <span><strong>Auth:</strong> JWT Bearer tokens + bcrypt hashing</span>
                </div>
              )}
              <div className="flex items-start gap-2">
                <Database className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span><strong>Database:</strong> MongoDB + Mongoose schemas</span>
              </div>
            </div>

            <div className="pt-3 border-t border-orange-200/70">
              <p className="text-xs font-semibold text-slate-700 mb-2">Active Features ({features.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {features.map((f) => (
                  <span key={f} className="px-2 py-0.5 rounded-md bg-white/80 border border-orange-200 text-[11px] text-slate-700">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
