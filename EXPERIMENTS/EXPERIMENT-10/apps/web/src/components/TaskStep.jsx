import React from 'react';
import { Check, Circle, Loader2, XCircle } from 'lucide-react';

export function TaskStep({ step, isCurrent }) {
  const status = step.status || 'pending';

  const statusConfig = {
    completed: {
      icon: Check,
      iconClass: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40',
      badgeClass: 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30',
      label: 'Completed'
    },
    running: {
      icon: Loader2,
      iconClass: 'text-purple-300 bg-purple-950/60 border-purple-500/50 animate-spin',
      badgeClass: 'bg-purple-950/40 text-purple-300 border-purple-500/40 animate-pulse',
      label: 'Running'
    },
    failed: {
      icon: XCircle,
      iconClass: 'text-red-400 bg-red-950/60 border-red-500/40',
      badgeClass: 'bg-red-950/40 text-red-400 border-red-500/30',
      label: 'Failed'
    },
    pending: {
      icon: Circle,
      iconClass: 'text-slate-500 bg-slate-900 border-slate-700',
      badgeClass: 'bg-slate-900 text-slate-500 border-slate-800',
      label: 'Pending'
    }
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <div className={`flex items-start gap-3.5 p-3.5 rounded-xl border transition-all duration-300 ${
      status === 'running' 
        ? 'bg-purple-950/20 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.1)]' 
        : status === 'completed'
        ? 'bg-slate-900/70 border-slate-800/90'
        : status === 'failed'
        ? 'bg-red-950/20 border-red-500/30'
        : 'bg-slate-900/40 border-slate-800/60 opacity-80'
    }`}>
      <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${config.iconClass}`}>
        <Icon className={`w-3.5 h-3.5 ${status === 'running' ? 'animate-spin' : ''}`} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-mono font-bold text-purple-400">
              #{step.id}
            </span>
            <h4 className="text-xs font-semibold text-slate-200 truncate">
              {step.title}
            </h4>
          </div>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase ${config.badgeClass}`}>
            {config.label}
          </span>
        </div>

        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
          {step.description}
        </p>

        {step.tool && (
          <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
            <span>Tool:</span>
            <code className="px-1.5 py-0.5 rounded bg-slate-800 text-purple-300 border border-slate-700/60">
              {step.tool}
            </code>
          </div>
        )}

        {step.error && (
          <div className="mt-2 p-2 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
            {step.error}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskStep;
