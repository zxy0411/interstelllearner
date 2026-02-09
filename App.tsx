
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AccentType, WordInfo, PlaybackSettings, PlayState } from './types';
import { fetchWordsDetails } from './geminiService';
import WordDisplay from './components/WordDisplay';
import ControlPanel from './components/ControlPanel';
import WordInputArea from './components/WordInputArea';

const App: React.FC = () => {
  const [wordsList, setWordsList] = useState<WordInfo[]>([]);
  const [settings, setSettings] = useState<PlaybackSettings>({
    accent: AccentType.US,
    repetitions: 1,
    interval: 1.0,
    speed: 1.0,
  });
  const [playState, setPlayState] = useState<PlayState>({
    isPlaying: false,
    currentIndex: -1,
    currentRepetition: 0,
    isLoading: false,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const playDuhSound = () => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  };

  const getAudioUrl = (word: string, accent: AccentType, currentRep: number) => {
    let type = 2; // Default US
    if (accent === AccentType.UK) type = 1;
    if (accent === AccentType.ALTERNATING) {
      type = (currentRep % 2 === 0) ? 1 : 2; 
    }
    return `https://dict.youdao.com/dictvoice?type=${type}&audio=${encodeURIComponent(word)}`;
  };

  const stopPlayback = useCallback(() => {
    if (playTimeoutRef.current) clearTimeout(playTimeoutRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
    setPlayState(prev => ({ ...prev, isPlaying: false }));
  }, []);

  const playNext = useCallback((index: number, rep: number) => {
    if (index >= wordsList.length) {
      stopPlayback();
      return;
    }

    const currentWord = wordsList[index];
    setPlayState(prev => ({
      ...prev,
      currentIndex: index,
      currentRepetition: rep,
      isPlaying: true
    }));

    const url = getAudioUrl(currentWord.word, settings.accent, rep);
    const audio = new Audio(url);
    audio.playbackRate = settings.speed;
    audioRef.current = audio;

    audio.onended = () => {
      const nextRep = rep + 1;
      if (nextRep < settings.repetitions) {
        playTimeoutRef.current = setTimeout(() => {
          playNext(index, nextRep);
        }, settings.interval * 1000);
      } else {
        playTimeoutRef.current = setTimeout(() => {
          playNext(index + 1, 0);
        }, settings.interval * 1000);
      }
    };

    audio.onerror = () => {
      playDuhSound();
      playTimeoutRef.current = setTimeout(() => {
        const nextRep = rep + 1;
        if (nextRep < settings.repetitions) {
          playNext(index, nextRep);
        } else {
          playNext(index + 1, 0);
        }
      }, settings.interval * 1000);
    };

    audio.play().catch(() => {
      if (audio.onerror) audio.onerror(new Event('error') as any);
    });
  }, [wordsList, settings, stopPlayback]);

  const handleStartPlayback = () => {
    if (wordsList.length === 0) return;
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
    playNext(0, 0);
  };

  const handleWordsSubmit = async (rawWords: string) => {
    const list = rawWords.split(/[\n,;，；]+/).map(w => w.trim()).filter(w => w !== "");
    if (list.length === 0) return;

    setPlayState(prev => ({ ...prev, isLoading: true }));
    try {
      const details = await fetchWordsDetails(list);
      setWordsList(details);
    } catch (err) {
      console.error(err);
    } finally {
      setPlayState(prev => ({ ...prev, isLoading: false }));
    }
  };

  return (
    <div className="min-h-screen pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] px-4 md:px-8 flex flex-col items-center justify-start text-white relative z-10 overflow-y-auto custom-scroll">
      <header className="w-full max-w-6xl flex justify-between items-center py-6 animate-slide-up">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-4xl font-black tracking-tighter glow-text flex items-center gap-2">
            <i className="fas fa-shuttle-space text-purple-400"></i>
            <span>星际播放器</span>
          </h1>
          <p className="text-[8px] md:text-[10px] uppercase font-light tracking-[0.2em] text-purple-300 opacity-60">
            Space Lexicon OS
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {playState.isLoading && (
            <div className="flex items-center gap-2 text-[10px] text-purple-400 font-mono animate-pulse">
              <i className="fas fa-satellite-dish"></i>
              <span>SYNCING...</span>
            </div>
          )}
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-2 space-y-6 animate-slide-up" style={{animationDelay: '0.1s'}}>
          <WordDisplay 
            currentWord={playState.currentIndex >= 0 ? wordsList[playState.currentIndex] : null}
            isPlaying={playState.isPlaying}
            repetition={`${playState.currentRepetition + 1}/${settings.repetitions}`}
          />
          
          <ControlPanel 
            settings={settings}
            onSettingsChange={setSettings}
            onTogglePlay={playState.isPlaying ? stopPlayback : handleStartPlayback}
            isPlaying={playState.isPlaying}
            hasWords={wordsList.length > 0}
            currentIndex={playState.currentIndex}
            totalWords={wordsList.length}
          />
        </div>

        <div className="space-y-6 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <WordInputArea 
            onSubmit={handleWordsSubmit}
            isLoading={playState.isLoading}
            currentWordsCount={wordsList.length}
          />

          <div className="glass rounded-3xl p-5 flex flex-col gap-3 border-t border-white/20">
            <h3 className="text-sm font-bold flex items-center gap-2 text-purple-300 px-1">
              <i className="fas fa-list-check opacity-70"></i>
              任务队列
            </h3>
            <div className="max-h-[300px] overflow-y-auto pr-1 flex flex-col gap-2.5 custom-scroll">
              {wordsList.length === 0 ? (
                <div className="text-xs text-gray-500 italic text-center py-12 opacity-40">
                  <i className="fas fa-box-open block text-2xl mb-2"></i>
                  等待指令输入
                </div>
              ) : (
                wordsList.map((w, idx) => (
                  <div 
                    key={idx} 
                    className={`flex justify-between items-center p-3.5 rounded-2xl transition-all duration-300 active-scale ${
                      playState.currentIndex === idx 
                        ? 'bg-purple-600/40 border border-purple-500/40 shadow-lg' 
                        : 'bg-white/5 border border-white/5'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-base leading-none">{w.word}</span>
                      <span className="text-[10px] text-purple-300/60 mt-1">{w.translation}</span>
                    </div>
                    {playState.currentIndex === idx && (
                      <div className="flex items-center gap-1">
                         <div className="w-1 h-3 bg-white rounded-full animate-[bounce_0.6s_infinite]"></div>
                         <div className="w-1 h-3 bg-white/60 rounded-full animate-[bounce_0.6s_infinite_0.2s]"></div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto py-8 opacity-20 text-[9px] flex flex-col items-center gap-2 animate-slide-up" style={{animationDelay: '0.3s'}}>
        <div className="flex items-center gap-3">
            <span>iOS / ANDROID ADAPTED</span>
            <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
            <span>V3.0 HYBRID</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
