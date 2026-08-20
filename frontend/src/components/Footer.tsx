import React from 'react';
import { Volume2, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950 py-10 mt-16 text-xs text-slate-500">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <span className="font-bold text-slate-300">ClearVoice</span>
          <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
        </div>

        <div className="flex items-center gap-1 font-medium">
          <span>Built for speech clarity & zero video quality loss.</span>
        </div>

      </div>
    </footer>
  );
};
