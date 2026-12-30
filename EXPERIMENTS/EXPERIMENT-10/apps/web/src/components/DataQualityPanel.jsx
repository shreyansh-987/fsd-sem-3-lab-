import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, Copy, HelpCircle, Layers } from 'lucide-react';

export function DataQualityPanel({ quality = {} }) {
  if (!quality || quality.totalCells === undefined) return null;

  const completeness = quality.completenessPercentage ?? 100;
  const isHealthy = completeness >= 95 && (quality.duplicatePercentage || 0) < 5;

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/90 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h4 className="font-display font-semibold text-sm text-slate-200">
            Data Quality & Integrity Assessment
          </h4>
        </div>

        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold border ${
          isHealthy 
            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
            : 'bg-amber-950/40 text-amber-400 border-amber-500/30'
        }`}>
          {isHealthy ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
          <span>{completeness}% Completeness</span>
        </span>
      </div>

      {/* Measurable Quality Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1: Completeness */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
            Completeness
          </span>
          <div>
            <span className="text-xl font-bold font-display text-white">
              {completeness}%
            </span>
            <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 2: Missing Values */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
            Missing Values
          </span>
          <div>
            <span className="text-xl font-bold font-display text-white">
              {quality.missingCells?.toLocaleString() || 0}
            </span>
            <span className="text-xs text-slate-400 font-mono block mt-1">
              {quality.missingPercentage || 0}% of all cells
            </span>
          </div>
        </div>

        {/* Metric 3: Duplicates */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
            Duplicate Rows
          </span>
          <div>
            <span className="text-xl font-bold font-display text-white">
              {quality.duplicateRowCount || 0}
            </span>
            <span className="text-xs text-slate-400 font-mono block mt-1">
              {quality.duplicatePercentage || 0}% duplicate rate
            </span>
          </div>
        </div>

        {/* Metric 4: Unknown Types */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
            Unknown Types
          </span>
          <div>
            <span className="text-xl font-bold font-display text-white">
              {quality.unknownTypeCount || 0}
            </span>
            <span className="text-xs text-slate-400 font-mono block mt-1">
              Unclassified columns
            </span>
          </div>
        </div>
      </div>

      {/* Summary note */}
      <p className="text-xs text-slate-400 leading-relaxed font-sans pt-1">
        {quality.summary}
      </p>
    </div>
  );
}

export default DataQualityPanel;
