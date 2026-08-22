import React from 'react';
import { Github } from 'lucide-react';

interface FooterProps {
  onNavClick?: (target: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavClick }) => {
  return (
    <footer className="w-full border-t border-zinc-800 bg-zinc-950 py-8 mt-12 text-xs text-zinc-400">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Brand & Copy */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
          <span className="font-semibold text-zinc-200 text-sm">NoiseCleaner</span>
          <span className="hidden sm:inline text-zinc-700">•</span>
          <span className="text-zinc-400 font-normal">Remove background noise from your media.</span>
          <span className="hidden sm:inline text-zinc-700">•</span>
          <span className="text-zinc-500 font-mono text-[11px]">&copy; {new Date().getFullYear()} NoiseCleaner</span>
        </div>

        {/* Navigation Footer Links */}
        <div className="flex items-center gap-5 font-medium text-zinc-400">
          <button 
            onClick={() => onNavClick?.('home')} 
            className="hover:text-zinc-200 transition-colors"
          >
            Home
          </button>
          <button 
            onClick={() => onNavClick?.('how-it-works')} 
            className="hover:text-zinc-200 transition-colors"
          >
            How It Works
          </button>
          <button 
            onClick={() => onNavClick?.('about')} 
            className="hover:text-zinc-200 transition-colors"
          >
            About
          </button>
          <a
            href="https://github.com/Siya87/NoiseCleaner"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-200 transition-colors flex items-center gap-1"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
        </div>

      </div>
    </footer>
  );
};

