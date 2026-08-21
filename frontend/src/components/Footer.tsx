import React from 'react';
import { Volume2, Github } from 'lucide-react';

interface FooterProps {
  onNavClick?: (target: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavClick }) => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950/90 py-10 mt-16 text-xs text-slate-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand & Copy */}
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <span className="font-extrabold text-slate-200 text-sm">NoiseCleaner</span>
          </div>
          <span className="hidden sm:inline text-slate-600">•</span>
          <span className="text-slate-400 font-medium">Clean audio. Keep your video.</span>
          <span className="hidden sm:inline text-slate-600">•</span>
          <span>&copy; {new Date().getFullYear()} NoiseCleaner. All rights reserved.</span>
        </div>

        {/* Navigation Footer Links */}
        <div className="flex items-center gap-6 font-medium text-slate-400">
          <button 
            onClick={() => onNavClick?.('home')} 
            className="hover:text-cyan-400 transition-colors"
          >
            Home
          </button>
          <button 
            onClick={() => onNavClick?.('how-it-works')} 
            className="hover:text-cyan-400 transition-colors"
          >
            How It Works
          </button>
          <button 
            onClick={() => onNavClick?.('about')} 
            className="hover:text-cyan-400 transition-colors"
          >
            About
          </button>
          <a
            href="https://github.com/Siya87/NoiseCleaner"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
        </div>

      </div>
    </footer>
  );
};
