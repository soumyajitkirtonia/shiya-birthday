import React, { useEffect, useMemo, useRef } from 'react';
import { Heart } from 'lucide-react';

const CHAR_INTERVAL_MS = 30;

/**
 * Isolated, memoized top cream banner typewriter component for Stage 3.
 * Only re-renders when `text` or `instant` changes; drives reveal via a single
 * requestAnimationFrame loop updating local DOM refs so Stage3FlipBook never re-renders mid-type.
 */
const Stage3Banner = React.memo(function Stage3Banner({ text, instant = false }) {
  const glyphs = useMemo(() => Array.from(text || ''), [text]);
  const textRef = useRef(null);
  const caretRef = useRef(null);

  useEffect(() => {
    const textEl = textRef.current;
    const caretEl = caretRef.current;
    if (!textEl) return;

    if (instant || glyphs.length === 0) {
      textEl.textContent = text || '';
      if (caretEl) caretEl.style.display = 'none';
      return;
    }

    textEl.textContent = '';
    if (caretEl) caretEl.style.display = 'inline-block';

    let startTime = 0;
    let lastCount = -1;
    let rafId = 0;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const count = Math.min(glyphs.length, Math.floor(elapsed / CHAR_INTERVAL_MS));

      if (count !== lastCount) {
        lastCount = count;
        textEl.textContent =
          count >= glyphs.length ? glyphs.join('') : glyphs.slice(0, count).join('');
      }

      if (count < glyphs.length) {
        rafId = requestAnimationFrame(tick);
      } else if (caretEl) {
        caretEl.style.display = 'none';
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [glyphs, text, instant]);

  return (
    <div className="relative w-full max-w-md sm:max-w-lg mb-4 sm:mb-7 px-4 py-3 sm:px-7 sm:py-4 rounded-2xl cream-paper text-[#3b2820] border border-[#ead6bb] shadow-lg">
      <div className="absolute top-2 right-2.5 flex items-center gap-0.5 pointer-events-none">
        <Heart size={12} className="fill-pink-500 text-pink-500 rotate-[-8deg]" />
        <Heart size={9} className="fill-pink-400 text-pink-400 rotate-[12deg] -mt-1.5" />
      </div>

      <div className="pr-6 text-center font-kalam font-bold text-[15px] sm:text-lg md:text-xl leading-snug min-h-[2.4em] flex items-center justify-center">
        <span>
          <span ref={textRef}>{instant ? text : ''}</span>
          <span
            ref={caretRef}
            style={{ display: instant ? 'none' : 'inline-block' }}
            className="w-[2px] h-[1em] bg-pink-500 ml-0.5 align-middle animate-pulse"
          />
        </span>
      </div>
    </div>
  );
});

export default Stage3Banner;
