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
  Check,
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
    <div className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 sm:p-8 backdrop-blur-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Col: HTML5 Preview Player (Video vs Audio) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {isAudio ? (
            <div className="rounded-lg bg-zinc-950 border border-zinc-800/80 p-6 flex flex-col items-center justify-center text-center min-h-[200px]">
              <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-3 text-zinc-300">
                <Music className="w-5 h-5 stroke-[1.75]" />
              </div>
              <p className="text-xs font-mono text-zinc-200 mb-4 truncate max-w-full px-4">
                {file.name}
              </p>
              <audio src={objectUrl} controls className="w-full max-w-md rounded-md bg-zinc-900" />
            </div>
          ) : (
            <div className="relative aspect-video rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center">
              <video
                src={objectUrl}
                controls
                className="w-full h-full object-contain"
              />
            </div>
          )}

          {/* File Meta Badges */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400 font-mono pt-1">
            <div className="flex items-center gap-1.5 truncate max-w-[200px]" title={file.name}>
              {isAudio ? <Music className="w-3.5 h-3.5 text-zinc-400 shrink-0" /> : <FileVideo className="w-3.5 h-3.5 text-zinc-400 shrink-0" />}
              <span className="truncate">{file.name}</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-zinc-500" />
              <span>{formattedSize}</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span>{formattedDuration}</span>
            </div>
            {hasAudio === false && (
              <>
                <span>·</span>
                <span className="text-rose-400 font-sans font-medium flex items-center gap-1">
                  <VolumeX className="w-3.5 h-3.5" /> No audio track
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Col: Mode Controls & Start Button */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                Noise Reduction Mode
              </h4>
            </div>

            {/* Mode Options */}
            <div className="space-y-2 mb-4">
              
              {/* Light Mode */}
              <button
                type="button"
                onClick={() => onModeChange('light')}
                className={`w-full p-3 rounded-lg border text-left transition-colors flex items-start justify-between ${
                  mode === 'light'
                    ? 'border-zinc-500 bg-zinc-800/80 text-white'
                    : 'border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-100">Light</span>
                    {mode === 'light' && <Check className="w-3.5 h-3.5 text-zinc-100" />}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-normal">
                    Reduces background hum with minimal voice alteration.
                  </p>
                </div>
              </button>

              {/* Balanced Mode (Default) */}
              <button
                type="button"
                onClick={() => onModeChange('balanced')}
                className={`w-full p-3 rounded-lg border text-left transition-colors flex items-start justify-between ${
                  mode === 'balanced'
                    ? 'border-zinc-500 bg-zinc-800/80 text-white'
                    : 'border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-100">Balanced</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 border border-zinc-700 text-zinc-300 font-mono">Recommended</span>
                    {mode === 'balanced' && <Check className="w-3.5 h-3.5 text-zinc-100" />}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-normal">
                    Optimal balance between noise reduction and speech clarity.
                  </p>
                </div>
              </button>

              {/* Strong Mode */}
              <button
                type="button"
                onClick={() => onModeChange('strong')}
                className={`w-full p-3 rounded-lg border text-left transition-colors flex items-start justify-between ${
                  mode === 'strong'
                    ? 'border-zinc-500 bg-zinc-800/80 text-white'
                    : 'border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-100">Strong</span>
                    {mode === 'strong' && <Check className="w-3.5 h-3.5 text-zinc-100" />}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-normal">
                    For loud fans, AC, traffic, or heavy background noise.
                  </p>
                </div>
              </button>
            </div>

            {/* No Audio Warning Banner */}
            {hasAudio === false && (
              <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs flex items-start gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p>No audio track detected in this file. Please select a file with recorded audio.</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onRemoveFile}
              className="flex-1 py-2 px-3 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-medium text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
              Change File
            </button>

            <button
              type="button"
              disabled={hasAudio === false}
              onClick={onStartProcessing}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-2 ${
                hasAudio === false
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
                  : 'bg-zinc-100 hover:bg-white text-zinc-950'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5 stroke-[2]" />
              {isAudio ? 'Clean My Audio' : 'Clean My Video'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};


