import React, { useRef, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';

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
      setValidationError('Only MP4, MOV, WAV, and MP3 files are supported.');
      return;
    }

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setValidationError(`Maximum file size is ${maxSizeMB} MB.`);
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
      validateAndPass(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPass(e.target.files[0]);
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
        aria-label="Upload audio or video for noise reduction"
        className={`relative group cursor-pointer rounded-xl border transition-all duration-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center focus:outline-none focus:ring-1 focus:ring-zinc-700 ${
          isDragging
            ? 'border-zinc-400 bg-zinc-900/90 border-solid scale-[1.005]'
            : 'border-dashed border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/60'
        }`}
      >
        <div className={`w-11 h-11 rounded-lg bg-zinc-900 border flex items-center justify-center mb-4 transition-colors ${
          isDragging ? 'border-zinc-600 text-white' : 'border-zinc-800 text-zinc-400 group-hover:text-zinc-200 group-hover:border-zinc-700'
        }`}>
          <Upload className="w-5 h-5 stroke-[1.75]" />
        </div>

        <h3 className="text-xl font-semibold text-white tracking-tight mb-1">
          {isDragging ? 'Drop file to upload' : 'Drop your audio or video here'}
        </h3>

        <p className="text-xs text-zinc-400 font-medium mb-5">
          or <span className="text-zinc-200 font-semibold underline underline-offset-4 hover:text-white">browse files</span>
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          className="px-5 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs transition-colors mb-5 shadow-sm"
        >
          Choose file
        </button>

        <p className="text-xs text-zinc-500 font-mono">
          MP4 · MOV · WAV · MP3 · Up to {maxSizeMB} MB
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/quicktime,audio/wav,audio/x-wav,audio/mpeg,.mp4,.m4v,.mov,.qt,.wav,.mp3"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {validationError && (
        <div className="mt-3 p-3.5 rounded-lg bg-rose-950/30 border border-rose-900/60 flex items-start gap-2.5 text-rose-300 text-xs animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-rose-200">Upload Issue</p>
            <p className="text-rose-300/90 mt-0.5">{validationError}</p>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="text-xs text-rose-400 hover:text-rose-200 underline font-medium"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};



