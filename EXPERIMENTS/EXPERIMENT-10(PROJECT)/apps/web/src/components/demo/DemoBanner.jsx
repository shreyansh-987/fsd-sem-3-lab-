import React from 'react';
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  X, 
  Database,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useDemo } from '../../context/DemoContext';

export default function DemoBanner() {
  const { 
    isDemoMode, 
    currentStep, 
    currentStepIndex, 
    totalSteps, 
    nextStep, 
    prevStep, 
    exitDemo 
  } = useDemo();

  if (!isDemoMode || !currentStep) return null;

  return (
    <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border-b border-purple-500/40 px-4 py-2.5 shadow-lg relative z-40 animate-fade-in text-white">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        {/* Left: Demo Mode Badge & Step Info */}
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span>ASTRAM DEMO MODE</span>
          </span>

          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-amber-300 border border-amber-500/30">
            DEMO DATA
          </span>

          <span className="text-slate-400 font-mono hidden sm:inline">
            Step {currentStepIndex + 1} of {totalSteps}:
          </span>
          <strong className="text-slate-100 font-semibold truncate max-w-xs sm:max-w-md">
            {currentStep.title}
          </strong>
        </div>

        {/* Center: Step description */}
        <p className="text-slate-400 text-[11px] truncate max-w-md hidden lg:block">
          {currentStep.description}
        </p>

        {/* Right: Step Navigation Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStepIndex === 0}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <button
            type="button"
            onClick={nextStep}
            className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-glow-sm transition-all"
          >
            <span>{currentStepIndex === totalSteps - 1 ? 'Finish Demo' : 'Next Step'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={exitDemo}
            title="Exit Demo Mode"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
