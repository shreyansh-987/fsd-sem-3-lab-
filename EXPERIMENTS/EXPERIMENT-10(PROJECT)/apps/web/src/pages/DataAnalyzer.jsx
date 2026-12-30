import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  Database, 
  RefreshCw, 
  Layers, 
  FileSpreadsheet, 
  Sparkles 
} from 'lucide-react';
import DatasetUpload from '../components/DatasetUpload';
import DatasetList from '../components/DatasetList';
import DatasetOverview from '../components/DatasetOverview';
import ColumnTable from '../components/ColumnTable';
import StatisticsTable from '../components/StatisticsTable';
import CategoricalSummary from '../components/CategoricalSummary';
import DataQualityPanel from '../components/DataQualityPanel';
import OutlierTable from '../components/OutlierTable';
import CorrelationTable from '../components/CorrelationTable';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import api from '../services/api';

export function DataAnalyzer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState(null);
  const [profile, setProfile] = useState(null);
  
  const [loadingDatasets, setLoadingDatasets] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Load all datasets
  const fetchDatasets = async (targetId = null) => {
    setLoadingDatasets(true);
    setErrorMessage(null);
    try {
      const res = await api.getFiles();
      const filesList = res?.data || [];
      setDatasets(filesList);

      if (filesList.length > 0) {
        const idToSelect = targetId || searchParams.get('fileId') || filesList[0].id;
        setSelectedDatasetId(idToSelect);
        loadProfile(idToSelect);
      } else {
        setSelectedDatasetId(null);
        setProfile(null);
      }
    } catch (err) {
      console.warn('Datasets fetch error:', err);
      setErrorMessage(err.message || 'Failed to fetch datasets list.');
    } finally {
      setLoadingDatasets(false);
    }
  };

  // Load specific dataset profile
  const loadProfile = async (id) => {
    if (!id) return;
    setLoadingProfile(true);
    setErrorMessage(null);
    try {
      const res = await api.getFileProfile(id);
      if (res?.dataset) {
        setProfile(res.dataset);
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      setErrorMessage(err.message || 'Error computing dataset profile.');
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    const fileIdParam = searchParams.get('fileId');
    fetchDatasets(fileIdParam);
  }, []);

  const handleDatasetSelect = (id) => {
    setSelectedDatasetId(id);
    setSearchParams({ fileId: id });
    loadProfile(id);
  };

  const handleUploadSuccess = (newFile) => {
    setDatasets(prev => [newFile, ...prev]);
    setSelectedDatasetId(newFile.id);
    setSearchParams({ fileId: newFile.id });
    loadProfile(newFile.id);
  };

  const handleDeleteDataset = async (id) => {
    try {
      await api.deleteFile(id);
      const remaining = datasets.filter(d => d.id !== id);
      setDatasets(remaining);

      if (selectedDatasetId === id) {
        if (remaining.length > 0) {
          handleDatasetSelect(remaining[0].id);
        } else {
          setSelectedDatasetId(null);
          setProfile(null);
          setSearchParams({});
        }
      }
    } catch (err) {
      console.error('Delete dataset error:', err);
      setErrorMessage(err.message || 'Failed to delete dataset.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-3">
            <span className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-glow-sm">
              <BarChart3 className="w-5 h-5" />
            </span>
            Data Analyzer Studio
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Autonomous statistical profiling, type inference, IQR anomaly detection, and correlation metrics.
          </p>
        </div>

        <button
          onClick={() => fetchDatasets(selectedDatasetId)}
          className="p-2 text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800/80 border border-slate-800 transition-colors"
          title="Refresh Studio"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Upload Zone */}
      <DatasetUpload onUploadSuccess={handleUploadSuccess} />

      {/* Datasets Inventory List */}
      {datasets.length > 0 && (
        <DatasetList
          datasets={datasets}
          activeDatasetId={selectedDatasetId}
          onSelectDataset={handleDatasetSelect}
          onDeleteDataset={handleDeleteDataset}
        />
      )}

      {/* Error Alert */}
      {errorMessage && (
        <ErrorState
          title="Data Engine Alert"
          message={errorMessage}
          onRetry={() => fetchDatasets(selectedDatasetId)}
        />
      )}

      {/* Loading Profile Spinner */}
      {loadingProfile && (
        <LoadingState message="Data Engine is analyzing observations and computing matrix..." />
      )}

      {/* Empty State when 0 datasets */}
      {!loadingDatasets && datasets.length === 0 && (
        <EmptyState
          icon={FileSpreadsheet}
          title="No datasets uploaded yet"
          description="Upload a CSV or Excel (.xlsx / .xls) file above to trigger mathematical profiling and anomaly detection."
        />
      )}

      {/* Active Profile Telemetry & Analytics Dashboard */}
      {profile && !loadingProfile && (
        <div className="space-y-8 animate-slide-up">
          {/* Section 1: Overview KPIs */}
          <DatasetOverview profile={profile} />

          {/* Section 2: Data Quality Assessment */}
          <DataQualityPanel quality={profile.dataQuality} />

          {/* Section 3: Column Dictionary */}
          <ColumnTable columns={profile.columns} />

          {/* Section 4: Descriptive Statistics */}
          <StatisticsTable statistics={profile.statistics} />

          {/* Section 5: Categorical Feature Distributions */}
          <CategoricalSummary categoricalSummary={profile.categoricalSummary} />

          {/* Section 6: Potential Outliers (1.5x IQR) */}
          <OutlierTable outliers={profile.outliers} />

          {/* Section 7: Linear Correlation Matrix */}
          <CorrelationTable correlations={profile.correlations} />
        </div>
      )}
    </div>
  );
}

export default DataAnalyzer;
