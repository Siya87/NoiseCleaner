import React from 'react';
import { Volume2, Github } from 'lucide-react';

interface HeaderProps {
  onNavClick?: (target: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavClick }) => {
  return (
    <header className="sticky top-0 z-50 bg-zinc-950/90 backdrop-blur-sm border-b border-zinc-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer rounded-lg transition-opacity hover:opacity-90 focus:outline-none focus:ring-1 focus:ring-zinc-700"
          onClick={() => onNavClick?.('home')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavClick?.('home')}
          aria-label="NoiseCleaner Home"
        >
          <div className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
            <Volume2 className="w-4 h-4 stroke-[2]" />
          </div>
          <span className="text-base font-semibold text-white tracking-tight">
            NoiseCleaner
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-6 text-xs font-medium text-zinc-400" aria-label="Main Navigation">
          <button 
            onClick={() => onNavClick?.('home')} 
            className="hover:text-zinc-100 transition-colors"
          >
            Home
          </button>
          <button 
            onClick={() => onNavClick?.('how-it-works')} 
            className="hover:text-zinc-100 transition-colors"
          >
            How It Works
          </button>
          <button 
            onClick={() => onNavClick?.('about')} 
            className="hover:text-zinc-100 transition-colors hidden sm:block"
          >
            About
          </button>
          
          <a
            href="https://github.com/Siya87/NoiseCleaner"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all text-xs font-medium"
            aria-label="NoiseCleaner GitHub Repository"
          >
            <Github className="w-3.5 h-3.5 text-zinc-400" />
            <span>GitHub</span>
          </a>
        </nav>

      </div>
    </header>
  );
};

