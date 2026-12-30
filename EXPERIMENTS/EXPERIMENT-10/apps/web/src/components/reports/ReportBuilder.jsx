import React from 'react';
import { 
  FileText, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  Loader2, 
  FileCode,
  Settings2
} from 'lucide-react';
import ReportSectionSelector from './ReportSectionSelector';

export default function ReportBuilder({
  config,
  onChangeConfig,
  sections,
  onToggleSection,
  onSelectAllSections,
  onDeselectAllSections,
  onGenerateReport,
  onDownloadPdf,
  onDownloadJson,
  isGenerating,
  generationStage,
  hasReport
}) {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-5 shadow-lg space-y-5">
        <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-3">
          <Settings2 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-200">Report Configuration</h3>
        </div>

        {/* Metadata Inputs */}
        <div className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-400 font-medium mb-1">Report Title</label>
            <input
              type="text"
              value={config.title}
              onChange={(e) => onChangeConfig('title', e.target.value)}
              placeholder="e.g. Sales Performance Analysis"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Subtitle / Objective</label>
            <input
              type="text"
              value={config.subtitle}
              onChange={(e) => onChangeConfig('subtitle', e.target.value)}
              placeholder="e.g. Automated Descriptive & Statistical Audit"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Author</label>
              <input
                type="text"
                value={config.author}
                onChange={(e) => onChangeConfig('author', e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Date</label>
              <input
                type="date"
                value={config.date}
                onChange={(e) => onChangeConfig('date', e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Section Selector */}
        <div className="pt-2 border-t border-slate-800/80">
          <ReportSectionSelector
            sections={sections}
            onToggleSection={onToggleSection}
            onSelectAll={onSelectAllSections}
            onDeselectAll={onDeselectAllSections}
          />
        </div>

        {/* Generation Progress Indicator */}
        {isGenerating && (
          <div className="p-3.5 bg-cyan-950/30 border border-cyan-500/30 rounded-lg flex items-center space-x-3 text-xs text-cyan-300">
            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
            <span>{generationStage || 'Processing analytics...'}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
          <button
            type="button"
            onClick={onGenerateReport}
            disabled={isGenerating}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium py-2.5 px-4 rounded-lg text-xs transition-all shadow-md shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Building Report...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Report</span>
              </>
            )}
          </button>

          {hasReport && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={onDownloadPdf}
                className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-medium py-2 px-3 rounded-lg text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={onDownloadJson}
                className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-medium py-2 px-3 rounded-lg text-xs transition-colors"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-400" />
                <span>Download JSON</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
