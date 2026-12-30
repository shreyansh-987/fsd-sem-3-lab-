import React from 'react';

export function StatCard({ title, value, icon: Icon, changeText, color = 'purple' }) {
  const colorMap = {
    purple: {
      border: 'hover:border-purple-500/40',
      bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      glow: 'group-hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]'
    },
    cyan: {
      border: 'hover:border-cyan-500/40',
      bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      glow: 'group-hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]'
    },
    indigo: {
      border: 'hover:border-indigo-500/40',
      bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      glow: 'group-hover:shadow-[0_0_20px_rgba(99,102,241,0.15)]'
    },
    emerald: {
      border: 'hover:border-emerald-500/40',
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      glow: 'group-hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]'
    }
  };

  const scheme = colorMap[color] || colorMap.purple;

  return (
    <div className={`glass-card p-5 rounded-2xl border border-slate-800/90 transition-all duration-300 group ${scheme.border} ${scheme.glow}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400 font-mono">
          {title}
        </span>
        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${scheme.bg}`}>
          {Icon && <Icon className="w-4 h-4" />}
        </div>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold font-display text-white tracking-tight">
          {value !== undefined && value !== null ? value : 0}
        </span>
        {changeText && (
          <span className="text-[11px] font-medium text-slate-500">
            {changeText}
          </span>
        )}
      </div>
    </div>
  );
}

export default StatCard;
