import React from 'react';
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

export function OutlierTable({ outliers = [] }) {
  if (!outliers || outliers.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-slate-800/90 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-200">No Potential Outliers Flagged</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            All numeric values fall within standard 1.5x Interquartile Range (IQR) boundaries.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden space-y-0">
      <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h4 className="font-display font-semibold text-sm text-slate-200">
            Potential Statistical Outliers (1.5x IQR Method)
          </h4>
        </div>
        <span className="text-xs font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30">
          {outliers.length} column(s) flagged
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4 font-medium">Column</th>
              <th className="py-3 px-4 font-medium">IQR</th>
              <th className="py-3 px-4 font-medium">Lower Bound</th>
              <th className="py-3 px-4 font-medium">Upper Bound</th>
              <th className="py-3 px-4 font-medium">Outlier Count</th>
              <th className="py-3 px-4 font-medium">Sample Flagged Values</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {outliers.map((o, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-4 font-bold text-slate-200">
                  {o.column}
                </td>
                <td className="py-3 px-4 text-slate-400">
                  {o.iqr}
                </td>
                <td className="py-3 px-4 text-slate-400">
                  {o.lowerBound}
                </td>
                <td className="py-3 px-4 text-slate-400">
                  {o.upperBound}
                </td>
                <td className="py-3 px-4 font-bold text-amber-300">
                  {o.outlierCount} ({o.outlierPercentage}%)
                </td>
                <td className="py-3 px-4 text-[11px] text-slate-300">
                  {o.sampleOutliers && o.sampleOutliers.length > 0 ? (
                    <div className="space-y-1">
                      {o.sampleOutliers.slice(0, 2).map((s, sIdx) => (
                        <div key={sIdx} className="text-slate-400">
                          Row {s.row}: <strong className="text-amber-200">{s.value}</strong> ({s.deviation})
                        </div>
                      ))}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mandatory Disclaimer Note */}
      <div className="px-5 py-3 bg-slate-900/80 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400 font-sans">
        <Info className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Outliers are statistical observations outside the IQR threshold and are not necessarily data errors.
        </span>
      </div>
    </div>
  );
}

export default OutlierTable;
