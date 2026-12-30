import React from 'react';
import { Table, Tag } from 'lucide-react';

const TYPE_BADGES = {
  numeric: 'bg-cyan-950/40 text-cyan-300 border-cyan-500/30',
  categorical: 'bg-purple-950/40 text-purple-300 border-purple-500/30',
  date: 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30',
  boolean: 'bg-indigo-950/40 text-indigo-300 border-indigo-500/30',
  text: 'bg-slate-800 text-slate-300 border-slate-700',
  unknown: 'bg-red-950/40 text-red-300 border-red-500/30'
};

export function ColumnTable({ columns = [] }) {
  if (!columns || columns.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-purple-400" />
          <h4 className="font-display font-semibold text-sm text-slate-200">
            Column Dictionary & Type Inference
          </h4>
        </div>
        <span className="text-xs font-mono text-slate-500">
          {columns.length} columns detected
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase font-mono tracking-wider">
            <tr>
              <th className="py-3 px-4 font-medium">Column</th>
              <th className="py-3 px-4 font-medium">Inferred Type</th>
              <th className="py-3 px-4 font-medium">Non-Null</th>
              <th className="py-3 px-4 font-medium">Missing</th>
              <th className="py-3 px-4 font-medium">Unique</th>
              <th className="py-3 px-4 font-medium">Sample Values</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {columns.map((col, idx) => {
              const badgeClass = TYPE_BADGES[col.type] || TYPE_BADGES.text;
              return (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-200 font-mono">
                    {col.name}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${badgeClass}`}>
                      {col.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {col.nonNullCount?.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {col.nullCount > 0 ? (
                      <span className="text-amber-400 font-medium">
                        {col.nullCount} ({col.nullPercentage}%)
                      </span>
                    ) : (
                      <span className="text-slate-500">0 (0%)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {col.uniqueCount?.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                    {col.sampleValues && col.sampleValues.length > 0 ? (
                      <div className="flex flex-wrap gap-1 max-w-sm">
                        {col.sampleValues.slice(0, 3).map((val, vIdx) => (
                          <span
                            key={vIdx}
                            className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60 truncate max-w-[120px]"
                            title={String(val)}
                          >
                            {String(val)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ColumnTable;
