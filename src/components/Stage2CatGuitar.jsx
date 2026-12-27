import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { audioController } from '../utils/audioPlayer';

const HAPPY_LETTERS = [
  { char: 'H', color: '#fde047', glow: 'rgba(253, 224, 71, 0.85)', tilt: -6 },
  { char: 'A', color: '#ff85b3', glow: 'rgba(255, 133, 179, 0.85)', tilt: -3 },
  { char: 'P', color: '#67e8f9', glow: 'rgba(103, 232, 249, 0.85)', tilt: 0 },
  { char: 'P', color: '#d8b4fe', glow: 'rgba(216, 180, 254, 0.85)', tilt: 3 },
  { char: 'Y', color: '#fde047', glow: 'rgba(253, 224, 71, 0.85)', tilt: 6 },
];

const BIRTHDAY_LETTERS = [
  { char: 'B', color: '#fde047', glow: 'rgba(253, 224, 71, 0.85)', tilt: -5 },
  { char: 'I', color: '#86efac', glow: 'rgba(134, 239, 172, 0.85)', tilt: -3 },
  { char: 'R', color: '#ff85b3', glow: 'rgba(255, 133, 179, 0.85)', tilt: -1 },
  { char: 'T', color: '#67e8f9', glow: 'rgba(103, 232, 249, 0.85)', tilt: 0 },
  { char: 'H', color: '#fde047', glow: 'rgba(253, 224, 71, 0.85)', tilt: 1 },
  { char: 'D', color: '#d8b4fe', glow: 'rgba(216, 180, 254, 0.85)', tilt: 3 },
  { char: 'A', color: '#fda4af', glow: 'rgba(253, 164, 175, 0.85)', tilt: 4 },
  { char: 'Y', color: '#fde047', glow: 'rgba(253, 224, 71, 0.85)', tilt: 5 },
];

function CandleLetter({ item, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.7 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.12 + index * 0.045, type: 'spring', stiffness: 260, damping: 16 }}
      style={{ transform: `rotate(${item.tilt}deg)` }}
      className="flex flex-col items-center select-none"
    >
      <div className="relative flex flex-col items-center mb-0.5">
        <div
          className="w-2 h-3 sm:w-2.5 sm:h-4 rounded-full animate-candle-flame"
          style={{
            background: 'linear-gradient(to top, #f97316, #fde047, #ffffff)',
            boxShadow: '0 0 8px #fde047, 0 0 16px #f59e0b',
          }}
        />
        <div className="w-[1.5px] h-1 bg-amber-200/80" />
      </div>

      <span
        className="font-kalam font-bold text-2xl sm:text-4xl md:text-5xl leading-none tracking-wide"
        style={{
          color: item.color,
          textShadow: `0 0 10px ${item.glow}, 0 0 22px ${item.glow}`,
        }}
      >
        {item.char}
      </span>
    </motion.div>
  );
}

export default function Stage2CatGuitar({ onComplete }) {
  const doneRef = useRef(false);

  // Hold cleanly for ~3.5 seconds before transitioning to Stage 3 (Flip-Book)
  useEffect(() => {
    audioController.playSparkle();
    const timer = setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete();
      }
    }, 3500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleAdvance = (e) => {
    e.stopPropagation();
    audioController.unlockOnFirstTap();
    if (!doneRef.current) {
      doneRef.current = true;
      onComplete();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.55, ease: 'easeInOut' } }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      onClick={() => audioController.unlockOnFirstTap()}
      className="relative z-20 w-full h-[100dvh] flex flex-col items-center justify-center px-4 py-6 overflow-hidden select-none"
    >
      <div
        className="absolute w-72 h-72 sm:w-96 sm:h-96 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(253, 224, 71, 0.14) 0%, transparent 68%)',
        }}
      />
      <div
        className="absolute w-64 h-64 sm:w-80 sm:h-80 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.18) 0%, transparent 68%)',
        }}
      />

      {/* Top Glowing HAPPY BIRTHDAY Candles/Letters (responsive on mobile & laptop) */}
      <div className="relative z-10 flex flex-col items-center gap-1.5 sm:gap-2 mb-3 sm:mb-6">
        <div className="flex items-end justify-center gap-2.5 sm:gap-4">
          {HAPPY_LETTERS.map((item, idx) => (
            <CandleLetter key={`h-${idx}`} item={item} index={idx} />
          ))}
        </div>
        <div className="flex items-end justify-center gap-1.5 sm:gap-3">
          {BIRTHDAY_LETTERS.map((item, idx) => (
            <CandleLetter key={`b-${idx}`} item={item} index={idx + 5} />
          ))}
        </div>
      </div>

      {/* Cute Animated White Cat Holding a Guitar */}
      <div className="relative flex flex-col items-center justify-center">
        <motion.span
          animate={{ y: [0, -26, -44], x: [0, -14, -22], opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.15 }}
          className="absolute -left-2 sm:-left-6 top-8 text-xl sm:text-2xl text-yellow-300"
        >
          ♪
        </motion.span>
        <motion.span
          animate={{ y: [0, -30, -50], x: [0, 16, 24], opacity: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay: 0.8 }}
          className="absolute -right-2 sm:-right-6 top-6 text-xl sm:text-2xl text-pink-300"
        >
          ♫
        </motion.span>
        <motion.span
          animate={{ y: [0, -24, -40], x: [0, 10, 18], opacity: [0, 1, 0] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut', delay: 1.3 }}
          className="absolute right-4 sm:right-2 -top-2 text-lg sm:text-xl text-cyan-300"
        >
          ♬
        </motion.span>

        <motion.div
          animate={{
            y: [0, -5, 0, -3, 0],
            rotate: [-1.5, 1.5, -1.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 max-h-[42dvh] flex items-center justify-center"
        >
          <svg viewBox="0 0 260 250" className="w-full h-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)]">
            <defs>
              <radialGradient id="catFur" cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="85%" stopColor="#f5eef8" />
                <stop offset="100%" stopColor="#e9dff0" />
              </radialGradient>
              <linearGradient id="guitarBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf77" />
                <stop offset="55%" stopColor="#e69148" />
                <stop offset="100%" stopColor="#b86327" />
              </linearGradient>
              <linearGradient id="guitarNeck" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c3e1d" />
                <stop offset="100%" stopColor="#582910" />
              </linearGradient>
            </defs>

            <motion.path
              d="M72 198 C38 196, 26 162, 46 146 C55 138, 66 146, 62 158 C58 168, 62 178, 76 182"
              fill="none"
              stroke="url(#catFur)"
              strokeWidth="15"
              strokeLinecap="round"
              animate={{ rotate: [-5, 7, -5] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '74px 190px' }}
            />

            <path d="M74 82 L64 36 L104 60 Z" fill="url(#catFur)" />
            <path d="M77 73 L70 46 L96 61 Z" fill="#fda4af" />
            <path d="M186 82 L196 36 L156 60 Z" fill="url(#catFur)" />
            <path d="M183 73 L190 46 L164 61 Z" fill="#fda4af" />

            <ellipse cx="130" cy="175" rx="54" ry="50" fill="url(#catFur)" />
            <ellipse cx="130" cy="96" rx="58" ry="48" fill="url(#catFur)" />

            <circle cx="130" cy="141" r="6" fill="#ff4d94" />
            <path d="M114 134 L130 141 L114 148 Z" fill="#ff75b5" />
            <path d="M146 134 L130 141 L146 148 Z" fill="#ff75b5" />

            <ellipse cx="92" cy="107" rx="10" ry="6" fill="#fda4af" opacity="0.65" />
            <ellipse cx="168" cy="107" rx="10" ry="6" fill="#fda4af" opacity="0.65" />

            <motion.g
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
              style={{ transformOrigin: '130px 92px' }}
            >
              <circle cx="105" cy="92" r="7.5" fill="#2a1c2e" />
              <circle cx="102.5" cy="89.5" r="2.5" fill="#ffffff" />
              <circle cx="107.5" cy="94.5" r="1.2" fill="#ffffff" />

              <circle cx="155" cy="92" r="7.5" fill="#2a1c2e" />
              <circle cx="152.5" cy="89.5" r="2.5" fill="#ffffff" />
              <circle cx="157.5" cy="94.5" r="1.2" fill="#ffffff" />
            </motion.g>

            <path d="M126 101 Q130 98 134 101 Q130 107 126 101 Z" fill="#fb7185" />
            <path
              d="M121 107 Q125.5 112 130 106 Q134.5 112 139 107"
              fill="none"
              stroke="#4a3048"
              strokeWidth="2.3"
              strokeLinecap="round"
            />

            <g stroke="#d4c4dc" strokeWidth="1.8" strokeLinecap="round">
              <line x1="65" y1="95" x2="84" y2="98" />
              <line x1="63" y1="104" x2="83" y2="104" />
              <line x1="195" y1="95" x2="176" y2="98" />
              <line x1="197" y1="104" x2="177" y2="104" />
            </g>

            <g transform="translate(130, 175) rotate(-24)">
              <rect x="28" y="-9" width="76" height="14" rx="4" fill="url(#guitarNeck)" />
              <rect x="98" y="-12" width="18" height="20" rx="4" fill="#46200b" />
              <circle cx="104" cy="-14" r="2.5" fill="#fde047" />
              <circle cx="111" cy="-14" r="2.5" fill="#fde047" />
              <circle cx="104" cy="10" r="2.5" fill="#fde047" />
              <circle cx="111" cy="10" r="2.5" fill="#fde047" />

              <circle cx="-22" cy="-2" r="30" fill="url(#guitarBody)" stroke="#9c4f1c" strokeWidth="2" />
              <circle cx="10" cy="-2" r="23" fill="url(#guitarBody)" stroke="#9c4f1c" strokeWidth="2" />
              <ellipse cx="-6" cy="-2" rx="22" ry="20" fill="url(#guitarBody)" />

              <circle cx="2" cy="-2" r="13.5" fill="none" stroke="#ff85b3" strokeWidth="2.5" />
              <circle cx="2" cy="-2" r="10.5" fill="#3a190a" />
              <rect x="-34" y="-10" width="6" height="16" rx="2" fill="#46200b" />

              <g stroke="#fffbeb" strokeWidth="0.8" opacity="0.85">
                <line x1="-30" y1="-6" x2="98" y2="-6" />
                <line x1="-30" y1="-2" x2="98" y2="-2" />
                <line x1="-30" y1="2" x2="98" y2="2" />
              </g>

              <path
                d="M-24 11 C-27 8, -31 11, -28 15 L-24 19 L-20 15 C-17 11, -21 8, -24 11 Z"
                fill="#ff4d94"
              />
            </g>

            <ellipse cx="164" cy="156" rx="11" ry="9" fill="#ffffff" stroke="#e9dff0" strokeWidth="1.5" />
            <motion.ellipse
              cx="118"
              cy="178"
              rx="12"
              ry="10"
              fill="#ffffff"
              stroke="#e9dff0"
              strokeWidth="1.5"
              animate={{ y: [0, 4, -2, 3, 0], x: [0, 2, -1, 2, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            />

            <ellipse cx="100" cy="222" rx="15" ry="9" fill="#ffffff" />
            <ellipse cx="160" cy="222" rx="15" ry="9" fill="#ffffff" />
          </svg>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="font-handwriting text-xl sm:text-2xl text-pink-200/90 mt-2 tracking-wide text-center"
        >
          Just for you, Shiya... 🎸✨
        </motion.p>
      </div>

      {/* Subtle Skip button during intro animation */}
      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        onClick={handleAdvance}
        className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] right-3 sm:right-5 px-3.5 py-1.5 rounded-full bg-white/10 active:scale-95 hover:bg-pink-500/25 border border-pink-400/30 text-xs font-medium text-pink-100/85 transition-all"
      >
        Skip →
      </motion.button>
    </motion.div>
  );
}
