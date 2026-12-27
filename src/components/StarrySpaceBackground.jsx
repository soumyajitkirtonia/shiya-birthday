import React, { useMemo } from 'react';

export default function StarrySpaceBackground({ pauseEffects = false }) {
  // Keep GPU-animated background particles <= 25 (20 twinkling stars + 4 floating mini hearts = 24),
  // supplemented by ultra-light static pinpoints to preserve full starry night richness.
  const { animatedStars, staticStars } = useMemo(() => {
    const animated = [];
    const statics = [];
    const colors = ['#ffffff', '#ffe4f2', '#e9d5ff', '#fef08a'];

    for (let i = 0; i < 34; i++) {
      const r1 = ((i * 9301 + 49297) % 233280) / 233280;
      const r2 = ((i * 7919 + 12347) % 233280) / 233280;
      const r3 = ((i * 4253 + 31991) % 233280) / 233280;
      const r4 = ((i * 6133 + 17851) % 233280) / 233280;
      const item = {
        id: i,
        left: `${(r1 * 100).toFixed(2)}%`,
        top: `${(r2 * 100).toFixed(2)}%`,
        size: r3 > 0.85 ? 2.4 : r3 > 0.45 ? 1.8 : 1.2,
        duration: `${(2.6 + r4 * 3.4).toFixed(2)}s`,
        delay: `${(r3 * 3).toFixed(2)}s`,
        color: colors[i % colors.length],
        opacity: Number((0.35 + r4 * 0.45).toFixed(2)),
      };
      if (i < 20) animated.push(item);
      else statics.push(item);
    }
    return { animatedStars: animated, staticStars: statics };
  }, []);

  // 4 lightweight CSS-animated floating mini hearts (20 + 4 = 24 animated elements <= 25)
  const miniHearts = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => {
      const r1 = ((i * 3571 + 19391) % 1000) / 1000;
      const r2 = ((i * 6217 + 44111) % 1000) / 1000;
      return {
        id: i,
        left: `${(10 + r1 * 80).toFixed(1)}%`,
        size: 10 + (i % 3) * 3,
        duration: `${(12 + (i % 4) * 2.5).toFixed(1)}s`,
        delay: `${(r2 * 6).toFixed(1)}s`,
        driftX: `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 3) * 6)}px`,
        opacity: (0.24 + (i % 3) * 0.1).toFixed(2),
      };
    });
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#040208]"
      style={{ contain: 'layout style paint' }}
    >
      {/* Pure CSS radial gradients (zero blur filters) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(68, 18, 72, 0.34) 0%, rgba(18, 9, 36, 0.46) 45%, rgba(4, 2, 8, 1) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 15%, rgba(219, 39, 119, 0.12) 0%, transparent 45%), radial-gradient(circle at 75% 85%, rgba(126, 34, 206, 0.15) 0%, transparent 45%)',
        }}
      />

      {staticStars.map((s) => (
        <span
          key={`static-${s.id}`}
          className="absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.color,
            opacity: s.opacity,
          }}
        />
      ))}

      {animatedStars.map((s) => (
        <span
          key={s.id}
          className={`absolute rounded-full ${pauseEffects ? '' : 'animate-star-twinkle'}`}
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.color,
            opacity: pauseEffects ? 0.65 : undefined,
            '--twinkle-duration': s.duration,
            '--twinkle-delay': s.delay,
          }}
        />
      ))}

      {miniHearts.map((h) => (
        <div
          key={h.id}
          style={{
            left: h.left,
            '--heart-duration': h.duration,
            '--heart-delay': h.delay,
            '--heart-drift': h.driftX,
            '--heart-opacity': h.opacity,
            willChange: pauseEffects ? 'auto' : 'transform, opacity',
            animationPlayState: pauseEffects ? 'paused' : 'running',
          }}
          className="absolute top-0 text-pink-400/70 animate-heart-float"
        >
          <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  );
}
