import React from 'react';
import { GitCommit, Info, CheckCircle2 } from 'lucide-react';

const STRENGTH_BADGES = {
  'Strong positive': 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30',
  'Moderate positive': 'bg-cyan-950/40 text-cyan-300 border-cyan-500/30',
  'Weak positive': 'bg-slate-800 text-slate-300 border-slate-700',
  'Strong negative': 'bg-purple-950/40 text-purple-300 border-purple-500/30',
  'Moderate negative': 'bg-indigo-950/40 text-indigo-300 border-indigo-500/30',
  'Weak negative': 'bg-slate-800 text-slate-300 border-slate-700',
  'Negligible': 'bg-slate-900 text-slate-500 border-slate-800'
};

export function CorrelationTable({ correlations = [] }) {
  if (!correlations || correlations.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-slate-800/90 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
          <GitCommit className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-200">No Multivariable Correlations Available</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Pairwise Pearson correlations require at least two numeric columns with variable observations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-purple-400" />
          <h4 className="font-display font-semibold text-sm text-slate-200">
            Pearson Linear Correlation Matrix
          </h4>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Sorted by absolute correlation magnitude
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4 font-medium">Feature A</th>
              <th className="py-3 px-4 font-medium">Feature B</th>
              <th className="py-3 px-4 font-medium">Correlation (r)</th>
              <th className="py-3 px-4 font-medium">Association Strength</th>
              <th className="py-3 px-4 font-medium">Sample Size</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {correlations.map((pair, idx) => {
              const badgeClass = STRENGTH_BADGES[pair.strength] || STRENGTH_BADGES['Negligible'];
              return (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    {pair.columnA}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-200">
                    {pair.columnB}
                  </td>
                  <td className="py-3 px-4 text-purple-300 font-bold">
                    {pair.correlation > 0 ? `+${pair.correlation}` : pair.correlation}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${badgeClass}`}>
                      {pair.strength}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {pair.sampleSize} pairs
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 bg-slate-900/80 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400 font-sans">
        <Info className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Correlation measures linear association between variables and does not imply direct causation.
        </span>
      </div>
    </div>
  );
}

export default CorrelationTable;
