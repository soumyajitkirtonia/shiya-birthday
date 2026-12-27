import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { birthdayData } from '../data/birthdayData';
import { audioController } from '../utils/audioPlayer';
import CountdownDisplay from './CountdownDisplay';

/**
 * Isolated Matrix Rain canvas: renders falling pink glyphs smoothly at ~30fps
 * without touching CountdownDisplay or allocating per-frame gradients.
 */
const MatrixRainCanvas = React.memo(function MatrixRainCanvas() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);

    const matrixChars = 'HAPPYBIRTHDAYLOVE01♥★✦✧✿'.split('');
    let fontSize = width < 640 ? 15 : 18;
    let columns = Math.max(12, Math.floor(width / fontSize));
    let drops = Array.from({ length: columns }, () => Math.random() * -45);

    const rainCanvas = document.createElement('canvas');
    const rainCtx = rainCanvas.getContext('2d');
    const overlayCanvas = document.createElement('canvas');
    const overlayCtx = overlayCanvas.getContext('2d');

    const rebuildOverlay = () => {
      overlayCanvas.width = width;
      overlayCanvas.height = height;
      overlayCtx.clearRect(0, 0, width, height);

      const centerDim = overlayCtx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.48
      );
      centerDim.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      centerDim.addColorStop(0.68, 'rgba(0, 0, 0, 0.34)');
      centerDim.addColorStop(1, 'rgba(0, 0, 0, 0)');
      overlayCtx.fillStyle = centerDim;
      overlayCtx.fillRect(0, 0, width, height);

      const pinkHalo = overlayCtx.createRadialGradient(
        width / 2,
        height / 2,
        8,
        width / 2,
        height / 2,
        Math.min(width, height) * 0.42
      );
      pinkHalo.addColorStop(0, 'rgba(255, 45, 138, 0.2)');
      pinkHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      overlayCtx.fillStyle = pinkHalo;
      overlayCtx.fillRect(0, 0, width, height);
    };

    const configureCanvasSize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      rainCanvas.width = width;
      rainCanvas.height = height;

      fontSize = width < 640 ? 15 : 18;
      columns = Math.max(12, Math.floor(width / fontSize));
      drops = Array.from({ length: columns }, () => Math.random() * -45);
      rebuildOverlay();
    };

    configureCanvasSize();

    const resizeObserver = new ResizeObserver(configureCanvasSize);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastDraw = 0;

    const render = (now) => {
      if (now - lastDraw >= 32) {
        lastDraw = now;

        rainCtx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        rainCtx.fillRect(0, 0, width, height);
        rainCtx.font = `600 ${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
          const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;

          rainCtx.fillStyle =
            Math.random() > 0.85 ? 'rgba(255, 206, 232, 0.85)' : 'rgba(255, 45, 138, 0.48)';
          rainCtx.fillText(char, x, y);

          if (y > height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i] += 0.8;
        }

        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(rainCanvas, 0, 0);
        ctx.drawImage(overlayCanvas, 0, 0);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
});

export default function Stage1MatrixCountdown({ onComplete }) {
  const completedRef = useRef(false);
  const [showSkip, setShowSkip] = useState(false);

  const sequence = birthdayData.countdownSequence;

  useEffect(() => {
    const skipTimer = setTimeout(() => setShowSkip(true), 1200);
    return () => clearTimeout(skipTimer);
  }, []);

  const handleFinish = useCallback(() => {
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  }, [onComplete]);

  const handleTap = () => {
    audioController.unlockOnFirstTap();
  };

  const handleSkip = (e) => {
    e.stopPropagation();
    audioController.unlockOnFirstTap();
    handleFinish();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.65, ease: 'easeInOut' } }}
      onClick={handleTap}
      className="fixed inset-0 z-30 bg-black overflow-hidden select-none cursor-pointer"
    >
      <MatrixRainCanvas />

      {/* Isolated 60fps Countdown Child Component */}
      <CountdownDisplay sequence={sequence} onComplete={handleFinish} />

      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] inset-x-0 z-20 flex items-center justify-center pointer-events-none px-4">
        <span className="text-[11px] sm:text-xs font-sans tracking-widest uppercase text-pink-300/60 animate-pulse">
          Tap anywhere for sound ✨
        </span>
      </div>

      {showSkip && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] right-3 sm:right-5 z-20 px-3.5 py-1.5 rounded-full bg-[#1a1026]/88 active:scale-95 hover:bg-pink-500/25 border border-pink-400/30 text-xs font-medium text-pink-100/85 transition-transform duration-150"
        >
          Skip →
        </button>
      )}
    </motion.div>
  );
}
