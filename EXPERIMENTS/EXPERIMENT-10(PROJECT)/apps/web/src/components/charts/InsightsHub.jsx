import React, { useState } from 'react';
import { 
  Sparkles, 
  BarChart2, 
  Search, 
  ShieldCheck, 
  TrendingUp, 
  AlertTriangle, 
  Info,
  CheckCircle2
} from 'lucide-react';

const CATEGORY_ICONS = {
  Overview: BarChart2,
  Patterns: Search,
  'Data Quality': ShieldCheck,
  Relationships: TrendingUp,
  'Potential Anomalies': AlertTriangle
};

const SEVERITY_BADGES = {
  info: 'bg-slate-800 text-slate-300 border-slate-700',
  notice: 'bg-purple-950/40 text-purple-300 border-purple-500/30',
  warning: 'bg-amber-950/40 text-amber-300 border-amber-500/30'
};

export function InsightsHub({ insights = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  if (!insights || insights.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-slate-800/90 text-center">
        <p className="text-xs text-slate-500 font-mono">No insights synthesized yet.</p>
      </div>
    );
  }

  const categories = ['All', ...Array.from(new Set(insights.map(i => i.category)))];

  const filteredInsights = selectedCategory === 'All'
    ? insights
    : insights.filter(i => i.category === selectedCategory);

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/90 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-slate-100">
              ASTRAM Automated Insights Hub
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Factual synthesis derived deterministically from dataset telemetry
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white font-semibold shadow-glow-sm'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredInsights.map(insight => {
          const Icon = CATEGORY_ICONS[insight.category] || Info;
          const badgeClass = SEVERITY_BADGES[insight.severity] || SEVERITY_BADGES.info;

          return (
            <div
              key={insight.id}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-purple-500/30 transition-all flex flex-col justify-between space-y-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 text-purple-400 shrink-0" />
                    <h4 className="text-xs font-semibold text-slate-200 truncate">
                      {insight.title}
                    </h4>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase shrink-0 ${badgeClass}`}>
                    {insight.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {insight.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px] font-mono text-slate-500">
                <span>Category: {insight.category}</span>
                <span>Source: {insight.source}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default InsightsHub;
