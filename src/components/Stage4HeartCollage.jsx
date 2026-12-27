import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, X, ChevronLeft, ChevronRight, Eye, EyeOff, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { birthdayData } from '../data/birthdayData';
import { audioController } from '../utils/audioPlayer';
import { getDisplayPhotoSrc } from '../utils/imagePreloader';

// Shared master clock: both the Heart Collage assembly and Birthday Letter typewriter
// start at the exact same frame (0ms) and finish together at 2800ms.
const TOTAL_DURATION = 2800;
const TILE_DURATION = 600;
const MAX_TILE_DELAY = TOTAL_DURATION - TILE_DURATION; // 2200ms -> last tile finishes at exact 2800ms
const TILE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

function useViewport() {
  const [size, setSize] = useState({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1024,
    vh: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  useEffect(() => {
    const onResize = () => setSize({ vw: window.innerWidth, vh: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return size;
}

/**
 * 20 overlapping rounded-square slots forming a dense, layered Heart mosaic
 * (no text or numbers on photo cards).
 */
const DENSE_HEART_SLOTS = [
  // Outer heart silhouette (14 cards)
  { nx: 0, ny: -0.30, tilt: -4, z: 16 },
  { nx: 0.175, ny: -0.40, tilt: 6, z: 17 },
  { nx: 0.34, ny: -0.37, tilt: 11, z: 18 },
  { nx: 0.435, ny: -0.19, tilt: 8, z: 19 },
  { nx: 0.425, ny: 0.00, tilt: -5, z: 20 },
  { nx: 0.31, ny: 0.175, tilt: 9, z: 21 },
  { nx: 0.165, ny: 0.32, tilt: -6, z: 22 },
  { nx: 0, ny: 0.435, tilt: 3, z: 23 },
  { nx: -0.165, ny: 0.32, tilt: 6, z: 22 },
  { nx: -0.31, ny: 0.175, tilt: -9, z: 21 },
  { nx: -0.425, ny: 0.00, tilt: 5, z: 20 },
  { nx: -0.435, ny: -0.19, tilt: -8, z: 19 },
  { nx: -0.34, ny: -0.37, tilt: -11, z: 18 },
  { nx: -0.175, ny: -0.40, tilt: -6, z: 17 },

  // Inner dense mosaic fill (6 cards)
  { nx: -0.185, ny: -0.19, tilt: -7, z: 12 },
  { nx: 0.185, ny: -0.19, tilt: 7, z: 13 },
  { nx: 0, ny: -0.08, tilt: -3, z: 14 },
  { nx: -0.20, ny: 0.03, tilt: 8, z: 13 },
  { nx: 0.20, ny: 0.03, tilt: -8, z: 14 },
  { nx: 0, ny: 0.17, tilt: 4, z: 15 },
];

const MemoHeartCollage = React.memo(function MemoHeartCollage({
  activePhotos,
  layout,
  isComplete,
  tileRefs,
  onSelectPhoto,
  onImageError,
}) {
  const halfCard = layout.cardSize / 2;

  return (
    <div
      className="relative flex items-center justify-center transition-[width,height] duration-300 ease-out"
      style={{ width: layout.heartW, height: layout.heartH }}
    >
      {/* Glowing Pink Heart Outline Behind Photo Mosaic synced to TOTAL_DURATION */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          filter: 'drop-shadow(0 0 16px rgba(255, 77, 166, 0.75))',
        }}
      >
        <motion.path
          d="M500 200 C575 75, 765 55, 895 165 C985 245, 975 435, 860 605 C760 745, 625 870, 500 965 C375 870, 240 745, 140 605 C25 435, 15 245, 105 165 C235 55, 425 75, 500 200 Z"
          fill="rgba(255, 77, 166, 0.08)"
          stroke="#ff5ea8"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.88 }}
          transition={{ duration: TOTAL_DURATION / 1000, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      {/* 20 Rounded-Square Photo Cards (GPU translate3d + opacity, NO clip-path or dimming) */}
      {activePhotos.map((photo, index) => {
        const slot = DENSE_HEART_SLOTS[index % DENSE_HEART_SLOTS.length];
        const targetX = Math.round(slot.nx * layout.ringSpan);
        const targetY = Math.round(slot.ny * layout.ringSpan);

        const completedVars = isComplete
          ? {
              '--tx': `${targetX}px`,
              '--ty': `${targetY}px`,
              '--rot': `${slot.tilt}deg`,
            }
          : undefined;

        return (
          <button
            key={photo.id}
            ref={(el) => {
              tileRefs.current[index] = el;
            }}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              audioController.unlockOnFirstTap();
              onSelectPhoto(index);
            }}
            style={{
              left: '50%',
              top: '50%',
              width: layout.cardSize,
              height: layout.cardSize,
              marginLeft: -halfCard,
              marginTop: -halfCard,
              zIndex: slot.z,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              ...completedVars,
            }}
            className={`absolute p-[2px] sm:p-[3px] bg-[#fffdf9] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.6),0_0_12px_rgba(255,77,154,0.45)] border border-pink-200/80 cursor-pointer overflow-hidden ${
              isComplete ? 'heart-tile-ready' : ''
            }`}
            aria-label="Open photo preview"
          >
            <img
              src={getDisplayPhotoSrc(photo.src)}
              alt="Shiya"
              onError={() => onImageError(photo.id)}
              style={{
                objectPosition: photo.thumbPosition || '50% 20%',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="w-full h-full object-cover rounded-[9px]"
              draggable={false}
            />
          </button>
        );
      })}
    </div>
  );
});

const MemoLetterCard = React.memo(function MemoLetterCard({
  letter,
  letterW,
  letterMaxH,
  isComplete,
  salutationRef,
  paraRefs,
  signatureWrapRef,
  signatureRef,
  letterBodyRef,
}) {
  return (
    <motion.div
      key="solid-letter-card"
      initial={{ opacity: 0, y: 18, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.94 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      onClick={(e) => e.stopPropagation()}
      style={{
        width: letterW,
        maxHeight: letterMaxH,
        backgroundColor: '#fffdf8',
      }}
      className="rounded-2xl border-2 border-[#ebd5b8] shadow-[0_16px_42px_rgba(0,0,0,0.65),0_0_28px_rgba(255,77,154,0.3)] flex flex-col overflow-hidden text-[#2b1d24]"
    >
      {/* Solid Cream Letter Header */}
      <div
        className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-[#ead6bb] flex items-center justify-between shrink-0"
        style={{ backgroundColor: '#fdf7eb' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Heart size={15} className="fill-rose-500 text-rose-500 shrink-0" />
          <span
            ref={salutationRef}
            className="font-kalam font-bold text-base sm:text-xl text-[#a62e53] truncate min-h-[1.3em]"
          >
            {isComplete ? letter.salutation : ''}
          </span>
        </div>
        <span className="text-[11px] sm:text-xs font-kalam font-bold text-[#7c584c] shrink-0">
          For Shiya ji
        </span>
      </div>

      {/* High-Contrast Scrollable Body with clear vertical paragraph spacing */}
      <div
        ref={letterBodyRef}
        className="flex-1 overflow-y-auto letter-scroll px-4 py-3.5 sm:px-6 sm:py-5 space-y-4 text-left"
      >
        {letter.paragraphs.map((para, idx) => (
          <p
            key={idx}
            ref={(el) => {
              paraRefs.current[idx] = el;
            }}
            style={isComplete ? undefined : { display: 'none' }}
            className="font-kalam text-[14px] sm:text-[16px] leading-[1.65] text-[#2b1d24]"
          >
            {isComplete ? para : ''}
          </p>
        ))}

        <div
          ref={signatureWrapRef}
          style={isComplete ? undefined : { display: 'none' }}
          className="pt-3 border-t border-[#ebd9c1] text-right"
        >
          <span
            ref={signatureRef}
            className="font-script text-2xl sm:text-3xl font-bold text-[#b82d58]"
          >
            {isComplete ? letter.signature : ''}
          </span>
        </div>
      </div>
    </motion.div>
  );
});

export default function Stage4HeartCollage({ onReplay, onAnimatingChange }) {
  const { vw, vh } = useViewport();
  const [brokenIds, setBrokenIds] = useState({});
  const [showLetter, setShowLetter] = useState(true);
  const [previewIdx, setPreviewIdx] = useState(null);
  const [isComplete, setIsComplete] = useState(false);

  const tileRefs = useRef([]);
  const salutationRef = useRef(null);
  const paraRefs = useRef([]);
  const signatureWrapRef = useRef(null);
  const signatureRef = useRef(null);
  const letterBodyRef = useRef(null);
  const rafRef = useRef(null);
  const scrollTopTimerRef = useRef(null);
  const startRef = useRef(0);
  const lastScrollUpdateRef = useRef(0);
  const isCompleteRef = useRef(false);

  const letter = birthdayData.letter;

  const activePhotos = useMemo(() => {
    return birthdayData.photos.filter((p) => !brokenIds[p.id]);
  }, [brokenIds]);

  // Pre-split letter segments into Unicode-safe codepoint arrays once
  const letterSegments = useMemo(() => {
    const segs = [
      { kind: 'salutation', chars: Array.from(letter.salutation) },
      ...letter.paragraphs.map((p, idx) => ({
        kind: 'para',
        idx,
        chars: Array.from(p),
      })),
      { kind: 'signature', chars: Array.from(letter.signature) },
    ];
    let total = 0;
    for (const s of segs) {
      s.start = total;
      total += s.chars.length;
      s.end = total;
    }
    return { segs, total };
  }, [letter]);

  // Wide side-by-side layout on laptop/desktop & landscape phones; stacked cleanly on portrait mobile
  const isWide = vw >= 860 || (vw > vh && vw >= 580);

  const layout = useMemo(() => {
    if (isWide) {
      const heartW = Math.round(Math.min(vw * 0.43, vh * 0.78, 520));
      const cardSize = Math.round(heartW * 0.205);
      const ringSpan = Math.round(heartW - cardSize * 1.12);
      const heartH = Math.round(heartW * 0.96);

      const letterW = Math.round(Math.min(vw * 0.42, 460));
      const letterMaxH = Math.round(Math.min(vh * 0.76, 580));

      return {
        heartW,
        heartH,
        ringSpan,
        cardSize,
        letterW,
        letterMaxH,
      };
    }

    // Mobile portrait (360px–430px):
    // When letter is visible, keep Heart mosaic clearly proportioned above the solid cream letter card.
    // When letter is hidden, expand Heart mosaic smoothly across ~92% of screen width.
    const maxW = Math.round(vw * 0.92);
    const heartW = showLetter
      ? Math.round(Math.min(vw * 0.74, vh * 0.37, 300))
      : Math.round(Math.min(maxW, vh * 0.68, 410));

    const cardSize = Math.round(heartW * 0.205);
    const ringSpan = Math.round(heartW - cardSize * 1.12);
    const heartH = Math.round(heartW * 0.96);

    const letterW = Math.round(Math.min(vw * 0.9, 390));
    const letterMaxH = Math.round(Math.min(vh * 0.35, 270));

    return {
      heartW,
      heartH,
      ringSpan,
      cardSize,
      letterW,
      letterMaxH,
    };
  }, [vw, vh, isWide, showLetter]);

  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  // Burst pink/gold confetti on arrival
  useEffect(() => {
    audioController.playSparkle();
    const timer = setTimeout(() => {
      confetti({
        particleCount: 85,
        spread: 80,
        origin: { y: 0.52 },
        disableForReducedMotion: true,
        colors: ['#ff4d94', '#ff85b3', '#fbcfe8', '#fde047', '#ffffff'],
      });
    }, 260);
    return () => clearTimeout(timer);
  }, []);

  const finishImmediately = useCallback(() => {
    if (isCompleteRef.current) return;
    isCompleteRef.current = true;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const currentLayout = layoutRef.current;
    activePhotos.forEach((_, idx) => {
      const el = tileRefs.current[idx];
      if (!el) return;
      const slot = DENSE_HEART_SLOTS[idx % DENSE_HEART_SLOTS.length];
      const tx = Math.round(slot.nx * currentLayout.ringSpan);
      const ty = Math.round(slot.ny * currentLayout.ringSpan);
      el.style.willChange = 'auto';
      el.style.transition = '';
      el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1) rotate(${slot.tilt}deg)`;
      el.style.opacity = '1';
      el.style.setProperty('--tx', `${tx}px`);
      el.style.setProperty('--ty', `${ty}px`);
      el.style.setProperty('--rot', `${slot.tilt}deg`);
    });

    if (salutationRef.current) {
      salutationRef.current.textContent = letter.salutation;
    }
    letter.paragraphs.forEach((p, idx) => {
      const pEl = paraRefs.current[idx];
      if (pEl) {
        pEl.style.display = 'block';
        pEl.textContent = p;
      }
    });
    if (signatureWrapRef.current) signatureWrapRef.current.style.display = 'block';
    if (signatureRef.current) signatureRef.current.textContent = letter.signature;

    setIsComplete(true);
    onAnimatingChange?.(false);

    // Pause ~300ms then smoothly scroll the letter container back up to the top
    if (scrollTopTimerRef.current) clearTimeout(scrollTopTimerRef.current);
    scrollTopTimerRef.current = setTimeout(() => {
      if (letterBodyRef.current) {
        letterBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 300);
  }, [activePhotos, letter, onAnimatingChange]);

  // SINGLE MASTER CLOCK (0ms -> TOTAL_DURATION = 2800ms):
  // Fires heart photo CSS GPU transitions AND letter requestAnimationFrame typewriter on the exact same start frame
  // so the final photo tile and "— Somo" complete together at the exact 2800ms mark.
  useEffect(() => {
    isCompleteRef.current = false;
    onAnimatingChange?.(true);

    const total = activePhotos.length;
    const currentLayout = layoutRef.current;

    if (salutationRef.current) salutationRef.current.textContent = '';
    letter.paragraphs.forEach((_, idx) => {
      const pEl = paraRefs.current[idx];
      if (pEl) {
        pEl.style.display = 'none';
        pEl.textContent = '';
      }
    });
    if (signatureWrapRef.current) signatureWrapRef.current.style.display = 'none';
    if (signatureRef.current) signatureRef.current.textContent = '';

    // Initialize all tiles collapsed at center before starting the shared 2800ms clock
    for (let idx = 0; idx < total; idx++) {
      const el = tileRefs.current[idx];
      if (!el) continue;
      el.style.transition = 'none';
      el.style.willChange = 'transform, opacity';
      el.style.transform = 'translate3d(0px, 0px, 0) scale(0.15) rotate(0deg)';
      el.style.opacity = '0';
    }

    let lastVisibleChars = -1;
    let doubleRaf1 = 0;
    let doubleRaf2 = 0;

    const tick = (now) => {
      if (isCompleteRef.current) return;

      const progress = Math.min((now - startRef.current) / TOTAL_DURATION, 1);
      const visibleChars = Math.floor(progress * letterSegments.total);

      if (visibleChars !== lastVisibleChars) {
        lastVisibleChars = visibleChars;

        for (const seg of letterSegments.segs) {
          if (visibleChars <= seg.start) break;
          const localCount = Math.min(seg.chars.length, visibleChars - seg.start);
          const sliceText =
            localCount === seg.chars.length
              ? seg.chars.join('')
              : seg.chars.slice(0, localCount).join('');

          if (seg.kind === 'salutation' && salutationRef.current) {
            salutationRef.current.textContent = sliceText;
          } else if (seg.kind === 'para') {
            const pEl = paraRefs.current[seg.idx];
            if (pEl) {
              if (pEl.style.display === 'none') pEl.style.display = 'block';
              pEl.textContent = sliceText;
            }
          } else if (seg.kind === 'signature') {
            if (signatureWrapRef.current && signatureWrapRef.current.style.display === 'none') {
              signatureWrapRef.current.style.display = 'block';
            }
            if (signatureRef.current) {
              signatureRef.current.textContent = sliceText;
            }
          }
        }

        if (progress < 1 && letterBodyRef.current && now - lastScrollUpdateRef.current > 110) {
          lastScrollUpdateRef.current = now;
          letterBodyRef.current.scrollTop = letterBodyRef.current.scrollHeight;
        }
      }

      if (progress >= 1) {
        if (letterBodyRef.current) {
          letterBodyRef.current.scrollTop = letterBodyRef.current.scrollHeight;
        }
        finishImmediately();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    // Double-rAF commits initial (0,0) center frame, then starts both animations on the exact same `now` timestamp
    doubleRaf1 = requestAnimationFrame(() => {
      doubleRaf2 = requestAnimationFrame((now) => {
        if (isCompleteRef.current) return;
        startRef.current = now;

        const tileDuration = total === 1 ? TOTAL_DURATION : TILE_DURATION;
        for (let idx = 0; idx < total; idx++) {
          const el = tileRefs.current[idx];
          if (!el) continue;
          const slot = DENSE_HEART_SLOTS[idx % DENSE_HEART_SLOTS.length];
          const tx = Math.round(slot.nx * currentLayout.ringSpan);
          const ty = Math.round(slot.ny * currentLayout.ringSpan);
          const tileDelay = total > 1 ? Math.round((idx / (total - 1)) * MAX_TILE_DELAY) : 0;

          el.style.transition = `transform ${tileDuration}ms ${TILE_EASING} ${tileDelay}ms, opacity ${tileDuration}ms ease-out ${tileDelay}ms`;
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1) rotate(${slot.tilt}deg)`;
          el.style.opacity = '1';
        }

        rafRef.current = requestAnimationFrame(tick);
      });
    });

    return () => {
      cancelAnimationFrame(doubleRaf1);
      cancelAnimationFrame(doubleRaf2);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (scrollTopTimerRef.current) clearTimeout(scrollTopTimerRef.current);
      onAnimatingChange?.(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hand off transform ownership cleanly to CSS .heart-tile-ready after React applies the class
  useEffect(() => {
    if (!isComplete) return;
    activePhotos.forEach((_, idx) => {
      const el = tileRefs.current[idx];
      if (el) el.style.transform = '';
    });
  }, [isComplete, activePhotos]);

  // Keyboard navigation for lightbox preview
  useEffect(() => {
    if (previewIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewIdx(null);
      if (e.key === 'ArrowRight') setPreviewIdx((p) => (p + 1) % activePhotos.length);
      if (e.key === 'ArrowLeft') setPreviewIdx((p) => (p - 1 + activePhotos.length) % activePhotos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewIdx, activePhotos.length]);

  const handleImageError = useCallback((id) => {
    setBrokenIds((prev) => ({ ...prev, [id]: true }));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onClick={() => audioController.unlockOnFirstTap()}
      className="relative z-20 w-full h-[100dvh] flex flex-col items-center justify-center px-3 sm:px-8 pt-[max(2.75rem,env(safe-area-inset-top))] pb-[max(2.75rem,env(safe-area-inset-bottom))] overflow-hidden select-none"
    >
      {/* Main Responsive Stage: Side-by-Side on Laptop/Desktop, Stacked Cleanly on Mobile Portrait */}
      <div
        className={`w-full max-w-6xl mx-auto flex items-center justify-center ${
          isWide ? 'flex-row gap-8 lg:gap-14' : 'flex-col gap-3'
        }`}
      >
        {/* LEFT / TOP: Dense Overlapping Photo Heart Collage synced to 2800ms */}
        <div className="flex flex-col items-center shrink-0">
          <MemoHeartCollage
            activePhotos={activePhotos}
            layout={layout}
            isComplete={isComplete}
            tileRefs={tileRefs}
            onSelectPhoto={setPreviewIdx}
            onImageError={handleImageError}
          />

          {/* Subtle tap hint below heart on wide screens */}
          {isWide && (
            <p className="mt-3 text-xs text-pink-200/75 font-sans tracking-wide">
              Tap any photo to open full-screen ✨
            </p>
          )}
        </div>

        {/* RIGHT / BOTTOM: Solid, Opaque Warm Cream Birthday Letter Card */}
        <AnimatePresence>
          {(isWide || showLetter) && (
            <MemoLetterCard
              letter={letter}
              letterW={layout.letterW}
              letterMaxH={layout.letterMaxH}
              isComplete={isComplete}
              salutationRef={salutationRef}
              paraRefs={paraRefs}
              signatureWrapRef={signatureWrapRef}
              signatureRef={signatureRef}
              letterBodyRef={letterBodyRef}
            />
          )}
        </AnimatePresence>

        {/* Mobile Portrait: Compact Hide Letter / Show Letter Toggle + Photo Hint */}
        {!isWide && (
          <div className="flex flex-col items-center gap-1.5 z-30 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!isComplete) finishImmediately();
                setShowLetter((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1a1026]/88 active:scale-95 hover:bg-pink-500/25 border border-pink-300/45 text-xs font-medium text-pink-100 shadow-sm transition-transform duration-150"
            >
              {showLetter ? (
                <>
                  <EyeOff size={13} className="text-pink-300" />
                  <span>Hide Letter</span>
                </>
              ) : (
                <>
                  <Eye size={13} className="text-pink-300" />
                  <span>Show Letter</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-pink-200/75 font-sans tracking-wide">
              Tap any photo to open full-screen ✨
            </span>
          </div>
        )}
      </div>

      {/* Bottom-Right Controls: Skip (during 2.8s reveal) + Replay */}
      <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 sm:right-5 z-40 flex items-center gap-2">
        {!isComplete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              audioController.unlockOnFirstTap();
              finishImmediately();
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#1a1026]/88 active:scale-95 hover:bg-pink-500/25 border border-pink-400/35 text-xs font-medium text-pink-100 shadow-sm transition-transform duration-150"
          >
            Skip →
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReplay();
          }}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1a1026]/88 active:scale-95 hover:bg-pink-500/25 border border-pink-400/35 text-xs font-medium text-pink-100 shadow-sm transition-transform duration-150"
        >
          <RotateCcw size={13} className="text-pink-300" />
          <span>Replay</span>
        </button>
      </div>

      {/* Full-Screen Photo Lightbox Modal */}
      <AnimatePresence>
        {previewIdx !== null && activePhotos[previewIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95"
          >
            <button
              type="button"
              onClick={() => setPreviewIdx(null)}
              className="fixed top-[max(0.85rem,env(safe-area-inset-top))] right-3 sm:right-5 p-2.5 rounded-full bg-white/15 active:scale-95 hover:bg-white/25 text-white transition-colors z-10"
              aria-label="Close photo preview"
            >
              <X size={22} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewIdx((prev) => (prev - 1 + activePhotos.length) % activePhotos.length);
              }}
              className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-white/15 active:scale-95 hover:bg-pink-500/35 text-white transition-all z-10"
              aria-label="Previous photo"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewIdx((prev) => (prev + 1) % activePhotos.length);
              }}
              className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-white/15 active:scale-95 hover:bg-pink-500/35 text-white transition-all z-10"
              aria-label="Next photo"
            >
              <ChevronRight size={24} />
            </button>

            <motion.div
              key={activePhotos[previewIdx].id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg max-h-[82dvh] p-2 sm:p-3 bg-[#fffdf9] rounded-xl shadow-2xl border border-pink-200/80 flex items-center justify-center"
            >
              <img
                src={getDisplayPhotoSrc(activePhotos[previewIdx].src)}
                alt="Shiya"
                className="max-h-[77dvh] w-auto max-w-full object-contain rounded-lg"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
