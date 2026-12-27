import React, { useEffect, useRef, useState } from 'react';

/**
 * Isolated 3, 2, 1 -> "Happy Birthday" + Heart countdown component.
 * Owns its own timer state internally so countdown ticks NEVER trigger parent re-renders.
 * Uses strictly GPU-composited properties (translate3d, scale, opacity) at a locked 60fps.
 */
const CountdownDisplay = React.memo(function CountdownDisplay({ sequence, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const current = sequence[stepIndex];
    if (!current) return;

    const timer = setTimeout(() => {
      if (stepIndex >= sequence.length - 1) {
        if (!doneRef.current) {
          doneRef.current = true;
          onComplete();
        }
      } else {
        setStepIndex((prev) => prev + 1);
      }
    }, current.duration);

    return () => clearTimeout(timer);
  }, [stepIndex, sequence, onComplete]);

  const item = sequence[stepIndex];
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none px-4">
      <div
        key={stepIndex}
        className="animate-countdown-step flex flex-col items-center justify-center text-center"
        style={{ willChange: 'transform, opacity' }}
      >
        {item.withHeart ? (
          <div className="flex flex-col items-center justify-center gap-4 sm:gap-6">
            <span
              className="font-sans font-black tracking-tight whitespace-nowrap text-[#ffb8dc] select-none leading-none"
              style={{
                fontSize: 'clamp(1.85rem, 8.8vw, 5.4rem)',
                textShadow: '0 0 18px rgba(255, 46, 136, 0.72)',
              }}
            >
              {item.text}
            </span>

            <svg
              viewBox="0 0 120 110"
              className="w-20 h-20 sm:w-28 sm:h-28 text-[#ff4d94] animate-heart-gpu"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M60 102 C56 98, 8 66, 8 34 C8 16, 22 4, 38 4 C48 4, 56 10, 60 18 C64 10, 72 4, 82 4 C98 4, 112 16, 112 34 C112 66, 64 98, 60 102 Z" />
            </svg>
          </div>
        ) : (
          <span
            className="font-sans font-black text-[#ffb8dc] select-none leading-none"
            style={{
              fontSize: 'clamp(6.5rem, 26vw, 13rem)',
              textShadow: '0 0 22px rgba(255, 46, 136, 0.78)',
            }}
          >
            {item.text}
          </span>
        )}
      </div>
    </div>
  );
});

export default CountdownDisplay;
