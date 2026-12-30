import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  FileText, 
  Database, 
  Sparkles, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import api from '../services/api';
import ReportBuilder from '../components/reports/ReportBuilder';
import ReportPreview from '../components/reports/ReportPreview';
import ReportHistory from '../components/reports/ReportHistory';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export function Reports() {
  const [searchParams, setSearchParams] = useSearchParams();
  const datasetParam = searchParams.get('dataset');
  const reportParam = searchParams.get('id');

  // Datasets state
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState(datasetParam || '');
  const [loadingDatasets, setLoadingDatasets] = useState(true);

  // Configuration state
  const [config, setConfig] = useState({
    title: 'ASTRAM Data Analysis Report',
    subtitle: 'Comprehensive Automated Analytics & Statistical Report',
    author: 'ASTRAM AI Agent',
    date: new Date().toISOString().split('T')[0]
  });

  // Section selectors
  const [sections, setSections] = useState({
    executiveSummary: true,
    datasetOverview: true,
    keyMetrics: true,
    dataQuality: true,
    statisticalAnalysis: true,
    charts: true,
    correlations: true,
    potentialOutliers: true,
    aiInsights: true,
    methodology: true
  });

  // Report model & history state
  const [activeReportModel, setActiveReportModel] = useState(null);
  const [reportHistory, setReportHistory] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState('');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Load Datasets and History on Mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoadingDatasets(true);
    setError(null);
    try {
      const [filesRes, reportsRes] = await Promise.all([
        api.getFiles().catch(() => ({ files: [] })),
        api.getReports().catch(() => ({ reports: [] }))
      ]);

      const files = filesRes.files || filesRes.data || [];
      const reports = reportsRes.reports || reportsRes.data || [];

      setDatasets(files);
      setReportHistory(reports);

      // Determine active dataset
      let targetFileId = datasetParam;
      if (!targetFileId && files.length > 0) {
        targetFileId = files[0].id;
      }
      setSelectedDatasetId(targetFileId || '');

      // If reportParam was passed in URL, load that report
      if (reportParam) {
        loadReportById(reportParam);
      } else if (targetFileId) {
        // Build initial preview for default dataset
        generateReportModel(targetFileId, false);
      }
    } catch (err) {
      setError('Failed to load dataset repository.');
    } finally {
      setLoadingDatasets(false);
    }
  };

  // Handle Dataset Change
  const handleDatasetChange = async (e) => {
    const newFileId = e.target.value;
    setSelectedDatasetId(newFileId);
    setSearchParams(newFileId ? { dataset: newFileId } : {});
    if (newFileId) {
      await generateReportModel(newFileId, false);
    } else {
      setActiveReportModel(null);
    }
  };

  const handleConfigChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleToggleSection = (key) => {
    setSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectAllSections = () => {
    setSections({
      executiveSummary: true,
      datasetOverview: true,
      keyMetrics: true,
      dataQuality: true,
      statisticalAnalysis: true,
      charts: true,
      correlations: true,
      potentialOutliers: true,
      aiInsights: true,
      methodology: true
    });
  };

  const handleDeselectAllSections = () => {
    setSections({
      executiveSummary: false,
      datasetOverview: false,
      keyMetrics: false,
      dataQuality: false,
      statisticalAnalysis: false,
      charts: false,
      correlations: false,
      potentialOutliers: false,
      aiInsights: false,
      methodology: false
    });
  };

  // Generate Report Model (API Call)
  const generateReportModel = async (fileId = selectedDatasetId, notifySuccess = true) => {
    if (!fileId) {
      setError('Please select a dataset to generate a report.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      setGenerationStage('Preparing analytics...');
      await new Promise(r => setTimeout(r, 150));

      setGenerationStage('Building report model...');
      const response = await api.createReport({
        datasetId: fileId,
        title: config.title,
        subtitle: config.subtitle,
        author: config.author,
        date: config.date,
        sections
      });

      setGenerationStage('Generating charts & insights...');
      await new Promise(r => setTimeout(r, 150));

      setGenerationStage('Report ready.');
      const model = response.report || response.data;
      setActiveReportModel(model);

      // Refresh report history list
      const updatedReports = await api.getReports();
      setReportHistory(updatedReports.reports || []);

      if (notifySuccess) {
        setSuccessMessage('Report generated successfully.');
        setTimeout(() => setSuccessMessage(null), 4000);
      }
    } catch (err) {
      setError(err.message || 'Failed to generate report.');
    } finally {
      setIsGenerating(false);
      setGenerationStage('');
    }
  };

  // Load Existing Report by ID
  const loadReportById = async (reportId) => {
    try {
      const response = await api.getReportById(reportId);
      const report = response.report || response.data;
      if (report) {
        setActiveReportModel(report);
        setSelectedDatasetId(report.datasetId);
        setConfig({
          title: report.title,
          subtitle: report.subtitle,
          author: report.author,
          date: report.date
        });
        if (report.sectionsConfig) {
          setSections(report.sectionsConfig);
        }
      }
    } catch (err) {
      setError(`Failed to load report ${reportId}`);
    }
  };

  // Download PDF
  const handleDownloadPdf = async (reportId = null) => {
    try {
      setError(null);
      if (reportId) {
        await api.downloadReport(reportId, 'pdf');
      } else if (activeReportModel?.id) {
        await api.downloadReport(activeReportModel.id, 'pdf');
      } else if (selectedDatasetId) {
        await api.generateReportPdf({
          datasetId: selectedDatasetId,
          title: config.title,
          subtitle: config.subtitle,
          author: config.author,
          date: config.date,
          sections
        });
      }
    } catch (err) {
      setError(err.message || 'PDF generation failed.');
    }
  };

  // Download JSON
  const handleDownloadJson = async (reportId = null) => {
    try {
      setError(null);
      if (reportId) {
        await api.downloadReport(reportId, 'json');
      } else if (activeReportModel?.id) {
        await api.downloadReport(activeReportModel.id, 'json');
      } else if (activeReportModel) {
        const blob = new Blob([JSON.stringify(activeReportModel, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `astram-report.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      setError(err.message || 'JSON export failed.');
    }
  };

  // Delete Report
  const handleDeleteReport = async (reportId) => {
    try {
      await api.deleteReport(reportId);
      setReportHistory(prev => prev.filter(r => r.id !== reportId));
      if (activeReportModel?.id === reportId) {
        setActiveReportModel(null);
      }
    } catch (err) {
      setError('Failed to delete report.');
    }
  };

  if (loadingDatasets) {
    return (
      <div className="py-12">
        <LoadingState message="Loading Reports Workspace & Datasets..." />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <span className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
                Reports
              </h1>
              <p className="text-slate-400 text-sm mt-0.5">
                Turn your analysis into a professional data report.
              </p>
            </div>
          </div>
        </div>

        {/* Dataset Selector */}
        {datasets.length > 0 && (
          <div className="flex items-center space-x-3 bg-slate-900/80 border border-slate-800 px-3.5 py-2 rounded-xl">
            <Database className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-slate-400 font-medium">Dataset:</span>
            <select
              value={selectedDatasetId}
              onChange={handleDatasetChange}
              className="bg-slate-950 text-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 border border-slate-700/80 focus:outline-none focus:border-cyan-500 transition-colors"
            >
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.originalName || d.name} ({d.rowCount ? d.rowCount.toLocaleString() : '—'} rows)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* --- NOTIFICATIONS / ALERTS --- */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center space-x-3 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center space-x-3 text-xs">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* --- EMPTY STATE (NO DATASETS) --- */}
      {datasets.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No datasets available."
          description="Upload a CSV or XLSX file to begin creating automated data reports."
          actionLabel="Upload Dataset"
          actionLink="/data-analyzer"
        />
      ) : (
        /* --- MAIN TWO-COLUMN WORKSPACE --- */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Builder & History Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <ReportBuilder
              config={config}
              onChangeConfig={handleConfigChange}
              sections={sections}
              onToggleSection={handleToggleSection}
              onSelectAllSections={handleSelectAllSections}
              onDeselectAllSections={handleDeselectAllSections}
              onGenerateReport={() => generateReportModel(selectedDatasetId, true)}
              onDownloadPdf={() => handleDownloadPdf()}
              onDownloadJson={() => handleDownloadJson()}
              isGenerating={isGenerating}
              generationStage={generationStage}
              hasReport={!!activeReportModel}
            />

            <ReportHistory
              reports={reportHistory}
              onViewReport={loadReportById}
              onDownloadPdf={(id) => handleDownloadPdf(id)}
              onDownloadJson={(id) => handleDownloadJson(id)}
              onDeleteReport={handleDeleteReport}
              activeReportId={activeReportModel?.id}
            />
          </div>

          {/* RIGHT: Document Live Preview (8 cols) */}
          <div className="lg:col-span-8">
            <div className="sticky top-6">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Live Document Preview
                </span>
                <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono">
                  <span>A4 Format</span>
                  <span>•</span>
                  <span>Responsive Document Layout</span>
                </div>
              </div>

              <ReportPreview
                reportModel={activeReportModel}
                sections={sections}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
