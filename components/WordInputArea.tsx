
import React, { useState } from 'react';

interface WordInputAreaProps {
  onSubmit: (words: string) => void;
  isLoading: boolean;
  currentWordsCount: number;
}

const WordInputArea: React.FC<WordInputAreaProps> = ({ onSubmit, isLoading, currentWordsCount }) => {
  const [text, setText] = useState("");

  const handleSubmit = () => {
    if (!text.trim()) return;
    onSubmit(text);
    setText("");
  };

  return (
    <div className="glass rounded-[2rem] p-5 flex flex-col gap-4">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-sm font-bold flex items-center gap-2 text-purple-300">
          <i className="fas fa-keyboard opacity-70"></i> 导入词典
        </h3>
        <span className="text-[9px] text-gray-500 font-mono">
          POOL: {currentWordsCount}
        </span>
      </div>
      
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="输入英文单词..."
        className="w-full h-24 bg-black/40 border border-white/10 rounded-2xl p-4 text-sm outline-none focus:border-purple-500/40 transition-all resize-none font-sans"
      />
      
      <button
        onClick={handleSubmit}
        disabled={isLoading || !text.trim()}
        className={`w-full py-4 rounded-2xl font-bold transition-all active-scale flex items-center justify-center gap-2 border ${
          isLoading || !text.trim()
            ? 'bg-white/5 border-transparent text-gray-600 cursor-not-allowed'
            : 'bg-purple-600/10 border-purple-500/30 text-white'
        }`}
      >
        {isLoading ? (
          <i className="fas fa-spinner animate-spin"></i>
        ) : (
          <i className="fas fa-plus-circle text-purple-400"></i>
        )}
        <span>{isLoading ? '解析中...' : '载入单词'}</span>
      </button>
      
      <p className="text-[9px] text-gray-600 text-center">
        POWERED BY GEMINI PRO · MULTI-LANG SUPPORT
      </p>
    </div>
  );
};

export default WordInputArea;
