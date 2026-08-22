import React, { useRef, useState } from 'react';
import { UploadCloud, FileVideo, AlertCircle, Sparkles, ShieldCheck, HardDrive, Music } from 'lucide-react';

interface UploadDropzoneProps {
  onFileSelected: (file: File) => void;
  maxSizeMB?: number;
}

const SUPPORTED_EXTENSIONS = ['.mp4', '.m4v', '.mov', '.qt', '.wav', '.mp3'];

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onFileSelected,
  maxSizeMB = 500
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndPass = (file: File) => {
    setValidationError(null);

    const fileNameLower = file.name.toLowerCase();
    const isSupported = SUPPORTED_EXTENSIONS.some(ext => fileNameLower.endsWith(ext));

    if (!isSupported) {
      setValidationError('Unsupported file format. Please upload an MP4, MOV, WAV, or MP3 file.');
      return;
    }

    // Validate file size limit
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setValidationError(`File too large. NoiseCleaner supports files up to ${maxSizeMB} MB. Please choose another file.`);
      return;
    }

    onFileSelected(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      validateAndPass(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      validateAndPass(file);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        tabIndex={0}
        role="button"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        aria-label="Upload video or audio for noise reduction"
        className={`relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 p-8 sm:p-12 text-center flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${
          isDragging
            ? 'border-cyan-400 bg-cyan-950/40 scale-[1.01] shadow-2xl shadow-cyan-500/20'
            : 'border-slate-800 hover:border-slate-600 bg-slate-900/50 hover:bg-slate-900/80 shadow-xl'
        }`}
      >
        {/* Decorative ambient gradient backdrop */}
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Upload Icon Container */}
        <div className="relative mb-5">
          <div className="w-20 h-20 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-center shadow-inner group-hover:scale-110 group-hover:border-cyan-500/50 group-hover:shadow-cyan-500/10 transition-all duration-300">
            <UploadCloud className="w-10 h-10 text-cyan-400 stroke-[1.75]" />
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          </div>
        </div>

        {/* Primary Callout */}
        <h3 className="text-2xl font-bold text-white tracking-tight mb-2">
          Drop your media file here
        </h3>

        {/* Secondary Callout */}
        <p className="text-slate-400 text-sm font-medium mb-6">
          or <span className="text-cyan-400 font-semibold underline underline-offset-4 decoration-cyan-500/40 hover:decoration-cyan-400">click to browse</span>
        </p>

        {/* Format Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-slate-300">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 font-mono text-cyan-300">
            <FileVideo className="w-3.5 h-3.5 text-cyan-400" />
            <span>MP4 • MOV • WAV • MP3</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 font-mono text-indigo-300">
            <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
            <span>Maximum {maxSizeMB} MB</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 font-mono text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Adaptive Noise Reduction</span>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/quicktime,audio/wav,audio/x-wav,audio/mpeg,.mp4,.m4v,.mov,.qt,.wav,.mp3"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div className="mt-4 p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 flex items-start gap-3 text-rose-300 text-sm animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-rose-200">Upload Issue</p>
            <p className="text-rose-300/90">{validationError}</p>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="text-xs text-rose-400 hover:text-white underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

