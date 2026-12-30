import React from 'react';
import { BarChart3, Maximize2, MoreVertical, Download } from 'lucide-react';

export function ChartContainer({
  title,
  subtitle,
  type = 'line',
  children,
  empty = true,
  className = ''
}) {
  return (
    <div className={`glass-card p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/60 mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-200">{title}</h4>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <button className="p-1.5 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors" title="Export">
            <Download className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors" title="Expand">
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Chart Content or Placeholder */}
      <div className="min-h-[220px] flex items-center justify-center">
        {empty || !children ? (
          <div className="flex flex-col items-center justify-center text-center p-6">
            <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-center text-slate-500 mb-2">
              <BarChart3 className="w-5 h-5 text-purple-400/60" />
            </div>
            <p className="text-xs font-medium text-slate-400">No analytics available yet.</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Chart ready for Module 3 data pipeline</p>
          </div>
        ) : (
          children
        )}
      </div>

      {/* Footer Tag */}
      <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span className="uppercase tracking-wider">Type: {type}</span>
        <span>Module 3 Ready</span>
      </div>
    </div>
  );
}

export default ChartContainer;
