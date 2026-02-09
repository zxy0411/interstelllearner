
import React from 'react';
import { AccentType, PlaybackSettings } from '../types';

interface ControlPanelProps {
  settings: PlaybackSettings;
  onSettingsChange: (s: PlaybackSettings) => void;
  onTogglePlay: () => void;
  isPlaying: boolean;
  hasWords: boolean;
  currentIndex: number;
  totalWords: number;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  settings, 
  onSettingsChange, 
  onTogglePlay, 
  isPlaying, 
  hasWords,
  currentIndex,
  totalWords
}) => {
  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  const updateSetting = <K extends keyof PlaybackSettings>(key: K, value: PlaybackSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div className="glass rounded-[2rem] p-5 md:p-6 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Accent Selection */}
        <div className="flex flex-col gap-1.5 col-span-2 lg:col-span-1">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">语音</label>
          <div className="flex bg-white/5 rounded-2xl p-1 border border-white/5">
            {[
              { id: AccentType.UK, label: '英' },
              { id: AccentType.US, label: '美' },
              { id: AccentType.ALTERNATING, label: '轮' }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => updateSetting('accent', type.id)}
                className={`flex-1 py-2 text-xs rounded-xl transition-all active-scale ${settings.accent === type.id ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-500'}`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Repetitions */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">重复 ({settings.repetitions}x)</label>
          <div className="h-10 bg-white/5 rounded-2xl flex items-center px-3 border border-white/5">
             <input 
                type="range" min="1" max="10" step="1"
                value={settings.repetitions}
                onChange={(e) => updateSetting('repetitions', parseInt(e.target.value))}
                className="w-full accent-purple-500 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Interval */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">间隔 ({settings.interval}s)</label>
          <div className="h-10 bg-white/5 rounded-2xl flex items-center px-3 border border-white/5">
            <input 
                type="range" min="0.1" max="5" step="0.1"
                value={settings.interval}
                onChange={(e) => updateSetting('interval', parseFloat(e.target.value))}
                className="w-full accent-purple-500 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Speed */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">语速</label>
          <select 
            value={settings.speed}
            onChange={(e) => updateSetting('speed', parseFloat(e.target.value))}
            className="h-10 bg-white/5 border border-white/5 rounded-2xl px-4 text-xs outline-none focus:border-purple-500/50 active-scale"
          >
            {speeds.map(s => <option key={s} value={s} className="bg-slate-900">{s}x</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4 pt-4 border-t border-white/10">
        <button
          onClick={onTogglePlay}
          disabled={!hasWords}
          className={`w-full md:w-auto px-10 py-4 rounded-[1.5rem] flex items-center justify-center gap-3 font-bold transition-all active-scale ${
            !hasWords ? 'opacity-20 cursor-not-allowed' :
            isPlaying 
              ? 'bg-red-500/20 border border-red-500/30 text-red-400' 
              : 'bg-white text-black shadow-xl'
          }`}
        >
          <i className={`fas ${isPlaying ? 'fa-square' : 'fa-play'}`}></i>
          {isPlaying ? '停止' : '开始学习'}
        </button>

        <div className="flex-1 w-full flex flex-col gap-1 mt-2 md:mt-0">
          <div className="flex justify-between text-[8px] text-gray-500 font-mono tracking-widest px-1">
            <span>PROGRESS</span>
            <span>{Math.max(0, currentIndex + 1)} / {totalWords}</span>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-purple-600 to-indigo-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(168,85,247,0.3)]"
              style={{ width: `${totalWords > 0 ? ((currentIndex + 1) / totalWords) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
