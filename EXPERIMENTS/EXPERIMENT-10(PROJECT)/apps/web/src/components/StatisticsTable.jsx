import React from 'react';
import { Calculator } from 'lucide-react';

export function StatisticsTable({ statistics = {} }) {
  const statKeys = Object.keys(statistics);
  if (statKeys.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-cyan-400" />
          <h4 className="font-display font-semibold text-sm text-slate-200">
            Descriptive Statistics (Numeric Features)
          </h4>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Mathematically computed on non-null values
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase font-mono tracking-wider">
            <tr>
              <th className="py-3 px-4 font-medium">Numeric Column</th>
              <th className="py-3 px-4 font-medium">Valid Count</th>
              <th className="py-3 px-4 font-medium">Mean</th>
              <th className="py-3 px-4 font-medium">Median</th>
              <th className="py-3 px-4 font-medium">Min</th>
              <th className="py-3 px-4 font-medium">Max</th>
              <th className="py-3 px-4 font-medium">Std Dev</th>
              <th className="py-3 px-4 font-medium">Sum</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {statKeys.map((colName) => {
              const stat = statistics[colName];
              return (
                <tr key={colName} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    {colName}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {stat.count?.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-cyan-300 font-semibold">
                    {stat.mean !== null ? stat.mean.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {stat.median !== null ? stat.median.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {stat.min !== null ? stat.min.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {stat.max !== null ? stat.max.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {stat.standardDeviation !== null ? stat.standardDeviation.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {stat.sum !== null ? stat.sum.toLocaleString() : '—'}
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

export default StatisticsTable;
