import React from 'react';
import { 
  CheckCircle2, 
  Sparkles, 
  Lightbulb, 
  AlertTriangle, 
  ArrowRight, 
  Database, 
  ShieldCheck, 
  TrendingUp, 
  Upload 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function TaskResult({ task }) {
  const navigate = useNavigate();

  if (!task || task.status !== 'completed' || !task.finalResponse) {
    return null;
  }

  const { summary, keyFindings, dataQuality, anomalies, anomalyItems, nextSteps } = task.finalResponse;
  const isNoDataset = !task.results?.dataset_inspector?.available;

  return (
    <div className="glass-card rounded-2xl p-6 sm:p-7 border border-purple-500/30 bg-gradient-to-b from-purple-950/10 via-[#0d121f] to-[#090d16] shadow-glow-sm space-y-6 animate-fade-in">
      {/* Result Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-glow-sm">
            <Sparkles className="w-5 h-5 fill-white/20" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white">
              ASTRAM Result
            </h3>
            <p className="text-xs text-purple-300 font-mono">
              Synthesis compiled from registered tool executions
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/50 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Execution Completed</span>
        </span>
      </div>

      {/* No Dataset Warning Case */}
      {isNoDataset && (
        <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Database className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-amber-200">
                No dataset is available for this task.
              </h4>
              <p className="text-xs text-amber-300/80 mt-0.5">
                Upload a CSV or Excel file to unlock automated statistics, IQR anomaly detection, and deep data summaries.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/data-analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md transition-all shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Dataset</span>
          </button>
        </div>
      )}

      {/* Summary Card */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400 block mb-1.5">
          Executive Summary
        </span>
        <p className="text-sm text-slate-200 leading-relaxed font-sans">
          {summary}
        </p>
      </div>

      {/* Key Findings */}
      {keyFindings && keyFindings.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
            <Lightbulb className="w-4 h-4 text-purple-400" />
            <span>Key Findings</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {keyFindings.map((finding, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3"
              >
                <span className="w-5 h-5 rounded-md bg-purple-500/10 text-purple-300 font-mono text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {finding}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid: Data Quality & Anomalies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Data Quality Card */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Data Quality</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {dataQuality}
            </p>
          </div>
        </div>

        {/* Anomalies Card */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Anomalies & Variance</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {anomalies}
            </p>
            {anomalyItems && anomalyItems.length > 0 && (
              <ul className="mt-2.5 space-y-1 text-[11px] text-slate-400 font-mono list-disc list-inside">
                {anomalyItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recommendations & Next Steps */}
      {nextSteps && nextSteps.length > 0 && (
        <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/20">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-purple-300 mb-2.5">
            <TrendingUp className="w-4 h-4" />
            <span>Recommended Next Steps</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {nextSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <ArrowRight className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default TaskResult;
