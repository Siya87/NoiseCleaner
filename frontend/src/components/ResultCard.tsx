import React, { useState } from 'react';
import { Download, RefreshCw, CheckCircle2, Music, Volume2 } from 'lucide-react';
import { api } from '../services/api';
import { MediaType } from '../types';

interface ResultCardProps {
  jobId: string;
  originalFilename: string;
  cleanedFilename: string;
  mediaType?: MediaType;
  onProcessAnother: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  jobId,
  originalFilename,
  cleanedFilename,
  mediaType = 'video',
  onProcessAnother,
}) => {
  const [activeTab, setActiveTab] = useState<'cleaned' | 'original'>('cleaned');
  const isAudio = mediaType === 'audio';

  const downloadUrl = api.getDownloadUrl(jobId);
  const cleanedStreamUrl = api.getCleanedVideoStreamUrl(jobId);
  const originalStreamUrl = api.getOriginalVideoStreamUrl(jobId);

  const displayFilename = cleanedFilename || originalFilename;

  return (
    <div className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 sm:p-8 backdrop-blur-sm animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-4 h-4 stroke-[2]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-tight">
              {isAudio ? 'Cleaned audio ready' : 'Cleaned video ready'}
            </h3>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">
              {displayFilename}
            </p>
          </div>
        </div>

        {/* Tab Toggle for Original vs Cleaned Preview */}
        <div className="flex items-center p-1 rounded-lg bg-zinc-950 border border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveTab('cleaned')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'cleaned'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Cleaned
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('original')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'original'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Original
          </button>
        </div>
      </div>

      {/* Player Display (Video vs Audio) */}
      {isAudio ? (
        <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-6 mb-6 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-3 text-zinc-300">
            <Volume2 className="w-5 h-5 stroke-[1.75]" />
          </div>

          <p className="text-xs font-mono text-zinc-400 mb-4">
            {activeTab === 'cleaned' ? 'Cleaned Audio' : 'Original Audio'}
          </p>

          <div className="w-full max-w-xl">
            <audio
              key={activeTab}
              src={activeTab === 'cleaned' ? cleanedStreamUrl : originalStreamUrl}
              controls
              autoPlay={activeTab === 'cleaned'}
              className="w-full rounded-md bg-zinc-900"
            />
          </div>
        </div>
      ) : (
        <div className="relative aspect-video rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 mb-6">
          <video
            key={activeTab}
            src={activeTab === 'cleaned' ? cleanedStreamUrl : originalStreamUrl}
            controls
            autoPlay={activeTab === 'cleaned'}
            className="w-full h-full object-contain"
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={onProcessAnother}
          className="w-full sm:w-auto py-2 px-4 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-medium text-xs transition-colors flex items-center justify-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
          Process Another File
        </button>

        <a
          href={downloadUrl}
          download={displayFilename}
          className="w-full sm:w-auto py-2 px-5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4 stroke-[2]" />
          {isAudio ? 'Download Cleaned Audio' : 'Download Cleaned Video'}
        </a>
      </div>

    </div>
  );
};


