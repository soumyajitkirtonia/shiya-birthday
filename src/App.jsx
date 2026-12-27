import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { birthdayData } from './data/birthdayData';
import { audioController } from './utils/audioPlayer';
import { preloadAndDecodePhotos } from './utils/imagePreloader';
import StarrySpaceBackground from './components/StarrySpaceBackground';
import MusicToggle from './components/MusicToggle';
import Stage1MatrixCountdown from './components/Stage1MatrixCountdown';
import Stage2CatGuitar from './components/Stage2CatGuitar';
import Stage3FlipBook from './components/Stage3FlipBook';
import Stage4HeartCollage from './components/Stage4HeartCollage';

export default function App() {
  // 4-Stage Interactive Sequence:
  // 1 (Pink Matrix Countdown) -> 2 (Cat & Guitar) -> 3 (3D Flip-Book) -> 4 (Photo Heart Collage + Solid Cream Letter)
  const [stage, setStage] = useState(1);
  const [runId, setRunId] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [reduceEffects, setReduceEffects] = useState(false);

  // Sync top-right audio toggle with audio controller
  useEffect(() => {
    const unsubscribe = audioController.subscribe((playing) => {
      setIsMusicPlaying(playing);
    });
    return unsubscribe;
  }, []);

  // Preload and pre-decode all 20 photos during Stage 1/2 so every flip-book turn is zero-lag
  useEffect(() => {
    preloadAndDecodePhotos(birthdayData.photos);
  }, []);

  // Unlock audio cleanly on first tap/keypress anywhere
  useEffect(() => {
    const handleFirstInteraction = () => {
      audioController.unlockOnFirstTap();
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  const handleReplay = useCallback(() => {
    setReduceEffects(false);
    setStage(1);
    setRunId((id) => id + 1);
  }, []);

  return (
    <div className="relative w-screen h-[100dvh] min-h-[100dvh] bg-[#040208] text-white overflow-hidden select-none">
      {/* Dark starry space background across Stages 2, 3, and 4 */}
      {stage >= 2 && <StarrySpaceBackground pauseEffects={reduceEffects} />}

      {/* Compact sound toggle in top-right corner */}
      <MusicToggle isPlaying={isMusicPlaying} onToggle={setIsMusicPlaying} />

      <AnimatePresence mode="wait">
        {stage === 1 && (
          <Stage1MatrixCountdown
            key={`stage-1-${runId}`}
            onComplete={() => setStage(2)}
          />
        )}

        {stage === 2 && (
          <Stage2CatGuitar
            key={`stage-2-${runId}`}
            onComplete={() => setStage(3)}
          />
        )}

        {stage === 3 && (
          <Stage3FlipBook
            key={`stage-3-${runId}`}
            onAnimatingChange={setReduceEffects}
            onComplete={() => setStage(4)}
          />
        )}

        {stage === 4 && (
          <Stage4HeartCollage
            key={`stage-4-${runId}`}
            onAnimatingChange={setReduceEffects}
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
