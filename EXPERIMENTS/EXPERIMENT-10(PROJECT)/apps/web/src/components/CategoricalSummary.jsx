import React from 'react';
import { Layers } from 'lucide-react';

export function CategoricalSummary({ categoricalSummary = {} }) {
  const catKeys = Object.keys(categoricalSummary);
  if (catKeys.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-400" />
          <h4 className="font-display font-semibold text-sm text-slate-200">
            Categorical Feature Distributions
          </h4>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Top categories & frequency counts
        </span>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {catKeys.map((colName) => {
          const cat = categoricalSummary[colName];
          return (
            <div
              key={colName}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                <span className="font-bold text-xs font-mono text-purple-300">
                  {colName}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {cat.uniqueCount} unique values
                </span>
              </div>

              <div className="space-y-2">
                {cat.topValues && cat.topValues.map((tv, idx) => (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="truncate max-w-[180px]" title={tv.value}>
                        {tv.value || '(Empty)'}
                      </span>
                      <span className="font-mono text-slate-400">
                        {tv.count} ({tv.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                        style={{ width: `${Math.min(100, tv.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CategoricalSummary;
