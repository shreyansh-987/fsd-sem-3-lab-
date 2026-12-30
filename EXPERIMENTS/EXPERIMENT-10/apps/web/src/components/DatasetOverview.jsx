import React from 'react';
import { 
  FileSpreadsheet, 
  Hash, 
  Columns, 
  AlertCircle, 
  Copy, 
  TrendingUp, 
  Layers, 
  Calendar, 
  Sparkles,
  Bot
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function DatasetOverview({ profile, onAskAgent }) {
  const navigate = useNavigate();
  if (!profile || !profile.overview) return null;

  const { overview } = profile;

  const metricCards = [
    { label: 'Total Rows', value: overview.rowCount?.toLocaleString() || 0, icon: Hash, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { label: 'Total Columns', value: overview.columnCount || 0, icon: Columns, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
    { label: 'Missing Cells', value: `${overview.missingCells || 0} (${overview.missingPercentage || 0}%)`, icon: AlertCircle, color: overview.missingCells > 0 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-slate-400 bg-slate-800/60 border-slate-700' },
    { label: 'Duplicate Rows', value: `${overview.duplicateRows || 0} (${overview.duplicatePercentage || 0}%)`, icon: Copy, color: overview.duplicateRows > 0 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-slate-400 bg-slate-800/60 border-slate-700' },
    { label: 'Numeric Columns', value: overview.numericCount || 0, icon: TrendingUp, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    { label: 'Categorical Columns', value: overview.categoricalCount || 0, icon: Layers, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { label: 'Date Columns', value: overview.dateCount || 0, icon: Calendar, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  ];

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/90 space-y-6">
      {/* Header with Title and Agent Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-glow-sm">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <span>{overview.filename}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-500/30">
                {overview.extension}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Profiled across {overview.rowCount?.toLocaleString()} rows & {overview.columnCount} columns
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (onAskAgent) {
              onAskAgent(overview.filename);
            } else {
              navigate(`/agent?dataset=${encodeURIComponent(overview.filename)}`);
            }
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-glow-sm hover:shadow-glow-md transition-all shrink-0"
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Ask AI Agent</span>
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {metricCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={`w-6 h-6 rounded-md border flex items-center justify-center ${card.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <span className="text-lg font-bold font-display text-white tracking-tight">
                {card.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DatasetOverview;
