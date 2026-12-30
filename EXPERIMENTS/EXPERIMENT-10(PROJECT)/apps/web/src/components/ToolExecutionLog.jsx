import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

export function ToolExecutionLog({ logs = [] }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  if (!logs || logs.length === 0) return null;

  const handleCopyLogs = () => {
    const text = logs.map(l => `[${new Date(l.timestamp).toLocaleTimeString()}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="px-5 py-3.5 bg-slate-900/80 border-b border-slate-800/80 flex items-center justify-between cursor-pointer hover:bg-slate-900 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-purple-400" />
          <h4 className="text-xs font-semibold text-slate-200 font-mono">
            Execution Log
          </h4>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            {logs.length} events
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCopyLogs();
            }}
            className="p-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors text-xs"
            title="Copy logs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <div className="text-slate-400">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 bg-[#070b12]/95 max-h-56 overflow-y-auto font-mono text-xs space-y-1.5 leading-relaxed">
          {logs.map((log, index) => {
            const timeStr = log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '--:--:--';
            const isError = log.level === 'error';
            return (
              <div key={index} className="flex items-start gap-2.5">
                <span className="text-slate-500 shrink-0">[{timeStr}]</span>
                <span className={isError ? 'text-red-400 font-semibold' : 'text-slate-300'}>
                  {log.message}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ToolExecutionLog;
