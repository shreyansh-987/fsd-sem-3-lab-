import React, { useState, useRef } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { formatBytes } from '../utils/formatters';

export function FileUpload({ onUploadSuccess, onUploadError, className = '' }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successFile, setSuccessFile] = useState(null);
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
    const validExtensions = ['.csv', '.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    const isValid = validExtensions.some(ext => fileName.endsWith(ext));
    
    if (!isValid) {
      throw new Error('Please upload a valid CSV or Excel (.xlsx/.xls) file.');
    }

    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      throw new Error('File size exceeds 50MB limit.');
    }
  };

  const processFile = async (file) => {
    setErrorMessage(null);
    setSuccessFile(null);

    try {
      validateFile(file);
      setIsUploading(true);
      setUploadProgress(30);

      const formData = new FormData();
      formData.append('file', file);

      // Call API
      const response = await fetch('/api/files', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error?.message || 'Failed to upload file');
      }

      setUploadProgress(100);
      setSuccessFile(data.data);
      if (onUploadSuccess) onUploadSuccess(data.data);
    } catch (err) {
      const msg = err.message || 'Error uploading file';
      setErrorMessage(msg);
      if (onUploadError) onUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 group ${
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

        <div className="flex items-center gap-3">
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
            Supported: CSV, XLSX
          </span>
        </div>

        {/* Uploading progress indicator */}
        {isUploading && (
          <div className="absolute inset-0 bg-[#090d16]/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin mb-2" />
            <p className="text-sm font-medium text-slate-200">Uploading dataset...</p>
            <div className="w-48 h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Error Feedback */}
      {errorMessage && (
        <div className="mt-3.5 p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Success Feedback */}
      {successFile && (
        <div className="mt-3.5 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5 truncate">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate font-medium">{successFile.name}</span>
            <span className="text-slate-400 font-mono text-[11px]">({formatBytes(successFile.size)})</span>
          </div>
          <span className="text-emerald-400 font-medium shrink-0 ml-2">Uploaded Ready</span>
        </div>
      )}
    </div>
  );
}

export default FileUpload;
