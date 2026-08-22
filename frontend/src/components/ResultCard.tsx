import React, { useState } from 'react';
import { Download, RefreshCw, CheckCircle, Sparkles, Film, CheckCircle2, Music, Volume2 } from 'lucide-react';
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
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 text-center sm:text-left border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shadow-lg shadow-emerald-500/10">
            <CheckCircle className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              {isAudio ? 'Your cleaned audio is ready' : 'Your cleaned video is ready'}
            </h3>
            <p className="text-sm text-cyan-400 font-mono mt-0.5">
              {displayFilename}
            </p>
          </div>
        </div>

        {/* Tab Toggle for Original vs Cleaned Preview */}
        <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('cleaned')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'cleaned'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isAudio ? 'Cleaned Audio' : 'Cleaned Video'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('original')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'original'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isAudio ? <Music className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5" />}
            {isAudio ? 'Original Audio' : 'Original Video'}
          </button>
        </div>
      </div>

      {/* Completion Status Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Noise reduction</span>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Speech enhancement</span>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">{isAudio ? 'Audio export' : 'Video preservation'}</span>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
          </span>
        </div>
      </div>

      {/* Player Display (Video vs Audio) */}
      {isAudio ? (
        <div className="rounded-2xl bg-slate-950 border border-slate-800 p-8 shadow-2xl mb-8 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4 relative">
            <Volume2 className="w-10 h-10 text-cyan-400" />
            <div className="absolute inset-0 rounded-full border border-cyan-400/20 animate-ping opacity-30" />
          </div>

          <div className="inline-block px-3 py-1 rounded-lg text-xs font-bold font-mono border backdrop-blur-md mb-4 bg-cyan-950/90 border-cyan-400/50 text-cyan-300">
            {activeTab === 'cleaned' ? '✨ CLEANED AUDIO PREVIEW' : '🔊 ORIGINAL AUDIO PREVIEW'}
          </div>

          <div className="w-full max-w-xl">
            <audio
              key={activeTab}
              src={activeTab === 'cleaned' ? cleanedStreamUrl : originalStreamUrl}
              controls
              autoPlay={activeTab === 'cleaned'}
              className="w-full rounded-xl bg-slate-900 text-cyan-400"
            />
          </div>
        </div>
      ) : (
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl mb-8">
          <video
            key={activeTab}
            src={activeTab === 'cleaned' ? cleanedStreamUrl : originalStreamUrl}
            controls
            autoPlay={activeTab === 'cleaned'}
            className="w-full h-full object-contain"
          />
          <div className="absolute top-4 left-4 pointer-events-none">
            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono border backdrop-blur-md shadow-lg ${
              activeTab === 'cleaned'
                ? 'bg-cyan-950/90 border-cyan-400/50 text-cyan-300'
                : 'bg-slate-900/90 border-slate-700 text-slate-300'
            }`}>
              {activeTab === 'cleaned' ? '✨ CLEANED AUDIO' : '🔊 ORIGINAL AUDIO'}
            </span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={onProcessAnother}
          className="w-full sm:w-auto py-3.5 px-6 rounded-2xl border border-slate-800 hover:border-slate-600 bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4 text-slate-400" />
          {isAudio ? 'Process Another Audio' : 'Process Another Video'}
        </button>

        <a
          href={downloadUrl}
          download={displayFilename}
          className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5"
        >
          <Download className="w-5 h-5 stroke-[2.5]" />
          {isAudio ? 'Download Cleaned Audio' : 'Download Cleaned Video'}
        </a>
      </div>

    </div>
  );
};

