import React from 'react';
import { 
  FileText, 
  Download, 
  Trash2, 
  Eye, 
  Calendar, 
  Database,
  FileCode,
  Clock
} from 'lucide-react';

export default function ReportHistory({ 
  reports, 
  onViewReport, 
  onDownloadPdf, 
  onDownloadJson, 
  onDeleteReport,
  activeReportId 
}) {
  if (!reports || reports.length === 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-5 text-center">
        <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p className="text-xs font-medium text-slate-400">No Generated Reports in History</p>
        <p className="text-[11px] text-slate-500 mt-0.5">Click "Generate Report" above to build your first report.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-200">Recent Reports ({reports.length})</h3>
        </div>
      </div>

      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
        {reports.map((report) => {
          const isActive = activeReportId === report.id;
          return (
            <div
              key={report.id}
              className={`p-3 rounded-lg border transition-all ${
                isActive
                  ? 'bg-cyan-950/20 border-cyan-500/50 shadow-sm'
                  : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1 min-w-0 pr-2">
                  <h4 className="text-xs font-semibold text-slate-200 truncate">{report.title}</h4>
                  <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                    <span className="flex items-center space-x-1">
                      <Database className="w-3 h-3 text-cyan-400" />
                      <span className="truncate max-w-[120px]">{report.datasetName}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => onViewReport(report.id)}
                    title="View Report Preview"
                    className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadPdf(report.id)}
                    title="Download PDF"
                    className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadJson(report.id)}
                    title="Download JSON"
                    className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded transition-colors"
                  >
                    <FileCode className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReport(report.id)}
                    title="Delete Report"
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
