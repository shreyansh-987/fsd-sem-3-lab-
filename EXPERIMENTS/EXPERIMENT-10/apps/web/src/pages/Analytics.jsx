import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Database, 
  Download, 
  RefreshCw, 
  BarChart2, 
  FileSpreadsheet, 
  Sparkles, 
  Layers, 
  Calendar, 
  AlertTriangle, 
  ShieldCheck, 
  GitCommit, 
  CheckCircle2, 
  Upload,
  FileText 
} from 'lucide-react';
import LineChartCard from '../components/charts/LineChartCard';
import BarChartCard from '../components/charts/BarChartCard';
import HistogramCard from '../components/charts/HistogramCard';
import ScatterChartCard from '../components/charts/ScatterChartCard';
import InsightsHub from '../components/charts/InsightsHub';
import OutlierTable from '../components/OutlierTable';
import CorrelationTable from '../components/CorrelationTable';
import DataQualityPanel from '../components/DataQualityPanel';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import api from '../services/api';

export function Analytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [datasets, setDatasets] = useState([]);
  const [selectedFileId, setSelectedFileId] = useState('');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loadingDatasets, setLoadingDatasets] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Fetch all available datasets
  const fetchDatasets = async (targetId = null) => {
    setLoadingDatasets(true);
    setErrorMessage(null);
    try {
      const res = await api.getFiles();
      const list = res.data || [];
      setDatasets(list);

      if (list.length > 0) {
        const idToSelect = targetId || searchParams.get('fileId') || list[0].id;
        setSelectedFileId(idToSelect);
        loadAnalytics(idToSelect);
      } else {
        setSelectedFileId('');
        setAnalyticsData(null);
      }
    } catch (err) {
      console.warn('Datasets fetch fallback:', err);
      setErrorMessage(err.message || 'Failed to fetch datasets list.');
    } finally {
      setLoadingDatasets(false);
    }
  };

  // Load analytics for a specific dataset
  const loadAnalytics = async (id) => {
    if (!id) return;
    setLoadingAnalytics(true);
    setErrorMessage(null);
    try {
      const res = await api.getDatasetAnalytics(id);
      setAnalyticsData(res);
    } catch (err) {
      console.error('Analytics fetch error:', err);
      setErrorMessage(err.message || 'Error loading visual analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    const fileIdParam = searchParams.get('fileId');
    fetchDatasets(fileIdParam);
  }, []);

  const handleDatasetChange = (newId) => {
    setSelectedFileId(newId);
    setSearchParams({ fileId: newId });
    loadAnalytics(newId);
  };

  // Export Analytics as JSON
  const handleExportJSON = () => {
    if (!analyticsData) return;
    const exportPayload = {
      exportDate: new Date().toISOString(),
      dataset: analyticsData.dataset,
      overview: analyticsData.overview,
      metrics: analyticsData.metrics,
      statistics: analyticsData.statistics,
      dataQuality: analyticsData.dataQuality,
      outliers: analyticsData.outliers,
      correlations: analyticsData.correlations,
      insights: analyticsData.insights
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `astram-analytics-${analyticsData.overview?.filename || 'dataset'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const numCols = analyticsData?.metrics?.numericColumns || [];
  const catCols = analyticsData?.metrics?.categoricalColumns || [];
  const dateCols = analyticsData?.metrics?.dateColumns || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header with Dataset Selector & JSON Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-3">
            <span className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-glow-sm">
              <TrendingUp className="w-5 h-5" />
            </span>
            Analytics
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Explore patterns, trends and relationships in your data.
          </p>
        </div>

        {datasets.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            {/* Dataset Selector Dropdown */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700">
              <Database className="w-4 h-4 text-purple-400" />
              <select
                value={selectedFileId}
                onChange={(e) => handleDatasetChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer font-sans"
                aria-label="Select Dataset"
              >
                {datasets.map(d => (
                  <option key={d.id} value={d.id} className="bg-slate-900 text-slate-200">
                    {d.originalName || d.name} ({d.extension || 'CSV'})
                  </option>
                ))}
              </select>
            </div>

            {/* Generate Report Button */}
            <button
              onClick={() => navigate(`/reports?dataset=${selectedFileId}`)}
              disabled={!selectedFileId}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-glow-sm transition-all disabled:opacity-50"
              title="Generate Executive Report"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Generate Report</span>
            </button>

            {/* Export JSON Button */}
            <button
              onClick={handleExportJSON}
              disabled={!analyticsData || loadingAnalytics}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all hover:text-white disabled:opacity-50"
              title="Export Analytics JSON"
            >
              <Download className="w-3.5 h-3.5 text-purple-400" />
              <span>Export Analytics</span>
            </button>

            <button
              onClick={() => loadAnalytics(selectedFileId)}
              className="p-2 text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800 border border-slate-800 transition-colors"
              title="Refresh Analytics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Error View */}
      {errorMessage && (
        <ErrorState
          title="Analytics Telemetry Alert"
          message={errorMessage}
          onRetry={() => loadAnalytics(selectedFileId)}
        />
      )}

      {/* Loading View */}
      {loadingAnalytics && (
        <LoadingState message="Aggregating charts, trends, and multi-variable correlations..." />
      )}

      {/* Empty State when no datasets exist */}
      {!loadingDatasets && datasets.length === 0 && (
        <EmptyState
          icon={FileSpreadsheet}
          title="No datasets available"
          description="Upload a CSV or XLSX file to begin exploring interactive distributions, time-series trends, and automated AI insights."
          actionLabel="Upload Dataset"
          onAction={() => navigate('/data-analyzer')}
        />
      )}

      {/* Main Analytics Dashboard Panels */}
      {analyticsData && !loadingAnalytics && (
        <div className="space-y-8 animate-slide-up">
          {/* Section 1: Overview KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="p-3.5 rounded-xl glass-card border border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Dataset Rows
              </span>
              <span className="text-xl font-bold font-display text-white">
                {analyticsData.metrics.rowCount?.toLocaleString()}
              </span>
            </div>

            <div className="p-3.5 rounded-xl glass-card border border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Columns
              </span>
              <span className="text-xl font-bold font-display text-white">
                {analyticsData.metrics.columnCount}
              </span>
            </div>

            <div className="p-3.5 rounded-xl glass-card border border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Numeric
              </span>
              <span className="text-xl font-bold font-display text-cyan-300">
                {numCols.length}
              </span>
            </div>

            <div className="p-3.5 rounded-xl glass-card border border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Categorical
              </span>
              <span className="text-xl font-bold font-display text-purple-300">
                {catCols.length}
              </span>
            </div>

            <div className="p-3.5 rounded-xl glass-card border border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Date Columns
              </span>
              <span className="text-xl font-bold font-display text-emerald-300">
                {dateCols.length}
              </span>
            </div>

            <div className="p-3.5 rounded-xl glass-card border border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Completeness
              </span>
              <span className="text-xl font-bold font-display text-emerald-400">
                {analyticsData.metrics.completeness}%
              </span>
            </div>
          </div>

          {/* Section 2: Interactive Visual Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Time Series Trends */}
            <LineChartCard
              fileId={selectedFileId}
              dateColumns={dateCols}
              numericColumns={numCols}
            />

            {/* Chart 2: Category Frequencies */}
            <BarChartCard
              fileId={selectedFileId}
              categoricalColumns={catCols}
              numericColumns={numCols}
            />

            {/* Chart 3: Numeric Distribution Histogram */}
            <HistogramCard
              fileId={selectedFileId}
              numericColumns={numCols}
            />

            {/* Chart 4: Bivariate Scatter & Relationship */}
            <ScatterChartCard
              fileId={selectedFileId}
              numericColumns={numCols}
            />
          </div>

          {/* Section 3: AI Insights Hub */}
          <InsightsHub insights={analyticsData.insights} />

          {/* Section 4: Linear Correlation Matrix */}
          <CorrelationTable correlations={analyticsData.correlations} />

          {/* Section 5: Potential Outliers Table */}
          <OutlierTable outliers={analyticsData.outliers} />

          {/* Section 6: Data Quality Assessment */}
          <DataQualityPanel quality={analyticsData.dataQuality} />
        </div>
      )}
    </div>
  );
}

export default Analytics;
