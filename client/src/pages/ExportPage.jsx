import { useState } from 'react';
import { Download, RefreshCw, Terminal } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useProjectStore } from '../store/useProjectStore';
import api from '../services/api';

export default function ExportPage() {
  const { configuration, generated, createAndGenerate } = useProjectStore();
  const [downloading, setDownloading] = useState(false);

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      const response = await api.post(
        '/generate/export',
        { configuration },
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${configuration.identifier || 'stackforge-project'}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Export Project</h1>
            <p className="text-sm text-slate-500 mt-1">Download your complete MERN boilerplate as a ZIP archive.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => createAndGenerate(configuration)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RefreshCw className="w-4 h-4" /> Regenerate
            </button>
            <button
              onClick={handleDownloadZip}
              disabled={downloading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> {downloading ? 'Preparing ZIP...' : 'Download ZIP'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <h2 className="font-semibold">Project Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Name</p>
              <p className="font-medium">{configuration.projectName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Identifier</p>
              <p className="font-mono">{configuration.identifier}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Files</p>
              <p className="font-medium">{generated?.summary?.totalFiles || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Auth</p>
              <p className="uppercase">{configuration.technologies.auth}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-3">
          <h2 className="font-semibold flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-500" /> Installation Instructions
          </h2>
          <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto">
{`unzip ${configuration.identifier}.zip
cd ${configuration.identifier}
npm install --prefix ${configuration.structure.serverFolder}
npm install --prefix ${configuration.structure.clientFolder}
cp ${configuration.structure.serverFolder}/.env.example ${configuration.structure.serverFolder}/.env
npm run dev --prefix ${configuration.structure.serverFolder}
npm run dev --prefix ${configuration.structure.clientFolder}`}
          </pre>
        </div>
      </div>
    </AppLayout>
  );
}
