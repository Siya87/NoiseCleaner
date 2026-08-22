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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white flex flex-col justify-between overflow-x-hidden">
      <div>
        {/* Header Navigation */}
        <Header onNavClick={handleNavClick} />

        {/* Main Hero & Workspace Container */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          
          {/* Hero Header Section */}
          <div className="text-center mb-8 sm:mb-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-3">
              Clean background noise from your media
            </h1>

            <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto font-normal leading-relaxed">
              Remove background noise from MP4, MOV, WAV, and MP3 files while preserving speech clarity and video streams.
            </p>
          </div>

          {/* Dynamic Workflow Workspace Area */}
          <div className="transition-all duration-200">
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

