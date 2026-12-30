import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function QuickActionCard({ title, description, icon: Icon, path, tag, gradient = 'from-purple-500/10 to-indigo-500/5' }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(path)}
      className="glass-card glass-card-hover text-left p-5 rounded-2xl border border-slate-800/80 hover:border-purple-500/40 relative overflow-hidden group flex flex-col justify-between w-full h-full transition-all duration-300"
    >
      {/* Subtle Gradient Glow Backdrop */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center text-purple-400 group-hover:scale-105 group-hover:text-purple-300 group-hover:border-purple-500/50 transition-all duration-300 shadow-inner">
            <Icon className="w-5 h-5" />
          </div>
          <div className="w-7 h-7 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-center justify-center text-slate-400 group-hover:text-purple-300 group-hover:border-purple-500/30 group-hover:bg-purple-950/30 transition-colors">
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        <h3 className="font-display font-semibold text-sm text-slate-100 mb-1.5 group-hover:text-purple-200 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          {description}
        </p>
      </div>

      {tag && (
        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center">
          <span className="text-[10px] font-mono font-medium text-slate-500 uppercase tracking-wider">
            {tag}
          </span>
        </div>
      )}
    </button>
  );
}

export default QuickActionCard;
