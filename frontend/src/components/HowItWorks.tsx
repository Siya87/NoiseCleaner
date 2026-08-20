import React from 'react';
import { UploadCloud, Cpu, Video, Sparkles, ShieldCheck, Zap } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="w-full py-16 border-t border-slate-800/80 mt-16">
      <div className="max-w-5xl mx-auto px-4">
        
        <div className="text-center mb-12">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 inline-block mb-3">
            SIMPLE 3-STEP PIPELINE
          </span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            How ClearVoice Works
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto mt-2">
            High-performance audio processing combined with zero-loss video stream copy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Step 1 */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative group hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 font-bold text-lg group-hover:scale-110 transition-transform">
              1
            </div>
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-cyan-400" />
              Upload & Analyze
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Drag and drop your MP4. ClearVoice extracts the uncompressed audio track and performs high-precision noise floor analysis.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative group hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-4 font-bold text-lg group-hover:scale-110 transition-transform">
              2
            </div>
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-teal-400" />
              Spectral Denoising
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Our speech enhancement algorithms isolate and remove fan, AC, and room noise, then apply -16 LUFS loudness normalization.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative group hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 font-bold text-lg group-hover:scale-110 transition-transform">
              3
            </div>
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Video className="w-5 h-5 text-indigo-400" />
              Original Stream Copy
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              FFmpeg recombines cleaned AAC audio with your original video stream intact (<code className="text-cyan-300 font-mono text-[10px]">-c:v copy</code>) with zero resolution or quality loss.
            </p>
          </div>

        </div>

        {/* Feature Highlights Grid */}
        <div className="mt-12 p-6 rounded-2xl bg-slate-900/30 border border-slate-800/60 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center gap-1.5">
            <Zap className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-bold text-slate-200">Zero Video Re-encoding</span>
            <span className="text-xs text-slate-400">100% video stream copy</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-bold text-slate-200">100% Local & Private</span>
            <span className="text-xs text-slate-400">No data sent to third parties</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span className="text-sm font-bold text-slate-200">-16 LUFS Loudness</span>
            <span className="text-xs text-slate-400">Standard web speech clarity</span>
          </div>
        </div>

      </div>
    </section>
  );
};
