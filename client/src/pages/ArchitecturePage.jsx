import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ReactFlow, Background, Controls, Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Code2, Download } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useProjectStore } from '../store/useProjectStore';

const categoryColors = {
  frontend: 'border-blue-500/50 bg-blue-950/40',
  middleware: 'border-violet-500/50 bg-violet-950/40',
  backend: 'border-emerald-500/50 bg-emerald-950/40',
  database: 'border-amber-500/50 bg-amber-950/40',
  integration: 'border-slate-500/50 bg-slate-900',
};

function CustomNode({ data }) {
  const color = categoryColors[data.category] || categoryColors.integration;
  return (
    <div className={`px-4 py-3 rounded-xl border ${color} text-slate-100 min-w-[200px] shadow-sm`}>
      <Handle type="target" position={Position.Left} className="!bg-blue-500" />
      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{data.category}</div>
      <div className="font-semibold text-sm mt-0.5">{data.label}</div>
      <div className="text-xs text-slate-300 mt-1">{data.subtitle}</div>
      {data.details && <div className="text-[11px] text-slate-400 mt-1.5">{data.details}</div>}
      <Handle type="source" position={Position.Right} className="!bg-blue-500" />
    </div>
  );
}

export default function ArchitecturePage() {
  const { architecture, configuration } = useProjectStore();
  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);

  return (
    <AppLayout>
      <div className="h-[calc(100vh-4rem)] flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Architecture Visualizer</h1>
            <p className="text-sm text-slate-500">
              Dynamic system topology for <span className="font-medium text-slate-300">{configuration.projectName}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/preview"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Code2 className="w-4 h-4" /> Preview Code
            </Link>
            <Link
              to="/export"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500"
            >
              <Download className="w-4 h-4" /> Export ZIP
            </Link>
          </div>
        </div>

        <div className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
          {architecture?.nodes?.length ? (
            <ReactFlow
              nodes={architecture.nodes}
              edges={architecture.edges}
              nodeTypes={nodeTypes}
              fitView
              colorMode="dark"
            >
              <Background gap={18} size={1} color="#1e293b" />
              <Controls />
            </ReactFlow>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-500">
              Generate a project in the Project Builder to view its architecture diagram.
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
