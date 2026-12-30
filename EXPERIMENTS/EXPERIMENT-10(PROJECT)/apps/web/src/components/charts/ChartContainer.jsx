import React from 'react';
import { Download, Maximize2, MoreVertical } from 'lucide-react';

export function ChartContainer({
  title,
  subtitle,
  children,
  badge,
  controls,
  emptyMessage,
  className = ''
}) {
  return (
    <div className={`glass-card p-5 rounded-2xl border border-slate-800/90 flex flex-col justify-between transition-all duration-300 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-800/70 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-display font-semibold text-sm text-slate-100">
              {title}
            </h4>
            {badge && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-500/30 font-bold uppercase">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        {controls && (
          <div className="flex flex-wrap items-center gap-2">
            {controls}
          </div>
        )}
      </div>

      {/* Chart Canvas */}
      <div className="min-h-[260px] w-full flex items-center justify-center">
        {emptyMessage ? (
          <div className="text-center p-6 text-slate-500 text-xs font-mono">
            {emptyMessage}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export default ChartContainer;
