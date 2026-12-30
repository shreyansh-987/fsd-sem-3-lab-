import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Trash2, 
  BarChart3, 
  Bot, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';

export function DatasetList({ datasets = [], activeDatasetId, onSelectDataset, onDeleteDataset }) {
  const [deleteCandidateId, setDeleteCandidateId] = useState(null);
  const navigate = useNavigate();

  if (!datasets || datasets.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm text-slate-200">
          Available Datasets ({datasets.length})
        </h3>
        <span className="text-xs font-mono text-slate-500">
          Click to inspect profile
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {datasets.map((d) => {
          const isActive = activeDatasetId === d.id;
          const isDeleting = deleteCandidateId === d.id;

          return (
            <div
              key={d.id}
              onClick={() => onSelectDataset && onSelectDataset(d.id)}
              className={`glass-card p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isActive 
                  ? 'border-purple-500/80 bg-purple-950/20 shadow-glow-sm ring-1 ring-purple-500/40'
                  : 'border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isActive 
                        ? 'bg-purple-600 text-white border-purple-400' 
                        : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                    }`}>
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-semibold text-slate-100 truncate" title={d.originalName || d.name}>
                        {d.originalName || d.name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-purple-300 border border-slate-700">
                          {d.extension || 'CSV'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {formatBytes(d.size)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Delete Trigger */}
                  {!isDeleting ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteCandidateId(d.id);
                      }}
                      className="p-1 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                      title="Delete Dataset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>

                {/* Inline Delete Confirmation Prompt */}
                {isDeleting && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 p-2.5 rounded-xl bg-red-950/50 border border-red-500/40 text-xs space-y-2 animate-slide-up"
                  >
                    <div className="flex items-center gap-1.5 text-red-300 font-semibold text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span>Confirm delete dataset?</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteDataset(d.id);
                          setDeleteCandidateId(null);
                        }}
                        className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold transition-colors"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteCandidateId(null)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                <span className="font-mono text-slate-500">
                  {formatRelativeTime(d.uploadedAt)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/agent?dataset=${encodeURIComponent(d.originalName || d.name)}`);
                    }}
                    className="text-purple-400 hover:text-purple-300 flex items-center gap-1 font-medium"
                    title="Run Agent on this file"
                  >
                    <Bot className="w-3 h-3" />
                    <span>Ask Agent</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DatasetList;
