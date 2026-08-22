import React from 'react';
import { 
  UploadCloud, 
  Cpu, 
  Video, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  FileVideo, 
  Volume2, 
  CheckCircle2, 
  Layers,
  Lock,
  Wind,
  VolumeX,
  Headphones
} from 'lucide-react';

export const HowItWorks: React.FC = () => {
  return (
    <div className="w-full space-y-16 mt-16">
      
      {/* 1. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="w-full pt-12 border-t border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4">
          
          <div className="text-center mb-12">
            <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 inline-block mb-3">
              3-STEP WORKFLOW
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              How NoiseCleaner Works
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto mt-2 font-normal">
              High-performance speech enhancement combined with zero-loss video stream copy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Step 1 */}
            <div className="bg-slate-900/50 border border-slate-800/90 rounded-3xl p-6 relative group hover:border-cyan-500/40 transition-all shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-5 font-black text-lg group-hover:scale-110 transition-transform">
                01
              </div>
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-cyan-400" />
                Upload & Analyze
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Upload your MP4, MOV, WAV, or MP3 file and analyze its audio track automatically to detect noise levels.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-900/50 border border-slate-800/90 rounded-3xl p-6 relative group hover:border-teal-500/40 transition-all shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-5 font-black text-lg group-hover:scale-110 transition-transform">
                02
              </div>
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-teal-400" />
                Remove Background Noise
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Spectral noise reduction and speech enhancement filters isolate clarity and normalize loudness levels.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-900/50 border border-slate-800/90 rounded-3xl p-6 relative group hover:border-indigo-500/40 transition-all shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-5 font-black text-lg group-hover:scale-110 transition-transform">
                03
              </div>
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Video className="w-5 h-5 text-indigo-400" />
                Rebuild & Export
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                For video files, original video streams are preserved with zero-loss stream copying. Audio files are exported cleanly in native WAV or MP3 formats.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 2. TECHNICAL BENEFITS SECTION */}
      <section className="w-full">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white tracking-tight">
              Technical Benefits
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Built for speed, stream preservation, and natural vocal clarity across video and audio formats.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Background Noise Reduction</h4>
                <p className="text-slate-400 text-xs leading-relaxed">Reduce unwanted ambient noise and improve speech clarity across recordings.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Speech Enhancement</h4>
                <p className="text-slate-400 text-xs leading-relaxed">Improve the clarity and intelligibility of spoken voice in speech recordings.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Original Video Preserved</h4>
                <p className="text-slate-400 text-xs leading-relaxed">Keep the original video stream without unnecessary video re-encoding.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                <FileVideo className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Multi-Format Support</h4>
                <p className="text-slate-400 text-xs leading-relaxed">Upload and process MP4, MOV, WAV, and MP3 files up to the configured 500 MB limit.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-start gap-4 sm:col-span-2 lg:col-span-2">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Secure File Processing</h4>
                <p className="text-slate-400 text-xs leading-relaxed">Your uploaded files are processed by the NoiseCleaner backend and automatic cleanup is performed after processing.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. SUPPORTED NOISE TYPES SECTION */}
      <section className="w-full">
        <div className="max-w-5xl mx-auto px-4">
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900/80 via-slate-900/50 to-slate-900/80 border border-slate-800">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Wind className="w-5 h-5 text-cyan-400" />
              What can NoiseCleaner help reduce?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mb-6">
              NoiseCleaner is designed to help reduce constant background sound profiles from media speech recordings:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-semibold text-slate-300">
                💨 Fan noise
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-semibold text-slate-300">
                ❄️ AC / room noise
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-semibold text-slate-300">
                🚗 Traffic noise
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-semibold text-slate-300">
                🎙️ Ambient noise
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-semibold text-slate-300 col-span-2 sm:col-span-1">
                🗣️ Background chatter
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION */}
      <section id="about" className="w-full">
        <div className="max-w-5xl mx-auto px-4">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/30 border border-slate-800/80">
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              About NoiseCleaner
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              NoiseCleaner is a web-based video and audio enhancement tool designed to reduce unwanted background noise while preserving the original media stream quality.
            </p>

            <div className="pt-4 border-t border-slate-800/60">
              <span className="text-xs font-semibold text-slate-400 block mb-3">TECHNOLOGIES USED:</span>
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300">FFmpeg</span>
                <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-teal-300">Python</span>
                <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-indigo-300">FastAPI</span>
                <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-blue-300">React</span>
                <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-purple-300">Vercel</span>
                <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300">Render</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

