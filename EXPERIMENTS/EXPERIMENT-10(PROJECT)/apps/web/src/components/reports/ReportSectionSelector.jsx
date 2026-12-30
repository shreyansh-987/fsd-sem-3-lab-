import React from 'react';
import { 
  FileText, 
  Database, 
  Activity, 
  CheckCircle2, 
  BarChart2, 
  PieChart, 
  GitCommit, 
  AlertTriangle, 
  Sparkles, 
  BookOpen 
} from 'lucide-react';

const SECTIONS_CONFIG = [
  { key: 'executiveSummary', label: 'Executive Summary', icon: FileText, desc: 'High-level narrative synthesis' },
  { key: 'datasetOverview', label: 'Dataset Overview', icon: Database, desc: 'Schema and structure breakdown' },
  { key: 'keyMetrics', label: 'Key Metrics', icon: Activity, desc: 'Calculated KPI cards' },
  { key: 'dataQuality', label: 'Data Quality Audit', icon: CheckCircle2, desc: 'Completeness and duplicates audit' },
  { key: 'statisticalAnalysis', label: 'Statistical Analysis', icon: BarChart2, desc: 'Mean, median, and std dev table' },
  { key: 'charts', label: 'Visual Analytics', icon: PieChart, desc: 'Embedded charts and distributions' },
  { key: 'correlations', label: 'Pearson Correlations', icon: GitCommit, desc: 'Bivariate correlation matrix' },
  { key: 'potentialOutliers', label: 'Potential Outliers', icon: AlertTriangle, desc: 'Tukey IQR anomaly bounds' },
  { key: 'aiInsights', label: 'AI Insights Hub', icon: Sparkles, desc: 'Categorized analytical insights' },
  { key: 'methodology', label: 'Methodology & Standards', icon: BookOpen, desc: 'Statistical testing definitions' },
];

export default function ReportSectionSelector({ sections, onToggleSection, onSelectAll, onDeselectAll }) {
  const allSelected = Object.values(sections).every(Boolean);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Report Sections</h4>
        <div className="flex items-center space-x-2 text-xs">
          <button
            type="button"
            onClick={onSelectAll}
            className="text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Select All
          </button>
          <span className="text-slate-600">•</span>
          <button
            type="button"
            onClick={onDeselectAll}
            className="text-slate-400 hover:text-slate-300 transition-colors"
          >
            Deselect All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {SECTIONS_CONFIG.map(({ key, label, icon: Icon, desc }) => {
          const isSelected = !!sections[key];
          return (
            <label
              key={key}
              className={`flex items-start p-3 rounded-lg border transition-all cursor-pointer select-none ${
                isSelected
                  ? 'bg-slate-900/80 border-cyan-500/50 shadow-sm shadow-cyan-950/20'
                  : 'bg-slate-950/40 border-slate-800/60 opacity-60 hover:opacity-80'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleSection(key)}
                className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-800 text-cyan-500 focus:ring-cyan-500/20 focus:ring-offset-slate-900"
              />
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex items-center space-x-1.5">
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span className={`text-xs font-medium ${isSelected ? 'text-slate-200' : 'text-slate-400'}`}>
                    {label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{desc}</p>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
