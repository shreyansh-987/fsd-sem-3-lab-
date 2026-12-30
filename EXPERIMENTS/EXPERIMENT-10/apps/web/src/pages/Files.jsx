import React, { useState, useEffect } from 'react';
import { 
  FolderOpen, 
  Upload, 
  Trash2, 
  FileSpreadsheet, 
  RefreshCw, 
  CheckCircle2, 
  BarChart3, 
  Bot, 
  AlertTriangle 
} from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import DatasetUpload from '../components/DatasetUpload';
import api from '../services/api';

export function Files() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const navigate = useNavigate();

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const response = await api.getFiles();
      setFiles(response?.data || []);
    } catch (err) {
      console.warn('Files fetch fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.deleteFile(id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Delete file error:', err);
    }
  };

  const handleUploadSuccess = (newFile) => {
    setFiles((prev) => [newFile, ...prev]);
    setShowUploadModal(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-3">
            <span className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-glow-sm">
              <FolderOpen className="w-5 h-5" />
            </span>
            Files & Datasets Repository
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Manage your uploaded CSV and Excel spreadsheets and inspect Data Engine metadata.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchFiles}
            className="p-2 text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800/80 border border-slate-800 transition-colors"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowUploadModal(!showUploadModal)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 shadow-glow-sm hover:shadow-glow-md transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Dataset</span>
          </button>
        </div>
      </div>

      {/* Expandable Upload Panel */}
      {showUploadModal && (
        <div className="glass-card p-6 rounded-2xl border border-purple-500/40 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Upload CSV / Excel File</h3>
            <button
              onClick={() => setShowUploadModal(false)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          <DatasetUpload onUploadSuccess={handleUploadSuccess} />
        </div>
      )}

      {/* Files Table */}
      <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden">
        {loading ? (
          <LoadingState message="Loading dataset index..." />
        ) : files.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No files uploaded yet"
            description="Upload CSV or Excel files (up to 25 MB) to start profiling metrics and running AI agent workflows."
            actionLabel="Upload First File"
            onAction={() => setShowUploadModal(true)}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase font-mono tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Dataset Name</th>
                  <th className="py-3.5 px-4 font-medium">Format</th>
                  <th className="py-3.5 px-4 font-medium">Size</th>
                  <th className="py-3.5 px-4 font-medium">Uploaded</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {files.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                          <FileSpreadsheet className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-200 truncate max-w-xs block" title={file.originalName || file.name}>
                            {file.originalName || file.name}
                          </span>
                          {file.rowCount !== null && file.rowCount !== undefined && (
                            <span className="text-[10px] font-mono text-slate-500">
                              {file.rowCount.toLocaleString()} rows • {file.columnCount} columns
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-purple-300 border border-slate-700 text-[10px] font-bold uppercase">
                        {file.extension || 'CSV'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {formatBytes(file.size)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {formatRelativeTime(file.uploadedAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/40 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ready</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {deleteConfirmId === file.id ? (
                          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-red-950/60 border border-red-500/40">
                            <span className="text-[10px] text-red-300 px-1 font-semibold">Delete?</span>
                            <button
                              onClick={() => handleDelete(file.id)}
                              className="px-2 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded hover:bg-red-500"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => navigate(`/data-analyzer?fileId=${file.id}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-purple-300 hover:text-purple-200 bg-purple-950/40 hover:bg-purple-950/70 rounded-lg border border-purple-500/30 transition-colors"
                              title="Analyze dataset"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                              <span>Analyze</span>
                            </button>

                            <button
                              onClick={() => navigate(`/agent?dataset=${encodeURIComponent(file.originalName || file.name)}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
                              title="Ask AI Agent"
                            >
                              <Bot className="w-3.5 h-3.5 text-purple-400" />
                              <span>Agent</span>
                            </button>

                            <button
                              onClick={() => setDeleteConfirmId(file.id)}
                              className="p-1 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                              title="Delete file"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Files;
