import React, { useMemo } from 'react';
import { 
  FileVideo, 
  Trash2, 
  Wand2, 
  Clock, 
  HardDrive, 
  Volume2, 
  VolumeX, 
  AlertTriangle,
  Sliders,
  CheckCircle2,
  Music
} from 'lucide-react';
import { ProcessingMode, MediaType } from '../types';

interface VideoPreviewProps {
  file: File;
  mediaType?: MediaType;
  durationSeconds?: number | null;
  hasAudio?: boolean | null;
  mode: ProcessingMode;
  onModeChange: (mode: ProcessingMode) => void;
  onRemoveFile: () => void;
  onStartProcessing: () => void;
}

export const VideoPreview: React.FC<VideoPreviewProps> = ({
  file,
  mediaType = 'video',
  durationSeconds,
  hasAudio = true,
  mode,
  onModeChange,
  onRemoveFile,
  onStartProcessing,
}) => {
  const isAudio = mediaType === 'audio';

  const formattedSize = useMemo(() => {
    const mb = file.size / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }, [file.size]);

  const formattedDuration = useMemo(() => {
    if (!durationSeconds || isNaN(durationSeconds)) return 'Analyzing...';
    const mins = Math.floor(durationSeconds / 60);
    const secs = Math.floor(durationSeconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [durationSeconds]);

  const objectUrl = useMemo(() => {
    return URL.createObjectURL(file);
  }, [file]);

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: HTML5 Preview Player (Video vs Audio) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {isAudio ? (
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-8 shadow-inner flex flex-col items-center justify-center text-center min-h-[220px]">
              <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4">
                <Music className="w-8 h-8 text-cyan-400" />
              </div>
              <p className="text-sm font-semibold text-white mb-4 truncate max-w-full px-4">
                {file.name}
              </p>
              <audio src={objectUrl} controls className="w-full max-w-md rounded-xl bg-slate-900" />
            </div>
          ) : (
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner flex items-center justify-center group">
              <video
                src={objectUrl}
                controls
                className="w-full h-full object-contain"
              />
            </div>
          )}

          {/* File Meta Badges */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-mono">
              {isAudio ? <Music className="w-3.5 h-3.5 text-cyan-400" /> : <FileVideo className="w-3.5 h-3.5 text-cyan-400" />}
              <span className="truncate max-w-[160px]" title={file.name}>{file.name}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-mono">
              <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
              <span>{formattedSize}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-mono">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{formattedDuration}</span>
            </div>

            {hasAudio === false ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-semibold">
                <VolumeX className="w-3.5 h-3.5" />
                <span>No Audio Track</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold">
                <Volume2 className="w-3.5 h-3.5" />
                <span>Audio Track OK</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Mode Controls & Start Button */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-cyan-400" />
                Noise Reduction Mode
              </h4>
              <span className="text-xs text-slate-400 font-medium">Select Strength</span>
            </div>

            {/* Mode Option Cards */}
            <div className="grid grid-cols-1 gap-3 mb-4">
              
              {/* Light Mode */}
              <button
                type="button"
                onClick={() => onModeChange('light')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between ${
                  mode === 'light'
                    ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/10'
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">Light</span>
                    {mode === 'light' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    For clean speech. Reduces background hum with minimal voice alteration.
                  </p>
                </div>
              </button>

              {/* Balanced Mode (Default) */}
              <button
                type="button"
                onClick={() => onModeChange('balanced')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between ${
                  mode === 'balanced'
                    ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/10'
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">Balanced</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">Recommended</span>
                    {mode === 'balanced' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Optimal balance between background noise reduction and clear speech.
                  </p>
                </div>
              </button>

              {/* Strong Mode */}
              <button
                type="button"
                onClick={() => onModeChange('strong')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between ${
                  mode === 'strong'
                    ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/10'
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">Strong</span>
                    {mode === 'strong' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    For loud fans, AC, room hum, or heavy background noise.
                  </p>
                </div>
              </button>
            </div>

            {/* Strong Mode Warning Banner */}
            {mode === 'strong' && (
              <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-700/50 text-amber-300 text-xs flex items-start gap-2.5 mb-4">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>Strong processing may slightly affect voice naturalness.</p>
              </div>
            )}

            {/* No Audio Warning Banner */}
            {hasAudio === false && (
              <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-800 text-rose-200 text-xs flex items-start gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-rose-100">No Audio Track Detected</p>
                  <p className="mt-0.5">This file does not contain an audio track. Please choose a file with recorded audio.</p>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onRemoveFile}
              className="flex-1 py-3.5 px-4 rounded-2xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4 text-slate-400" />
              Change File
            </button>

            <button
              type="button"
              disabled={hasAudio === false}
              onClick={onStartProcessing}
              className={`flex-1 py-3.5 px-6 rounded-2xl font-extrabold text-sm transition-all shadow-xl flex items-center justify-center gap-2.5 ${
                hasAudio === false
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                  : 'bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              <Wand2 className="w-4.5 h-4.5 text-slate-950 stroke-[2.5]" />
              {isAudio ? 'Clean My Audio' : 'Clean My Video'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

