import React from 'react';

export const HowItWorks: React.FC = () => {
  return (
    <div className="w-full space-y-12 mt-12 pt-8 border-t border-zinc-800/80 text-zinc-300">
      
      {/* 1. COMPACT PROCESS EXPLANATION (01 Upload, 02 Clean, 03 Download) */}
      <section id="how-it-works" className="w-full">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-6">
          Workflow
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Step 01 */}
          <div className="p-4 rounded-lg bg-zinc-900/40 border border-zinc-800/80">
            <span className="text-xs font-mono font-semibold text-zinc-500 block mb-1">01</span>
            <h3 className="text-sm font-semibold text-white mb-1">
              Upload
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Select your video or audio file (MP4, MOV, WAV, MP3 up to 500 MB).
            </p>
          </div>

          {/* Step 02 */}
          <div className="p-4 rounded-lg bg-zinc-900/40 border border-zinc-800/80">
            <span className="text-xs font-mono font-semibold text-zinc-500 block mb-1">02</span>
            <h3 className="text-sm font-semibold text-white mb-1">
              Clean
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              NoiseCleaner analyzes the audio track and applies adaptive noise reduction.
            </p>
          </div>

          {/* Step 03 */}
          <div className="p-4 rounded-lg bg-zinc-900/40 border border-zinc-800/80">
            <span className="text-xs font-mono font-semibold text-zinc-500 block mb-1">03</span>
            <h3 className="text-sm font-semibold text-white mb-1">
              Download
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Download your cleaned media without re-encoding the video stream.
            </p>
          </div>

        </div>
      </section>

      {/* 2. TECHNICAL SPECIFICATIONS (Simple Factual Table Rows) */}
      <section className="w-full">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
          Technical Specifications
        </h2>

        <div className="rounded-lg bg-zinc-900/40 border border-zinc-800/80 divide-y divide-zinc-800/80 text-xs">
          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="font-medium text-zinc-400">Supported formats</span>
            <span className="font-mono text-zinc-200">MP4 · MOV · WAV · MP3</span>
          </div>

          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="font-medium text-zinc-400">Video stream preservation</span>
            <span className="text-zinc-200">Original video stream preserved without re-encoding</span>
          </div>

          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="font-medium text-zinc-400">Noise reduction engine</span>
            <span className="text-zinc-200">Adaptive spectral processing</span>
          </div>

          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="font-medium text-zinc-400">Maximum file size</span>
            <span className="font-mono text-zinc-200">500 MB</span>
          </div>

          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="font-medium text-zinc-400">Processing pipeline</span>
            <span className="text-zinc-200">Server-side FFmpeg pipeline</span>
          </div>
        </div>
      </section>

      {/* 3. SUPPORTED NOISE TYPES (Simple Factual List) */}
      <section className="w-full">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Supported Noise Profiles
        </h2>
        <p className="text-xs text-zinc-400 mb-4">
          NoiseCleaner is engineered to reduce steady background noise profiles from voice recordings:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs font-medium">
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300">
            • Fan & HVAC noise
          </div>
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300">
            • Air conditioning hum
          </div>
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300">
            • Room ambience & reverb
          </div>
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300">
            • Traffic & outdoor hum
          </div>
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300">
            • Background chatter
          </div>
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300">
            • Electrical line hum
          </div>
          <div className="p-2.5 rounded-md bg-zinc-900/50 border border-zinc-800 text-zinc-300 sm:col-span-2 lg:col-span-2">
            • Wind & low-frequency rumble
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION */}
      <section id="about" className="w-full pt-2">
        <div className="p-5 rounded-lg bg-zinc-900/30 border border-zinc-800">
          <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
            About NoiseCleaner
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed mb-4">
            NoiseCleaner is a tool for removing unwanted background noise from video and audio files while keeping the original video stream intact.
          </p>

          <div className="flex flex-wrap gap-2 text-[11px] font-mono text-zinc-400">
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">FFmpeg</span>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">Python</span>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">FastAPI</span>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">React</span>
          </div>
        </div>
      </section>

    </div>
  );
};


