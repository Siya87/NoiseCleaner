import React from 'react';
import { Volume2, Github } from 'lucide-react';

interface HeaderProps {
  onNavClick?: (target: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavClick }) => {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div 
          className="flex items-center gap-3 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-cyan-500/50 rounded-xl p-1"
          onClick={() => onNavClick?.('home')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavClick?.('home')}
          aria-label="NoiseCleaner Home"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-200">
            <Volume2 className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              NoiseCleaner
            </span>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Remove background noise from your videos
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium text-slate-300" aria-label="Main Navigation">
          <button 
            onClick={() => onNavClick?.('home')} 
            className="hover:text-cyan-400 transition-colors py-1 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 rounded-md px-1.5"
          >
            Home
          </button>
          <button 
            onClick={() => onNavClick?.('how-it-works')} 
            className="hover:text-cyan-400 transition-colors py-1 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 rounded-md px-1.5"
          >
            How It Works
          </button>
          <button 
            onClick={() => onNavClick?.('about')} 
            className="hover:text-cyan-400 transition-colors py-1 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 rounded-md px-1.5 hidden sm:block"
          >
            About
          </button>
          
          <a
            href="https://github.com/Siya87/NoiseCleaner"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all text-xs font-semibold"
            aria-label="NoiseCleaner GitHub Repository"
          >
            <Github className="w-4 h-4 text-slate-300" />
            <span>GitHub</span>
          </a>
        </nav>

      </div>
    </header>
  );
};
