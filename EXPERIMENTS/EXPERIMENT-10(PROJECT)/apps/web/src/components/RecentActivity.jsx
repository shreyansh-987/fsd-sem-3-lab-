import React from 'react';
import { 
  Activity, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  Bot, 
  BarChart2 
} from 'lucide-react';
import { formatRelativeTime } from '../utils/formatters';

const STATUS_ICONS = {
  completed: { icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30' },
  running: { icon: Clock, color: 'text-amber-400 bg-amber-950/40 border-amber-500/30 animate-pulse' },
  failed: { icon: AlertCircle, color: 'text-red-400 bg-red-950/40 border-red-500/30' }
};

const TYPE_ICONS = {
  task: Bot,
  file: FileText,
  analytics: BarChart2,
  report: FileText
};

export function RecentActivity({ activities = [] }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="glass-card rounded-2xl border border-slate-800/80 p-8 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center text-slate-500 mb-3 shadow-inner">
          <Activity className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-slate-300">No activity yet.</p>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Your tasks, data uploads, and generated reports will appear here in real-time.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden divide-y divide-slate-800/80">
      {activities.map((act) => {
        const statusMeta = STATUS_ICONS[act.status] || STATUS_ICONS.completed;
        const StatusIcon = statusMeta.icon;
        const TypeIcon = TYPE_ICONS[act.type] || Activity;

        return (
          <div 
            key={act.id} 
            className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors duration-150"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                <TypeIcon className="w-4 h-4 text-purple-400" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-semibold text-slate-200 truncate">
                  {act.title}
                </h4>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {act.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 ml-4">
              <span className="text-[11px] font-mono text-slate-500">
                {formatRelativeTime(act.timestamp)}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${statusMeta.color}`}>
                <StatusIcon className="w-3 h-3" />
                <span className="capitalize">{act.status}</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default RecentActivity;
