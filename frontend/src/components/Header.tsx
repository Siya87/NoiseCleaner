import React from 'react';
import { Volume2, Sparkles, ShieldCheck, Zap } from 'lucide-react';

interface HeaderProps {
  onNavClick?: (target: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavClick }) => {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => onNavClick?.('home')}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-200">
            <Volume2 className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                ClearVoice
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Remove background noise from your videos
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-300">
          <button 
            onClick={() => onNavClick?.('home')} 
            className="hover:text-cyan-400 transition-colors py-1"
          >
            Home
          </button>
          <button 
            onClick={() => onNavClick?.('how-it-works')} 
            className="hover:text-cyan-400 transition-colors py-1"
          >
            How It Works
          </button>
          <button 
            onClick={() => onNavClick?.('about')} 
            className="hover:text-cyan-400 transition-colors py-1 hidden sm:block"
          >
            About
          </button>
        </nav>

      </div>
    </header>
  );
};
