import React from 'react';
import { AlertCircle, RefreshCw, Upload } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="w-full bg-rose-950/20 border border-rose-900/50 rounded-xl p-6 flex flex-col items-center text-center animate-fadeIn">
      <div className="w-10 h-10 rounded-lg bg-rose-950 border border-rose-900 flex items-center justify-center mb-3 text-rose-400">
        <AlertCircle className="w-5 h-5 stroke-[1.75]" />
      </div>

      <h4 className="text-base font-semibold text-rose-200 mb-1">Processing Issue</h4>
      <p className="text-xs text-rose-300/80 max-w-md mb-5 leading-relaxed">
        {message}
      </p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onRetry}
          className="py-2 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Try Again
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="py-2 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white font-medium text-xs transition-colors flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          Choose Another File
        </button>
      </div>
    </div>
  );
};

