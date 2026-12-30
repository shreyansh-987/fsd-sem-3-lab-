import React from 'react';
import { Sparkles, Send, Trash2, Clock } from 'lucide-react';

const EXAMPLE_PROMPTS = [
  'Analyze my sales.csv and find unusual sales patterns.',
  'Find anomalies in my dataset',
  'Summarize this dataset',
  'Generate insights from my data'
];

export function TaskInput({ prompt, setPrompt, onRunTask, isRunning, onClear }) {
  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/90 shadow-glow-sm">
      <form onSubmit={onRunTask} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-200">
          What do you want ASTRAM to do?
        </label>

        <div className="relative">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isRunning}
            placeholder="e.g. Analyze my sales.csv and find why revenue decreased, then detect outliers."
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-sans leading-relaxed disabled:opacity-60"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onRunTask(e);
              }
            }}
          />
        </div>

        {/* Example Suggestions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
            <Sparkles className="w-3 h-3 text-purple-400" /> Suggestions:
          </span>
          {EXAMPLE_PROMPTS.map((example, i) => (
            <button
              key={i}
              type="button"
              disabled={isRunning}
              onClick={() => setPrompt(example)}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-purple-300 border border-slate-700/60 transition-colors disabled:opacity-50"
            >
              "{example}"
            </button>
          ))}
        </div>

        {/* Actions bar */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>AI Execution Engine Active</span>
          </div>

          <div className="flex items-center gap-2.5">
            {prompt && (
              <button
                type="button"
                disabled={isRunning}
                onClick={onClear}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!prompt.trim() || isRunning}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all ${
                !prompt.trim() || isRunning
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm hover:shadow-glow-md'
              }`}
            >
              {isRunning ? (
                <>
                  <Clock className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing Plan...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Run Task</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default TaskInput;
