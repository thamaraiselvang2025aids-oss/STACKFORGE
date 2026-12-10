import { useState } from 'react';
import { Folder, FolderOpen, FileCode2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useProjectStore } from '../store/useProjectStore';

function TreeNode({ node, selectedPath, onSelect }) {
  const [open, setOpen] = useState(true);

  if (node.type === 'folder') {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs font-medium text-slate-300 hover:bg-slate-800/70 text-left"
        >
          {open ? <FolderOpen className="w-3.5 h-3.5 text-blue-400" /> : <Folder className="w-3.5 h-3.5 text-blue-400" />}
          <span>{node.name}</span>
        </button>
        {open && (
          <div className="pl-4 border-l border-slate-800 ml-2.5">
            {node.children.map((child) => (
              <TreeNode key={child.path} node={child} selectedPath={selectedPath} onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node.path)}
      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-left transition ${
        selectedPath === node.path
          ? 'bg-blue-600/20 text-blue-400 font-medium'
          : 'text-slate-400 hover:bg-slate-800/70'
      }`}
    >
      <FileCode2 className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">{node.name}</span>
    </button>
  );
}

export default function PreviewPage() {
  const generated = useProjectStore((s) => s.generated);
  const [selectedPath, setSelectedPath] = useState(generated?.files?.[0]?.path || 'README.md');

  const activeFile = generated?.files?.find((f) => f.path === selectedPath) || generated?.files?.[0];

  return (
    <AppLayout>
      <div className="h-[calc(100vh-4rem)] flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold">Code Preview</h1>
          <p className="text-sm text-slate-500">
            {generated ? `${generated.summary.totalFiles} generated files ready for export` : 'No generated code yet'}
          </p>
        </div>

        {!generated ? (
          <div className="flex-1 rounded-xl border border-dashed border-slate-700 flex items-center justify-center text-sm text-slate-500">
            Generate a project in the Builder first to preview its source code.
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 overflow-y-auto">
              {generated.tree.map((node) => (
                <TreeNode key={node.path} node={node} selectedPath={activeFile?.path} onSelect={setSelectedPath} />
              ))}
            </div>

            <div className="lg:col-span-3 rounded-xl border border-slate-800 bg-slate-950 flex flex-col min-h-0">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">{activeFile?.path}</span>
                <span className="uppercase">{activeFile?.language}</span>
              </div>
              <pre className="flex-1 p-4 overflow-auto text-xs font-mono text-slate-200 leading-relaxed">
                <code>{activeFile?.content}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
