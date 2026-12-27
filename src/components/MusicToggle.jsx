import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audioController } from '../utils/audioPlayer';

export default function MusicToggle({ isPlaying, onToggle }) {
  const handleClick = (e) => {
    e.stopPropagation();
    const nextState = audioController.toggleMusic();
    onToggle(nextState);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
      title={isPlaying ? 'Mute music' : 'Play music'}
      className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-3 sm:right-5 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1a1026]/88 active:scale-95 hover:bg-[#2a183c]/95 border border-pink-400/35 text-xs font-medium text-pink-100 shadow-sm transition-transform duration-200"
    >
      {isPlaying ? (
        <>
          <span className="flex items-end gap-0.5 h-3">
            <span className="w-0.5 h-full bg-pink-400 rounded-full animate-pulse" />
            <span className="w-0.5 h-1.5 bg-pink-300 rounded-full animate-pulse [animation-delay:120ms]" />
            <span className="w-0.5 h-2.5 bg-pink-400 rounded-full animate-pulse [animation-delay:240ms]" />
          </span>
          <Volume2 size={14} className="text-pink-300" />
          <span className="hidden sm:inline text-pink-100/90">Music On</span>
        </>
      ) : (
        <>
          <VolumeX size={14} className="text-pink-200/75" />
          <span className="text-pink-100/85">Sound</span>
        </>
      )}
    </button>
  );
}
