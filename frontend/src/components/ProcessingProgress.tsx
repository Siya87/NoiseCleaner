import React from 'react';
import { Loader2, Sparkles, CheckCircle2, Circle, Ban } from 'lucide-react';
import { MediaType } from '../types';

interface ProcessingProgressProps {
  stageDescription: string;
  progress: number;
  mediaType?: MediaType;
  onCancel: () => void;
}

const VIDEO_STEPS = [
  { id: 'uploaded', label: 'Video uploaded', threshold: 10 },
  { id: 'extracted', label: 'Audio extracted', threshold: 25 },
  { id: 'noise', label: 'Removing background noise', threshold: 50 },
  { id: 'speech', label: 'Enhancing speech', threshold: 70 },
  { id: 'rebuild', label: 'Rebuilding video stream', threshold: 90 },
];

const AUDIO_STEPS = [
  { id: 'uploaded', label: 'Audio uploaded', threshold: 10 },
  { id: 'extracted', label: 'Audio analysis', threshold: 25 },
  { id: 'noise', label: 'Removing background noise', threshold: 50 },
  { id: 'speech', label: 'Enhancing speech', threshold: 70 },
  { id: 'export', label: 'Exporting clean audio', threshold: 90 },
];

export const ProcessingProgress: React.FC<ProcessingProgressProps> = ({
  stageDescription,
  progress,
  mediaType = 'video',
  onCancel,
}) => {
  const isAudio = mediaType === 'audio';
  const steps = isAudio ? AUDIO_STEPS : VIDEO_STEPS;

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center">
      
      {/* Animated Spinner with Ambient Glow */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner relative">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin stroke-[2]" />
          <div className="absolute inset-0 rounded-3xl border border-cyan-500/30 animate-ping opacity-25" />
        </div>
        <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center animate-bounce">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
        </div>
      </div>

      {/* Main Header & Status */}
      <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
        {isAudio ? 'Your audio is being processed' : 'Your video is being processed'}
      </h3>
      <p className="text-sm text-cyan-400 font-semibold mb-6">
        {stageDescription || (isAudio ? 'Cleaning background noise...' : 'Cleaning audio and preserving video stream...')}
      </p>

      {/* Progress Bar & Percentage */}
      <div className="w-full max-w-lg mb-8">
        <div className="flex items-center justify-between text-xs font-semibold font-mono text-slate-300 mb-2">
          <span>PROGRESS</span>
          <span className="text-cyan-400 text-base font-extrabold">{progress}%</span>
        </div>

        <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 rounded-full transition-all duration-500 shadow-lg shadow-cyan-500/30"
            style={{ width: `${Math.max(progress, 5)}%` }}
          />
        </div>
      </div>

      {/* Real-time Processing Steps Checklist */}
      <div className="w-full max-w-md bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 mb-6 text-left">
        <div className="space-y-3 text-sm">
          {steps.map((step) => {
            const isCompleted = progress >= step.threshold || progress === 100;
            const isCurrent = !isCompleted && progress >= (step.threshold - 20);

            return (
              <div key={step.id} className="flex items-center justify-between font-medium">
                <div className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : isCurrent ? (
                    <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-700 shrink-0" />
                  )}
                  <span className={isCompleted ? 'text-slate-200 font-semibold' : isCurrent ? 'text-cyan-300 font-semibold' : 'text-slate-500'}>
                    {step.label}
                  </span>
                </div>
                {isCompleted && (
                  <span className="text-[11px] font-mono text-emerald-400 font-semibold">✓ Done</span>
                )}
                {isCurrent && (
                  <span className="text-[11px] font-mono text-cyan-400 animate-pulse font-semibold">In Progress...</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Explanatory Helper Note */}
      <p className="text-xs text-slate-400 font-medium mb-6">
        This may take a minute depending on your file duration.
      </p>

      {/* Cancel Button */}
      <button
        type="button"
        onClick={onCancel}
        className="px-5 py-2.5 rounded-xl border border-slate-800 hover:border-rose-800/80 bg-slate-950/80 hover:bg-rose-950/30 text-slate-400 hover:text-rose-300 text-xs font-semibold transition-all flex items-center gap-2"
      >
        <Ban className="w-3.5 h-3.5" />
        Cancel Processing
      </button>

    </div>
  );
};

