import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading data...', submessage }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
        <div className="absolute w-6 h-6 rounded-full bg-purple-500/10 blur-sm animate-pulse" />
      </div>
      <p className="text-sm font-medium text-slate-300">{message}</p>
      {submessage && <p className="text-xs text-slate-500 mt-1">{submessage}</p>}
    </div>
  );
}

export default LoadingState;
