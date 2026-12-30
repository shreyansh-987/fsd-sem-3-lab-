import React from 'react';
import { FileSpreadsheet, Trash2, ArrowRight, Table2 } from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';

export function DatasetCard({ dataset, onDelete }) {
  const navigate = useNavigate();

  return (
    <div className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 hover:border-purple-500/40 flex flex-col justify-between transition-all duration-300">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-slate-200 truncate" title={dataset.name}>
                {dataset.name}
              </h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-purple-300 border border-slate-700">
                  {dataset.type || 'DATASET'}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {formatBytes(dataset.size)}
                </span>
              </div>
            </div>
          </div>

          {onDelete && (
            <button
              onClick={() => onDelete(dataset.id)}
              className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
              title="Delete Dataset"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="py-2.5 px-3 rounded-xl bg-slate-900/60 border border-slate-800/60 text-xs text-slate-400 flex items-center justify-between font-mono">
          <span>Uploaded:</span>
          <span>{formatRelativeTime(dataset.uploadedAt)}</span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2">
        <button
          onClick={() => navigate(`/agent?dataset=${encodeURIComponent(dataset.name)}`)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 transition-colors"
        >
          <span>Ask AI Agent</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default DatasetCard;
