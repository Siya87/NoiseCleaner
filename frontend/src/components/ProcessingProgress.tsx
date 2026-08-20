import React from 'react';
import { Loader2, Sparkles, CheckCircle2, XCircle, Ban } from 'lucide-react';

interface ProcessingProgressProps {
  stageDescription: string;
  progress: number;
  onCancel: () => void;
}

const STAGE_STEPS = [
  { key: 'uploading', label: 'Upload' },
  { key: 'preparing_audio', label: 'Extract Audio' },
  { key: 'analyzing', label: 'Analyze Noise' },
  { key: 'removing_noise', label: 'Remove Noise' },
  { key: 'enhancing_voice', label: 'Enhance Speech' },
  { key: 'rebuilding_video', label: 'Rebuild MP4' },
  { key: 'complete', label: 'Complete' },
];

export const ProcessingProgress: React.FC<ProcessingProgressProps> = ({
  stageDescription,
  progress,
  onCancel,
}) => {
  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center">
      
      {/* Animated Spinner with Sparkles */}
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner relative">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin stroke-[2]" />
          <div className="absolute inset-0 rounded-3xl border border-cyan-500/30 animate-ping opacity-25" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center animate-bounce">
          <Sparkles className="w-4 h-4 text-cyan-300" />
        </div>
      </div>

      {/* Main Status Text */}
      <h3 className="text-2xl font-extrabold text-white tracking-tight mb-2">
        {stageDescription || 'Processing your video...'}
      </h3>
      <p className="text-sm text-slate-400 font-medium mb-8 max-w-md">
        Please wait while our backend cleans background noise and recombines your video.
      </p>

      {/* Progress Bar & Percentage */}
      <div className="w-full max-w-xl mb-10">
        <div className="flex items-center justify-between text-xs font-semibold font-mono text-slate-300 mb-2">
          <span>PROGRESS</span>
          <span className="text-cyan-400 text-sm font-bold">{progress}%</span>
        </div>

        <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 rounded-full transition-all duration-500 shadow-lg shadow-cyan-500/30"
            style={{ width: `${Math.max(progress, 5)}%` }}
          />
        </div>
      </div>

      {/* Stage Dots / Steps */}
      <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-10">
        {STAGE_STEPS.map((step, idx) => {
          const stepPercent = ((idx + 1) / STAGE_STEPS.length) * 100;
          const isDone = progress >= stepPercent || progress === 100;
          const isCurrent = !isDone && progress >= (stepPercent - 15);

          return (
            <div
              key={step.key}
              className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                isDone
                  ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
                  : isCurrent
                  ? 'border-cyan-400/50 bg-cyan-950/30 text-cyan-300 animate-pulse'
                  : 'border-slate-800 bg-slate-950/40 text-slate-500'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-1" />
              ) : (
                <div className={`w-2 h-2 rounded-full mb-1.5 ${isCurrent ? 'bg-cyan-400 animate-ping' : 'bg-slate-700'}`} />
              )}
              <span className="text-[11px] font-semibold tracking-tight">{step.label}</span>
            </div>
          );
        })}
      </div>

      {/* Cancel Button */}
      <button
        type="button"
        onClick={onCancel}
        className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-rose-800/80 bg-slate-950/50 hover:bg-rose-950/30 text-slate-400 hover:text-rose-300 text-xs font-semibold transition-all flex items-center gap-2"
      >
        <Ban className="w-3.5 h-3.5" />
        Cancel Processing
      </button>

    </div>
  );
};
