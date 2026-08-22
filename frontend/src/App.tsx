import React from 'react';
import { Header } from './components/Header';
import { UploadDropzone } from './components/UploadDropzone';
import { VideoPreview } from './components/VideoPreview';
import { ProcessingProgress } from './components/ProcessingProgress';
import { ResultCard } from './components/ResultCard';
import { ErrorMessage } from './components/ErrorMessage';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { useVideoProcessing } from './hooks/useVideoProcessing';
import { Sparkles } from 'lucide-react';

export function App() {
  const {
    selectedFile,
    mediaType,
    fileDuration,
    hasAudio,
    jobId,
    status,
    stageDescription,
    progress,
    mode,
    setMode,
    error,
    cleanedFilename,
    selectFile,
    startJob,
    cancelProcessing,
    resetAll,
  } = useVideoProcessing();

  const handleNavClick = (target: string) => {
    if (target === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'how-it-works') {
      const el = document.getElementById('how-it-works');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else if (target === 'about') {
      const el = document.getElementById('about');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col justify-between overflow-x-hidden">
      
      {/* Background Ambient Glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyan-500/10 blur-[140px] pointer-events-none rounded-full" />
      <div className="fixed bottom-0 right-10 w-[500px] h-[300px] bg-indigo-500/10 blur-[120px] pointer-events-none rounded-full" />

      <div>
        {/* Header Navigation */}
        <Header onNavClick={handleNavClick} />

        {/* Main Hero & Workspace Container */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          
          {/* Hero Header Section */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-4 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>FFmpeg Audio Denoising & Adaptive Noise Reduction Engine</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-4 leading-tight">
              Remove background noise from your <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">videos & audio</span>
            </h1>

            <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
              Clean speech, reduce background noise, and preserve your original quality across MP4, MOV, WAV, and MP3.
            </p>
          </div>

          {/* Dynamic Workflow Workspace Area */}
          <div className="transition-all duration-300">
            {/* 1. Idle State: Dropzone */}
            {status === 'idle' && !selectedFile && (
              <UploadDropzone onFileSelected={selectFile} maxSizeMB={500} />
            )}

            {/* 2. File Selected State: Video Preview & Mode Selection */}
            {status === 'idle' && selectedFile && (
              <VideoPreview
                file={selectedFile}
                mediaType={mediaType}
                durationSeconds={fileDuration}
                hasAudio={hasAudio}
                mode={mode}
                onModeChange={setMode}
                onRemoveFile={() => selectFile(null)}
                onStartProcessing={startJob}
              />
            )}

            {/* 3. Processing / Uploading State */}
            {(status === 'uploading' || status === 'processing') && (
              <ProcessingProgress
                stageDescription={stageDescription}
                progress={progress}
                mediaType={mediaType}
                onCancel={cancelProcessing}
              />
            )}

            {/* 4. Complete State: Result Card */}
            {status === 'completed' && jobId && (
              <ResultCard
                jobId={jobId}
                originalFilename={selectedFile?.name || 'cleaned_file'}
                cleanedFilename={cleanedFilename}
                mediaType={mediaType}
                onProcessAnother={resetAll}
              />
            )}

            {/* 5. Error State */}
            {status === 'failed' && error && (
              <ErrorMessage
                message={error}
                onRetry={resetAll}
              />
            )}
          </div>

          {/* How It Works & Informational Sections */}
          <HowItWorks />

        </main>
      </div>

      {/* Footer */}
      <Footer onNavClick={handleNavClick} />

    </div>
  );
}


export default App;
