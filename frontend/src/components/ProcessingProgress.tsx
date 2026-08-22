import React from 'react';
import { Loader2, CheckCircle2, Circle, Ban } from 'lucide-react';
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
    <div className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 sm:p-10 flex flex-col items-center text-center backdrop-blur-sm">
      
      {/* Spinner */}
      <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
        <Loader2 className="w-5 h-5 text-zinc-200 animate-spin stroke-[2]" />
      </div>

      {/* Main Header & Status */}
      <h3 className="text-xl font-semibold text-white tracking-tight mb-1">
        {isAudio ? 'Processing audio...' : 'Processing video...'}
      </h3>
      <p className="text-xs text-zinc-400 font-medium mb-6">
        {stageDescription || (isAudio ? 'Cleaning background noise...' : 'Cleaning audio and preserving video stream...')}
      </p>

      {/* Progress Bar & Percentage */}
      <div className="w-full max-w-md mb-6">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
          <span>PROGRESS</span>
          <span className="text-zinc-200 font-semibold">{progress}%</span>
        </div>

        <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
          <div
            className="h-full bg-zinc-200 rounded-full transition-all duration-300"
            style={{ width: `${Math.max(progress, 5)}%` }}
          />
        </div>
      </div>

      {/* Real-time Processing Steps Checklist */}
      <div className="w-full max-w-md bg-zinc-950/60 border border-zinc-800 rounded-lg p-4 mb-6 text-left">
        <div className="space-y-2.5 text-xs">
          {steps.map((step) => {
            const isCompleted = progress >= step.threshold || progress === 100;
            const isCurrent = !isCompleted && progress >= (step.threshold - 20);

            return (
              <div key={step.id} className="flex items-center justify-between font-medium">
                <div className="flex items-center gap-2.5">
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : isCurrent ? (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-300 border-t-transparent animate-spin shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-zinc-700 shrink-0" />
                  )}
                  <span className={isCompleted ? 'text-zinc-200 font-medium' : isCurrent ? 'text-zinc-100 font-semibold' : 'text-zinc-500'}>
                    {step.label}
                  </span>
                </div>
                {isCompleted && (
                  <span className="text-[10px] font-mono text-emerald-400">Done</span>
                )}
                {isCurrent && (
                  <span className="text-[10px] font-mono text-zinc-400">In Progress...</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Cancel Button */}
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors flex items-center gap-1.5"
      >
        <Ban className="w-3.5 h-3.5" />
        Cancel Processing
      </button>

    </div>
  );
};


