import React, { useState, useRef } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, FileUp } from 'lucide-react';
import { formatBytes } from '../utils/formatters';
import api from '../services/api';

const MAX_FILE_SIZE_MB = 25;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

export function DatasetUpload({ onUploadSuccess, onUploadError, className = '' }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState('idle'); // 'idle' | 'uploading' | 'processing' | 'completed' | 'failed'
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);
  const [uploadedFileMeta, setUploadedFileMeta] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFile = (file) => {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      throw new Error(`This file format (${ext}) is not supported. Please upload a CSV (.csv) or Excel (.xlsx / .xls) file.`);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new Error(`File is too large (${formatBytes(file.size)}). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`);
    }
  };

  const handleProcessFile = async (file) => {
    setErrorMessage(null);
    setUploadedFileMeta(null);

    try {
      validateFile(file);
      setUploadState('uploading');
      setProgress(35);

      // Trigger upload via API service
      const res = await api.uploadFile(file);
      setProgress(85);
      setUploadState('processing');

      // Processing complete
      setProgress(100);
      setUploadState('completed');
      const fileData = res.data || res.file;
      setUploadedFileMeta(fileData);

      if (onUploadSuccess) {
        onUploadSuccess(fileData);
      }
    } catch (err) {
      setUploadState('failed');
      const msg = err.message || 'The dataset could not be uploaded.';
      setErrorMessage(msg);
      if (onUploadError) {
        onUploadError(msg);
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-7 sm:p-9 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 group ${
          isDragging
            ? 'border-purple-500 bg-purple-500/10 scale-[1.01]'
            : 'border-slate-700/80 hover:border-purple-500/50 bg-slate-900/40 hover:bg-slate-900/70'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".csv,.xlsx,.xls"
          className="hidden"
        />

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-500/20 to-indigo-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 group-hover:border-purple-500/60 shadow-glow-sm transition-all duration-300">
          <UploadCloud className="w-7 h-7" />
        </div>

        <h4 className="text-base font-semibold text-slate-200 mb-1">
          Drop CSV or Excel file here
        </h4>
        <p className="text-xs text-slate-400 mb-4 max-w-sm leading-relaxed">
          Drag and drop your spreadsheet, or click to browse files from your computer.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 rounded-xl transition-all shadow-glow-sm group-hover:shadow-glow-md"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            Browse Files
          </button>
          <span className="text-xs font-mono text-slate-500">
            Supported: CSV, XLSX, XLS (Max 25 MB)
          </span>
        </div>

        {/* Uploading / Processing Overlay */}
        {(uploadState === 'uploading' || uploadState === 'processing') && (
          <div className="absolute inset-0 bg-[#090d16]/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 z-10 animate-fade-in">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin mb-2" />
            <p className="text-sm font-semibold text-slate-200">
              {uploadState === 'uploading' ? 'Uploading dataset...' : 'Profiling dataset with Data Engine...'}
            </p>
            <div className="w-56 h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[11px] font-mono text-slate-400 mt-2">
              {progress}% complete
            </span>
          </div>
        )}
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-3.5 p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5 animate-slide-up">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Success Notification */}
      {uploadedFileMeta && uploadState === 'completed' && (
        <div className="mt-3.5 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-slide-up">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate font-semibold">{uploadedFileMeta.originalName || uploadedFileMeta.name}</span>
            <span className="text-slate-400 font-mono text-[11px]">({formatBytes(uploadedFileMeta.size)})</span>
          </div>
          <span className="text-emerald-400 font-mono text-[11px] uppercase font-bold shrink-0 ml-2">
            Ingested & Profiled
          </span>
        </div>
      )}
    </div>
  );
}

export default DatasetUpload;
