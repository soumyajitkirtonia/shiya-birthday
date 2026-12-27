import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { birthdayData } from '../data/birthdayData';
import { audioController } from '../utils/audioPlayer';
import { getDisplayPhotoSrc } from '../utils/imagePreloader';
import Stage3Banner from './Stage3Banner';

const SLIDE_MS = 420;       // Step 1 open glide (~400-450ms)
const CLOSE_SLIDE_MS = 460; // Step 2 close glide (~450-500ms)
const COVER_SWING_MS = 700; // Step 2 open / Step 1 close cover swing (~650-750ms)
const PAGE_FLIP_MS = 560;   // Inner page turns (~550-600ms)
const CLOSE_PAUSE_MS = 450; // Brief pause at center after closing (~450ms)
const FADE_OUT_MS = 380;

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
 * Clean Full-Bleed Photo Page (renders <img> ONLY for nearby spreads while keeping all 3D frame containers mounted).
 */
const PhotoPage = React.memo(function PhotoPage({ photo, side, showImage, isAnimating, onImageMissing }) {
  const isLeft = side === 'left';

  return (
    <div
      className="w-full h-full cream-paper relative flex items-center justify-center p-2 sm:p-3.5 select-none overflow-hidden"
      style={{
        borderRadius: isLeft ? '10px 2px 2px 10px' : '2px 10px 10px 2px',
        boxShadow: isAnimating
          ? 'none'
          : isLeft
          ? 'inset -10px 0 16px -8px rgba(70, 40, 25, 0.18)'
          : 'inset 10px 0 16px -8px rgba(70, 40, 25, 0.18)',
      }}
    >
      <div
        className="w-full h-full border border-[#e7d6be]/85 rounded-[4px] p-1 sm:p-2 overflow-hidden"
        style={{ backgroundColor: '#FDF8EE' }}
      >
        {showImage && photo && (
          <img
            src={getDisplayPhotoSrc(photo.src)}
            alt="Shiya ji"
            loading="eager"
            decoding="sync"
            onError={() => onImageMissing?.(photo.id)}
            className={`w-full h-full object-cover rounded-[2px] ${
              photo.pageCropClass || 'object-top'
            }`}
            draggable={false}
          />
        )}
      </div>
    </div>
  );
});

/**
 * Cream Front Book Cover Face (hides tap prompt when book is closing).
 */
const FrontCoverFace = React.memo(function FrontCoverFace({ book, isClosing }) {
  return (
    <div className="w-full h-full cream-paper rounded-r-[10px] rounded-l-[3px] border border-[#dfc8aa] p-3 sm:p-5 flex flex-col items-center justify-between relative overflow-hidden">
      <div className="absolute top-0 bottom-0 left-0 w-2.5 sm:w-3.5 bg-gradient-to-r from-[#d2b494] via-[#e7d2ba] to-transparent opacity-85" />

      <div className="w-full h-full border-2 border-[#e3ceb1] rounded-md p-2 sm:p-4 flex flex-col items-center justify-between bg-[#fffdf7]/65">
        <div className="text-center mt-1">
          <span className="block font-kalam text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#a67c68]">
            {book.coverSubtitle}
          </span>
          <h2 className="font-handwriting text-2xl sm:text-4xl font-bold text-[#4a2f28] mt-0.5">
            {book.coverTitle}
          </h2>
        </div>

        <div className="w-24 h-24 sm:w-36 sm:h-36 flex items-center justify-center my-auto">
          <svg viewBox="0 0 200 190" className="w-full h-full">
            <circle cx="100" cy="82" r="46" fill="#ffe4e8" opacity="0.7" />
            <path
              d="M100 124 C66 98, 48 76, 48 56 C48 39, 62 28, 77 28 C87 28, 95 34, 100 42 C105 34, 113 28, 123 28 C138 28, 152 39, 152 56 C152 76, 134 98, 100 124 Z"
              fill="#e11d48"
              stroke="#be123c"
              strokeWidth="2.5"
            />
            <path
              d="M64 52 C64 43, 72 37, 80 39"
              fill="none"
              stroke="#fda4af"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <g fill="#f9d8c4" stroke="#8d5d4a" strokeWidth="2.3" strokeLinejoin="round">
              <path d="M22 152 L54 128 C64 120, 74 120, 86 126 C92 129, 98 134, 96 141 C94 147, 86 147, 79 144 C73 142, 68 145, 64 150 L38 172 Z" />
              <path d="M52 126 C46 112, 46 98, 53 93 C59 89, 64 96, 65 108" fill="#f9d8c4" />
              <path d="M62 122 C58 106, 60 92, 67 90 C73 88, 76 96, 76 110" fill="#f9d8c4" />
            </g>
            <g fill="#f9d8c4" stroke="#8d5d4a" strokeWidth="2.3" strokeLinejoin="round">
              <path d="M178 152 L146 128 C136 120, 126 120, 114 126 C108 129, 102 134, 104 141 C106 147, 114 147, 121 144 C127 142, 132 145, 136 150 L162 172 Z" />
              <path d="M148 126 C154 112, 154 98, 147 93 C141 89, 136 96, 135 108" fill="#f9d8c4" />
              <path d="M138 122 C142 106, 140 92, 133 90 C127 88, 124 96, 124 110" fill="#f9d8c4" />
            </g>
            <circle cx="44" cy="40" r="2.5" fill="#f472b6" />
            <circle cx="158" cy="42" r="2.5" fill="#f472b6" />
            <circle cx="100" cy="18" r="2" fill="#fb7185" />
          </svg>
        </div>

        {!isClosing ? (
          <div className="mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5e7d6] border border-[#dfcab0] text-[11px] sm:text-xs font-kalam text-[#7e5446]">
            <span>{book.tapHint}</span>
            <Heart size={11} className="fill-rose-500 text-rose-500" />
          </div>
        ) : (
          <div className="mb-1 h-[26px]" />
        )}
      </div>
    </div>
  );
});

/**
 * Static Closing Back Cover Face with locked single-line text so it never jumps mid-slide.
 */
const ClosingCoverFace = React.memo(function ClosingCoverFace({ book }) {
  return (
    <div className="w-full h-full cream-paper rounded-l-[10px] rounded-r-[3px] border border-[#dfc8aa] p-3 sm:p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
      <div className="absolute top-0 bottom-0 right-0 w-2.5 sm:w-3.5 bg-gradient-to-l from-[#d2b494] via-[#e7d2ba] to-transparent opacity-85" />
      <div className="w-full h-full border-2 border-[#e3ceb1] rounded-md flex flex-col items-center justify-center px-2 py-4 bg-[#fffdf7]/65">
        <Heart size={28} className="fill-rose-500 text-rose-500 mb-3 shrink-0" />
        <p className="font-handwriting text-[19px] sm:text-3xl font-bold text-[#4a2f28] whitespace-nowrap leading-none">
          {book.backCoverText}
        </p>
      </div>
    </div>
  );
});

export default function Stage3FlipBook({ onComplete, onAnimatingChange }) {
  const { vw, vh } = useViewport();
  const bookRef = useRef(null);
  const touchStartRef = useRef(null);
  const didSwipeRef = useRef(false);
  const flipLockRef = useRef(false);
  const timersRef = useRef([]);

  // Phases:
  // 'closed'         -> Centered front cover
  // 'opening-slide'  -> Step 1: Closed book slides right to spine axis (~420ms)
  // 'opening-swing'  -> Step 2: Front cover swings open 0 -> -180deg (~700ms)
  // 'open'           -> Interactive photo spreads (1..totalSpreads)
  // 'closing-swing'  -> Step 1 close: Final leaf swings 0 -> -180deg onto left side (~700ms)
  // 'closing-slide'  -> Step 2 close: Closed book glides right from left side to exact center (~460ms)
  // 'closing-pause'  -> Brief pause at center (~450ms)
  // 'fading-out'     -> Smooth fade to Stage 4 (~380ms)
  const [bookPhase, setBookPhase] = useState('closed');
  const [spreadIndex, setSpreadIndex] = useState(0); // 0=cover, 1..totalSpreads=open spreads
  const [flippingLeaf, setFlippingLeaf] = useState(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [wrapperMotion, setWrapperMotion] = useState({ x: 0, scale: 1, transition: 'none' });
  const [brokenIds, setBrokenIds] = useState({});

  const book = birthdayData.book;
  const isClosing =
    bookPhase === 'closing-swing' ||
    bookPhase === 'closing-slide' ||
    bookPhase === 'closing-pause' ||
    bookPhase === 'fading-out';

  const isAnimating = bookPhase !== 'closed' && bookPhase !== 'open';
  const isBusy = isFlipping || isAnimating;

  useEffect(() => {
    onAnimatingChange?.(isBusy);
  }, [isBusy, onAnimatingChange]);

  useEffect(() => {
    return () => {
      onAnimatingChange?.(false);
      timersRef.current.forEach(clearTimeout);
    };
  }, [onAnimatingChange]);

  const activePhotos = useMemo(() => {
    return birthdayData.photos.filter((p) => !brokenIds[p.id]);
  }, [brokenIds]);

  const spreads = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < activePhotos.length; i += 2) {
      pairs.push({
        left: activePhotos[i],
        right: activePhotos[i + 1] || activePhotos[i],
      });
    }
    return pairs;
  }, [activePhotos]);

  const totalSpreads = spreads.length;
  const isDesktop = vw >= 768;

  // Keep desktop (md:) dimensions completely unchanged
  const { pageW, pageH } = useMemo(() => {
    const maxTotalW = Math.min(vw * 0.86, 760);
    const verticalReserve = vh < 520 ? 125 : 210;
    const maxAvailH = Math.max(185, vh - verticalReserve);
    const h = Math.round(Math.min(maxAvailH, 470));
    const w = Math.round(Math.min(maxTotalW / 2, h * 0.78, 355));
    return { pageW: w, pageH: h };
  }, [vw, vh]);

  // Compute safe right-aligned offset & subtle scale so mobile closed cover stays inside viewport
  const slideTarget = useMemo(() => {
    if (isDesktop) {
      return { x: Math.round(pageW / 2), scale: 1 };
    }
    const mobileClosedW = 260;
    const mobileClosedH = 340;
    const mobileOpenPageW = (vw * 0.94) / 2;
    const targetScale = Number((260 / mobileClosedH).toFixed(3)); // ~0.765 -> height ~260px
    const maxSafeX = Math.max(0, vw / 2 - 10 - (mobileClosedW * targetScale) / 2);
    const desiredX = mobileOpenPageW / 2;
    return {
      x: Math.round(Math.min(desiredX, maxSafeX)),
      scale: targetScale,
    };
  }, [isDesktop, pageW, vw]);

  const isClosedBox =
    bookPhase === 'closed' ||
    bookPhase === 'opening-slide' ||
    bookPhase === 'closing-slide' ||
    bookPhase === 'closing-pause' ||
    bookPhase === 'fading-out';

  const perspectiveW = isClosedBox ? pageW : pageW * 2;

  const leaves = useMemo(() => {
    if (totalSpreads === 0) return [];
    const list = [];

    list.push({
      id: 0,
      frontType: 'cover',
      backType: 'photo',
      backPhoto: spreads[0].left,
    });

    for (let k = 1; k < totalSpreads; k++) {
      list.push({
        id: k,
        frontType: 'photo',
        frontPhoto: spreads[k - 1].right,
        backType: 'photo',
        backPhoto: spreads[k].left,
      });
    }

    list.push({
      id: totalSpreads,
      frontType: 'photo',
      frontPhoto: spreads[totalSpreads - 1].right,
      backType: 'empty',
    });

    return list;
  }, [spreads, totalSpreads]);

  const bannerMessage = useMemo(() => {
    if (bookPhase === 'closed' || bookPhase === 'opening-slide') return book.initialBannerText;
    if (isClosing) return book.closingBannerText;
    if (spreadIndex >= 1 && spreadIndex <= totalSpreads) {
      const idx = (spreadIndex - 1) % book.spreadMessages.length;
      return book.spreadMessages[idx];
    }
    return book.initialBannerText;
  }, [bookPhase, isClosing, spreadIndex, totalSpreads, book]);

  // Helper to run double-rAF so initial transform commits before CSS transition begins
  const nextDoubleFrame = (cb) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(cb);
    });
  };

  // TWO-STEP OPENING: Tap Cover -> Slide Right (~420ms) -> Open Cover (~700ms)
  const startOpenSequence = () => {
    if (flipLockRef.current || bookPhase !== 'closed') return;
    flipLockRef.current = true;
    setBookPhase('opening-slide');
    setWrapperMotion({
      x: slideTarget.x,
      scale: slideTarget.scale,
      transition: `transform ${SLIDE_MS}ms ease-out`,
    });

    const step2Timer = setTimeout(() => {
      // Switch wrapper cleanly to open spread geometry with Leaf 0 still at 0deg
      setBookPhase('opening-swing');
      setWrapperMotion({ x: 0, scale: 1, transition: 'none' });

      nextDoubleFrame(() => {
        setFlippingLeaf(0);
        setIsFlipping(true);
        audioController.playPageTurn();
        setSpreadIndex(1);

        const doneTimer = setTimeout(() => {
          flipLockRef.current = false;
          setIsFlipping(false);
          setFlippingLeaf(null);
          setBookPhase('open');
        }, COVER_SWING_MS + 35);
        timersRef.current.push(doneTimer);
      });
    }, SLIDE_MS);

    timersRef.current.push(step2Timer);
  };

  // TWO-STEP CLOSING: Final Tap -> Fold Right Side onto Left (~700ms) -> Slide Left to Center (~460ms) -> Pause (~450ms) -> Stage 4
  const startCloseSequence = () => {
    if (flipLockRef.current || bookPhase !== 'open') return;
    flipLockRef.current = true;
    setBookPhase('closing-swing');
    setFlippingLeaf(totalSpreads);
    setIsFlipping(true);
    audioController.playPageTurn();
    setSpreadIndex(totalSpreads + 1);

    const step2Timer = setTimeout(() => {
      // Snap wrapper to closed box at the left-aligned position first (no transition), then glide to center
      setIsFlipping(false);
      setFlippingLeaf(null);
      setBookPhase('closing-slide');
      setWrapperMotion({
        x: -slideTarget.x,
        scale: slideTarget.scale,
        transition: 'none',
      });

      nextDoubleFrame(() => {
        setWrapperMotion({
          x: 0,
          scale: 1,
          transition: `transform ${CLOSE_SLIDE_MS}ms ease-in-out`,
        });
      });

      const pauseTimer = setTimeout(() => {
        setBookPhase('closing-pause');

        const fadeTimer = setTimeout(() => {
          setBookPhase('fading-out');

          const finishTimer = setTimeout(() => {
            onComplete();
          }, FADE_OUT_MS);
          timersRef.current.push(finishTimer);
        }, CLOSE_PAUSE_MS);
        timersRef.current.push(fadeTimer);
      }, CLOSE_SLIDE_MS + 35);

      timersRef.current.push(pauseTimer);
    }, COVER_SWING_MS + 35);

    timersRef.current.push(step2Timer);
  };

  // Closing back to Front Cover if user taps Left page on Spread 1
  const startBackToClosedSequence = () => {
    if (flipLockRef.current || bookPhase !== 'open' || spreadIndex !== 1) return;
    flipLockRef.current = true;
    setBookPhase('opening-swing');
    setFlippingLeaf(0);
    setIsFlipping(true);
    audioController.playPageTurn();
    setSpreadIndex(0);

    const step2Timer = setTimeout(() => {
      setIsFlipping(false);
      setFlippingLeaf(null);
      setBookPhase('opening-slide');
      setWrapperMotion({
        x: slideTarget.x,
        scale: slideTarget.scale,
        transition: 'none',
      });

      nextDoubleFrame(() => {
        setWrapperMotion({
          x: 0,
          scale: 1,
          transition: `transform ${SLIDE_MS}ms ease-in-out`,
        });
      });

      const doneTimer = setTimeout(() => {
        flipLockRef.current = false;
        setBookPhase('closed');
      }, SLIDE_MS + 35);
      timersRef.current.push(doneTimer);
    }, COVER_SWING_MS);

    timersRef.current.push(step2Timer);
  };

  const handleTurnForward = () => {
    audioController.unlockOnFirstTap();
    if (flipLockRef.current) return;

    if (bookPhase === 'closed') {
      startOpenSequence();
      return;
    }

    if (bookPhase !== 'open') return;

    if (spreadIndex >= totalSpreads) {
      startCloseSequence();
      return;
    }

    const turningIdx = spreadIndex;
    flipLockRef.current = true;
    setIsFlipping(true);
    setFlippingLeaf(turningIdx);
    audioController.playPageTurn();
    setSpreadIndex((prev) => prev + 1);

    const t = setTimeout(() => {
      flipLockRef.current = false;
      setIsFlipping(false);
      setFlippingLeaf(null);
    }, PAGE_FLIP_MS);
    timersRef.current.push(t);
  };

  const handleTurnBack = () => {
    audioController.unlockOnFirstTap();
    if (flipLockRef.current || bookPhase !== 'open' || spreadIndex <= 0) return;

    if (spreadIndex === 1) {
      startBackToClosedSequence();
      return;
    }

    const turningIdx = spreadIndex - 1;
    flipLockRef.current = true;
    setIsFlipping(true);
    setFlippingLeaf(turningIdx);
    audioController.playPageTurn();
    setSpreadIndex((prev) => prev - 1);

    const t = setTimeout(() => {
      flipLockRef.current = false;
      setIsFlipping(false);
      setFlippingLeaf(null);
    }, PAGE_FLIP_MS);
    timersRef.current.push(t);
  };

  const handleBookClick = (e) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }

    if (bookPhase === 'closed') {
      handleTurnForward();
      return;
    }

    if (bookPhase === 'open' && bookRef.current) {
      const rect = bookRef.current.getBoundingClientRect();
      const midX = rect.left + rect.width / 2;
      if (e.clientX < midX) {
        handleTurnBack();
      } else {
        handleTurnForward();
      }
    }
  };

  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || !e.changedTouches || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) {
        handleTurnForward();
      } else {
        handleTurnBack();
      }
      setTimeout(() => {
        didSwipeRef.current = false;
      }, 280);
    }
  };

  const handleSkipBook = (e) => {
    e.stopPropagation();
    audioController.unlockOnFirstTap();
    onComplete();
  };

  const handleMissingImage = useCallback((id) => {
    setBrokenIds((prev) => ({ ...prev, [id]: true }));
  }, []);

  const spineLeftPct = isClosedBox ? '0%' : '50%';
  const leafWidthPct = isClosedBox ? '100%' : '50%';
  const showClosedCoverOnly =
    bookPhase === 'closing-slide' || bookPhase === 'closing-pause' || bookPhase === 'fading-out';

  const isFading = bookPhase === 'fading-out';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      className="relative z-20 w-full h-[100dvh] flex flex-col items-center justify-center px-3 pt-[max(3rem,env(safe-area-inset-top))] pb-[max(2.75rem,env(safe-area-inset-bottom))] overflow-hidden select-none"
    >
      {/* Isolated Memoized Top Cream Banner (zero Stage3FlipBook re-renders while typing) */}
      <Stage3Banner text={bannerMessage} instant={showClosedCoverOnly} />

      {/* Centered Interactive 3D Flip-Book */}
      <div
        ref={bookRef}
        onClick={handleBookClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          ...(isDesktop ? { width: perspectiveW, height: pageH } : undefined),
          willChange: isBusy ? 'transform, opacity' : 'auto',
          transform: isFading
            ? 'translate3d(0, 0, 0) scale(0.9)'
            : `translate3d(${wrapperMotion.x}px, 0, 0) scale(${wrapperMotion.scale})`,
          opacity: isFading ? 0 : 1,
          transition: isFading
            ? `transform ${FADE_OUT_MS}ms ease-out, opacity ${FADE_OUT_MS}ms ease-out`
            : wrapperMotion.transition,
        }}
        className={`book-perspective relative flex items-center justify-center shrink-0 cursor-pointer ${
          isClosedBox
            ? 'max-md:w-[260px] max-md:h-[340px]'
            : 'max-md:w-[94vw] max-md:h-[260px] max-md:aspect-[4/3]'
        }`}
      >
        <div className="relative w-full h-full book-preserve-3d">
          {/* Lightweight radial gradient drop shadow */}
          <div
            className="absolute inset-x-4 bottom-[-10px] h-5 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.48) 0%, transparent 72%)',
            }}
          />

          {/* Subtle center spine crease when open */}
          {!isClosedBox && (
            <div
              className="absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-[3px] z-40 pointer-events-none rounded-full"
              style={{
                background:
                  'linear-gradient(to right, rgba(60,35,20,0.24), rgba(255,255,255,0.2), rgba(60,35,20,0.24))',
              }}
            />
          )}

          {/* Static Resting Closed Back Cover during Step 2 Close -> Pause -> Fade */}
          {showClosedCoverOnly ? (
            <div
              className="book-sheet"
              style={{
                left: '0%',
                width: '100%',
                zIndex: 80,
                transform: 'translate3d(0, 0, 2px) rotateY(0deg)',
              }}
            >
              <div
                className="book-face"
                style={{
                  transform: 'translateZ(0) rotateY(0deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  borderRadius: '10px 2px 2px 10px',
                  boxShadow: '0 6px 16px rgba(0, 0, 0, 0.35)',
                }}
              >
                <ClosingCoverFace book={book} />
              </div>
            </div>
          ) : (
            <>
              {/* All Spread Leaves Kept Mounted for Full 2-Page 3D Stack */}
              {leaves.map((leaf, i) => {
                const isFlipped = i < spreadIndex;
                const isTurning = flippingLeaf === i;
                const isCoverSwing =
                  (bookPhase === 'opening-swing' && i === 0) ||
                  (flippingLeaf === 0 && spreadIndex === 0) ||
                  (bookPhase === 'closing-swing' && i === totalSpreads);

                // Keep inner <img> elements & GPU layer promotion strictly scoped to
                // spreads within Math.abs(spread - currentSpread) <= 1 so Android Chrome
                // never exhausts GPU texture memory on hidden stationary pages.
                const showFrontImg =
                  Math.abs(i - spreadIndex) <= 1 || isTurning;
                const showBackImg =
                  Math.abs(i + 1 - spreadIndex) <= 1 ||
                  isTurning ||
                  (bookPhase === 'closing-swing' && i === totalSpreads - 1);
                const isActiveLeaf =
                  showFrontImg || showBackImg || (isCoverSwing && isAnimating);

                const zIndex = isTurning ? 70 : isFlipped ? 10 + i : 40 - i;
                const zDepth = isTurning ? 24 : isFlipped ? i * 0.5 : (totalSpreads - i) * 0.5;
                const sheetShadow = isBusy
                  ? isTurning
                    ? '0 6px 14px rgba(0, 0, 0, 0.35)'
                    : 'none'
                  : '0 6px 16px rgba(0, 0, 0, 0.35)';

                return (
                  <div
                    key={leaf.id}
                    className="book-sheet"
                    style={{
                      left: spineLeftPct,
                      width: leafWidthPct,
                      zIndex,
                      willChange: isTurning || (isCoverSwing && isAnimating) ? 'transform' : 'auto',
                      transitionDuration: isCoverSwing ? `${COVER_SWING_MS}ms` : `${PAGE_FLIP_MS}ms`,
                      transform: `translate3d(0, 0, ${zDepth}px) rotateY(${isFlipped ? -180 : 0}deg)`,
                    }}
                  >
                    {/* FRONT FACE */}
                    <div
                      className="book-face"
                      style={{
                        transform: isActiveLeaf ? 'translateZ(0) rotateY(0deg)' : 'rotateY(0deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        borderRadius: '2px 10px 10px 2px',
                        boxShadow: sheetShadow,
                      }}
                    >
                      {leaf.frontType === 'cover' ? (
                        <FrontCoverFace book={book} isClosing={isClosing} />
                      ) : (
                        <PhotoPage
                          photo={leaf.frontPhoto}
                          side="right"
                          showImage={showFrontImg}
                          isAnimating={isBusy}
                          onImageMissing={handleMissingImage}
                        />
                      )}
                    </div>

                    {/* BACK FACE */}
                    <div
                      className="book-face"
                      style={{
                        transform: isActiveLeaf ? 'translateZ(0) rotateY(180deg)' : 'rotateY(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        borderRadius: '10px 2px 2px 10px',
                        boxShadow: sheetShadow,
                      }}
                    >
                      {leaf.backType === 'empty' ? (
                        <ClosingCoverFace book={book} />
                      ) : (
                        <PhotoPage
                          photo={leaf.backPhoto}
                          side="left"
                          showImage={showBackImg}
                          isAnimating={isBusy}
                          onImageMissing={handleMissingImage}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>

      {/* Subtle Left / Right Page Navigation Hint */}
      <div className="mt-4 sm:mt-6 flex items-center justify-center text-xs text-pink-200/75 min-h-[26px]">
        <span className="font-sans tracking-wide text-center">
          {bookPhase === 'closed' || bookPhase === 'opening-slide'
            ? 'Tap cover or swipe left to open'
            : isClosing
            ? 'Opening final surprise...'
            : spreadIndex < totalSpreads
            ? `Tap left / right page to turn • ${spreadIndex} of ${totalSpreads}`
            : 'Tap right page to close & see final surprise ✨'}
        </span>
      </div>

      {!isClosing && (
        <button
          type="button"
          onClick={handleSkipBook}
          className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] right-3 sm:right-5 px-3.5 py-1.5 rounded-full bg-white/10 active:scale-95 hover:bg-pink-500/25 border border-pink-400/30 text-xs font-medium text-pink-100/85 transition-transform duration-150"
        >
          Skip →
        </button>
      )}
    </motion.div>
  );
}
