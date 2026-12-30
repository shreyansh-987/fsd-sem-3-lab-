import React from 'react';
import { Layers, Bot, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import TaskStep from './TaskStep';

export function TaskPlan({ plan, currentStep, status }) {
  if (!plan || !plan.steps || plan.steps.length === 0) {
    return null;
  }

  const completedCount = plan.steps.filter(s => s.status === 'completed').length;
  const progressPercent = Math.round((completedCount / plan.steps.length) * 100);

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/90 shadow-glow-sm">
      {/* Plan Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-slate-100">
              ASTRAM Task Execution Plan
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Goal: <span className="text-slate-200">{plan.goal}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-xs font-mono text-slate-400">
              {completedCount} of {plan.steps.length} Steps
            </span>
            <div className="w-24 h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sequential Steps List */}
      <div className="space-y-3">
        {plan.steps.map((step) => (
          <TaskStep
            key={step.id}
            step={step}
            isCurrent={currentStep === step.id}
          />
        ))}
      </div>
    </div>
  );
}

export default TaskPlan;
