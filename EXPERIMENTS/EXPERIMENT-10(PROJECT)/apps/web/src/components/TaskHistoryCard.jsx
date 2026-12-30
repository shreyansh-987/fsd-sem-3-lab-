import React from 'react';
import { Bot, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import { formatRelativeTime } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';

export function TaskHistoryCard({ task }) {
  const navigate = useNavigate();

  const statusConfig = {
    completed: {
      icon: CheckCircle2,
      badge: 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30',
      label: 'Completed'
    },
    running: {
      icon: Clock,
      badge: 'bg-purple-950/40 text-purple-300 border-purple-500/30 animate-pulse',
      label: 'Running'
    },
    planning: {
      icon: Clock,
      badge: 'bg-cyan-950/40 text-cyan-300 border-cyan-500/30',
      label: 'Planning'
    },
    failed: {
      icon: XCircle,
      badge: 'bg-red-950/40 text-red-400 border-red-500/30',
      label: 'Failed'
    },
    pending: {
      icon: Clock,
      badge: 'bg-slate-900 text-slate-400 border-slate-700',
      label: 'Pending'
    }
  };

  const config = statusConfig[task.status] || statusConfig.completed;
  const StatusIcon = config.icon;

  return (
    <div
      onClick={() => navigate(`/agent?taskId=${task.id}`)}
      className="glass-card glass-card-hover p-4 rounded-xl border border-slate-800/80 hover:border-purple-500/40 cursor-pointer flex items-center justify-between gap-4 transition-all duration-200"
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
          <Bot className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-semibold text-slate-200 truncate" title={task.userRequest}>
            {task.userRequest}
          </h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[11px] font-mono text-slate-500">
              {formatRelativeTime(task.createdAt)}
            </span>
            {task.plan?.steps && (
              <span className="text-[10px] font-mono text-slate-500">
                • {task.plan.steps.length} steps planned
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-medium border ${config.badge}`}>
          <StatusIcon className="w-3 h-3" />
          <span>{config.label}</span>
        </span>
        <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300" />
      </div>
    </div>
  );
}

export default TaskHistoryCard;
