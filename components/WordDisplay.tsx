
import React from 'react';
import { WordInfo } from '../types';

interface WordDisplayProps {
  currentWord: WordInfo | null;
  isPlaying: boolean;
  repetition: string;
}

const WordDisplay: React.FC<WordDisplayProps> = ({ currentWord, isPlaying, repetition }) => {
  return (
    <div className="glass rounded-[2.5rem] p-6 md:p-10 min-h-[380px] md:min-h-[450px] flex flex-col justify-center items-center text-center relative overflow-hidden border border-white/10 shadow-2xl">
      {/* Dynamic scan line effect */}
      <div className={`absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-400 to-transparent transition-all duration-[2000ms] ease-in-out ${isPlaying ? 'animate-[scan_3s_infinite]' : 'opacity-0'}`}></div>
      
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          50% { opacity: 0.5; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
      
      {!currentWord ? (
        <div className="flex flex-col items-center gap-5 opacity-30">
          <div className="relative">
            <div className="w-24 h-24 rounded-full border border-purple-500/20 animate-[spin_12s_linear_infinite]"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-brain text-4xl text-purple-400"></i>
            </div>
          </div>
          <p className="text-sm font-bold tracking-[0.2em] text-purple-200">READY FOR UPLOAD</p>
        </div>
      ) : (
        <div className="space-y-8 w-full animate-slide-up">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-purple-300 text-[9px] font-black tracking-widest uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]"></span>
              {currentWord.pos || "WORD"} · {repetition}
            </div>
            
            <h2 className="text-6xl md:text-8xl font-black tracking-tighter glow-text break-words leading-tight px-4">
              {currentWord.word}
            </h2>
          </div>

          <div className="max-w-xl mx-auto space-y-4 pt-8 border-t border-white/5 relative px-2">
            <p className="text-2xl md:text-4xl font-bold text-white tracking-tight">
              {currentWord.translation}
            </p>
            <p className="text-sm md:text-base text-gray-400 italic font-light leading-snug opacity-80">
              {currentWord.definition}
            </p>
          </div>
          
          <div className="mt-8 flex justify-center items-end h-8 gap-1 opacity-60">
            {[...Array(20)].map((_, i) => (
              <div 
                key={i} 
                className={`w-1 rounded-full transition-all duration-300 ${isPlaying ? 'bg-purple-500/80' : 'bg-white/10'}`}
                style={{ 
                  height: isPlaying ? `${20 + Math.random() * 80}%` : '3px',
                  transitionDelay: `${i * 0.03}s`
                }}
              ></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WordDisplay;
