import React from 'react';
import { AlertCircle, RefreshCw, UploadCloud } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="w-full bg-rose-950/40 border border-rose-800/80 rounded-3xl p-8 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center animate-fadeIn">
      <div className="w-16 h-16 rounded-2xl bg-rose-900/40 border border-rose-700/60 flex items-center justify-center mb-4 shadow-inner">
        <AlertCircle className="w-8 h-8 text-rose-400" />
      </div>

      <h4 className="text-xl font-bold text-rose-200 mb-2">Processing Issue</h4>
      <p className="text-sm text-rose-300/90 max-w-lg mb-6 leading-relaxed">
        {message}
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-rose-900/60 hover:bg-rose-800 border border-rose-700 text-rose-100 font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          <UploadCloud className="w-4 h-4 text-cyan-400" />
          Choose Another File
        </button>
      </div>
    </div>
  );
};
