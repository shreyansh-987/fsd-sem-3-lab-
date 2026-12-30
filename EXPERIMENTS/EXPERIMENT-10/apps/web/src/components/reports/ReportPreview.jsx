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
  BookOpen,
  Calendar,
  User,
  ShieldCheck,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function ReportPreview({ reportModel, sections }) {
  if (!reportModel) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-slate-900/40 rounded-xl border border-slate-800 text-center">
        <FileText className="w-12 h-12 text-slate-600 mb-3" />
        <p className="text-sm font-medium text-slate-300">No Report Model Available</p>
        <p className="text-xs text-slate-500 mt-1">Select a dataset and click "Generate Report" to preview.</p>
      </div>
    );
  }

  const {
    title,
    subtitle,
    author,
    date,
    executiveSummary,
    datasetOverview,
    keyMetrics,
    dataQuality,
    statisticalAnalysis,
    charts,
    correlations,
    potentialOutliers,
    aiInsights,
    methodology
  } = reportModel;

  const isVisible = (secKey) => (sections ? sections[secKey] : true);

  return (
    <div className="bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 overflow-hidden font-sans">
      {/* --- REPORT HEADER / BANNER --- */}
      <div className="p-8 border-b border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white relative">
        <div className="absolute top-0 left-0 bottom-0 w-2 bg-cyan-500" />
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase">
              ASTRAM AI Analytics Report
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">v1.0 • Autonomous Engine</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
          {title}
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl mb-6">
          {subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400 pt-4 border-t border-slate-700/60">
          <div className="flex items-center space-x-1.5">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>Dataset: <strong className="text-white">{datasetOverview?.filename}</strong></span>
          </div>
          <div className="flex items-center space-x-1.5">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span>Author: <strong className="text-white">{author}</strong></span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Date: <strong className="text-white">{date}</strong></span>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-10">
        {/* 1. EXECUTIVE SUMMARY */}
        {isVisible('executiveSummary') && executiveSummary && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <FileText className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">1. Executive Summary</h2>
            </div>
            
            <p className="text-sm text-slate-700 leading-relaxed text-justify">
              {executiveSummary.overviewText}
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Key Analytical Highlights:</h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {executiveSummary.keyFindings?.map((finding, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-cyan-600 font-bold mt-0.5">•</span>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* 2. DATASET OVERVIEW */}
        {isVisible('datasetOverview') && datasetOverview && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <Database className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">2. Dataset Overview</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Total Rows</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{datasetOverview.rowCount?.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Total Columns</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{datasetOverview.columnCount}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Numeric Fields</span>
                <p className="text-xl font-bold text-cyan-700 mt-1">{datasetOverview.numericCount}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Categorical / Dates</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{datasetOverview.categoricalCount} / {datasetOverview.dateCount}</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Column Name</th>
                    <th className="p-2.5">Inferred Data Type</th>
                    <th className="p-2.5">Sample Values</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {datasetOverview.columns?.map((col) => (
                    <tr key={col.name} className="hover:bg-slate-50">
                      <td className="p-2.5 font-medium text-slate-900">{col.name}</td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800 uppercase">
                          {col.inferredType}
                        </span>
                      </td>
                      <td className="p-2.5 text-slate-600 truncate max-w-xs">
                        {col.sampleValues ? col.sampleValues.slice(0, 4).join(', ') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 3. KEY METRICS & DATA QUALITY */}
        {isVisible('dataQuality') && dataQuality && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <CheckCircle2 className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">3. Data Quality & Reliability Audit</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Completeness</span>
                <p className="text-xl font-bold text-emerald-700 mt-1">{dataQuality.completeness}%</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Missing Cells</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{dataQuality.missingCells} ({keyMetrics?.missingPercentage}%)</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Duplicate Rows</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{dataQuality.duplicateRows} ({keyMetrics?.duplicatePercentage}%)</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 font-medium">Invalid Formats</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{dataQuality.invalidValues || 0}</p>
              </div>
            </div>

            {keyMetrics?.dynamicKPIs && keyMetrics.dynamicKPIs.length > 0 && (
              <div className="p-4 bg-cyan-50/60 border border-cyan-200 rounded-lg">
                <h4 className="text-xs font-bold text-cyan-900 uppercase tracking-wider mb-2">Detected Numeric Totals:</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {keyMetrics.dynamicKPIs.map((kpi, i) => (
                    <div key={i} className="bg-white p-2.5 rounded border border-cyan-100 shadow-sm">
                      <span className="text-[10px] text-slate-500 font-medium">{kpi.label}</span>
                      <p className="text-sm font-bold text-slate-900">{kpi.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 4. STATISTICAL ANALYSIS */}
        {isVisible('statisticalAnalysis') && statisticalAnalysis && statisticalAnalysis.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <BarChart2 className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">4. Descriptive Statistics (Numeric Fields)</h2>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Column</th>
                    <th className="p-2.5">Mean</th>
                    <th className="p-2.5">Median</th>
                    <th className="p-2.5">Std Dev</th>
                    <th className="p-2.5">Min</th>
                    <th className="p-2.5">Max</th>
                    <th className="p-2.5">Sum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {statisticalAnalysis.map((s) => (
                    <tr key={s.column} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-900">{s.column}</td>
                      <td className="p-2.5 font-mono text-slate-700">{s.mean.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-700">{s.median.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-700">{s.stdDev.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-700">{s.min.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-700">{s.max.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-900 font-semibold">{s.sum.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 5. CHARTS / VISUAL ANALYTICS */}
        {isVisible('charts') && charts && charts.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <PieChart className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">5. Visual Analytics Highlights</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {charts.map((c, i) => (
                <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <h4 className="text-xs font-bold text-slate-800">{c.title || c.key}</h4>
                  <p className="text-[11px] text-slate-500 mb-4">{c.subtitle}</p>
                  
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {c.chartType === 'line' ? (
                        <LineChart data={c.data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                          <YAxis stroke="#94a3b8" fontSize={10} />
                          <Tooltip />
                          <Line type="monotone" dataKey="value" stroke="#0284c7" strokeWidth={2} dot={{ r: 3 }} />
                        </LineChart>
                      ) : c.chartType === 'scatter' ? (
                        <ScatterChart>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="x" stroke="#94a3b8" fontSize={10} />
                          <YAxis dataKey="y" stroke="#94a3b8" fontSize={10} />
                          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                          <Scatter data={c.data} fill="#6366f1" />
                        </ScatterChart>
                      ) : (
                        <BarChart data={c.data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey={c.chartType === 'histogram' ? 'bin' : 'category'} stroke="#94a3b8" fontSize={10} />
                          <YAxis stroke="#94a3b8" fontSize={10} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. CORRELATIONS */}
        {isVisible('correlations') && correlations && correlations.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <GitCommit className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">6. Pearson Correlation Matrix</h2>
            </div>
            
            <p className="text-xs text-slate-500 italic">
              Statistical Note: Correlation indicates statistical association and does not establish causation.
            </p>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Attribute A</th>
                    <th className="p-2.5">Attribute B</th>
                    <th className="p-2.5">Correlation (r)</th>
                    <th className="p-2.5">Strength</th>
                    <th className="p-2.5">Direction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {correlations.map((c, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="p-2.5 font-medium text-slate-900">{c.col1}</td>
                      <td className="p-2.5 font-medium text-slate-900">{c.col2}</td>
                      <td className="p-2.5 font-mono font-bold text-cyan-700">{c.correlation}</td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                          {c.strength}
                        </span>
                      </td>
                      <td className="p-2.5 text-slate-600">{c.direction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 7. POTENTIAL OUTLIERS */}
        {isVisible('potentialOutliers') && potentialOutliers && potentialOutliers.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <AlertTriangle className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">7. Potential Outlier Detection (Tukey 1.5×IQR)</h2>
            </div>

            <p className="text-xs text-slate-500 italic">
              Statistical Note: Potential outliers are observations outside the IQR threshold. They are not necessarily errors.
            </p>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Column</th>
                    <th className="p-2.5">Outlier Count</th>
                    <th className="p-2.5">Share %</th>
                    <th className="p-2.5">Lower Bound</th>
                    <th className="p-2.5">Upper Bound</th>
                    <th className="p-2.5">IQR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {potentialOutliers.map((o) => (
                    <tr key={o.column} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-900">{o.column}</td>
                      <td className="p-2.5 font-mono font-semibold text-amber-600">{o.count}</td>
                      <td className="p-2.5 font-mono text-slate-700">{o.percentage}%</td>
                      <td className="p-2.5 font-mono text-slate-600">{o.lowerBound.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-600">{o.upperBound.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-slate-600">{o.iqr.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 8. AI INSIGHTS */}
        {isVisible('aiInsights') && aiInsights && aiInsights.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <Sparkles className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">8. ASTRAM Synthesized Insights</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiInsights.map((ins) => (
                <div 
                  key={ins.id}
                  className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                    ins.severity === 'warning'
                      ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                      : ins.severity === 'notice'
                      ? 'bg-indigo-50/80 border-indigo-200 text-indigo-900'
                      : 'bg-cyan-50/80 border-cyan-200 text-cyan-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-[10px]">
                      {ins.category} • {ins.severity}
                    </span>
                    <span className="text-[10px] opacity-75">{ins.source}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{ins.title}</h4>
                  <p className="text-slate-700 leading-relaxed">{ins.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 9. METHODOLOGY */}
        {isVisible('methodology') && methodology && (
          <section className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">9. Methodology & Standards</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="text-slate-900 block mb-1">Ingestion & Type Detection:</strong>
                {methodology.ingestion} {methodology.typeDetection}
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="text-slate-900 block mb-1">Statistical Modeling:</strong>
                {methodology.statistics}
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="text-slate-900 block mb-1">IQR Anomaly Rule:</strong>
                {methodology.outliers}
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="text-slate-900 block mb-1">Correlation Standards:</strong>
                {methodology.correlations}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* --- REPORT FOOTER --- */}
      <div className="p-6 bg-slate-100 border-t border-slate-200 text-center text-xs text-slate-500">
        <p>ASTRAM AI • Autonomous Data Engine & Analytics Reporting Hub</p>
        <p className="text-[11px] text-slate-400 mt-1">Generated automatically from verified local dataset profiling. All statistics derived without external APIs.</p>
      </div>
    </div>
  );
}
