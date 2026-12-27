/**
 * Web Audio API instrumental music-box synthesizer & UI sound effects.
 * Handles browser autoplay policies cleanly:
 * - Tries /music/birthday.mp3 first if provided.
 * - Falls back seamlessly to a warm synthesized instrumental Happy Birthday & dreamy chime loop.
 * - Supports user-triggered unlock on first tap anywhere unless user explicitly paused.
 */

class BirthdayAudioController {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.userMuted = false;
    this.melodyTimer = null;
    this.audioElement = null;
    this.customAudioFailed = false;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  init() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Called on first user gesture anywhere if user hasn't muted
  unlockOnFirstTap() {
    if (this.userMuted || this.isPlaying) return;
    this.playBackgroundMusic();
  }

  playBackgroundMusic() {
    this.userMuted = false;
    const ctx = this.init();
    this.isPlaying = true;
    this.notify();

    if (!this.audioElement && !this.customAudioFailed) {
      const audio = new Audio(`${import.meta.env.BASE_URL}music/birthday.mp3`);
      audio.loop = true;
      audio.volume = 0.4;

      audio
        .play()
        .then(() => {
          this.audioElement = audio;
        })
        .catch(() => {
          this.customAudioFailed = true;
          if (ctx) this.startSynthMelody();
        });
    } else if (this.audioElement && !this.customAudioFailed) {
      this.audioElement.play().catch(() => {
        if (ctx) this.startSynthMelody();
      });
    } else if (ctx) {
      this.startSynthMelody();
    }
  }

  pauseBackgroundMusic() {
    this.userMuted = true;
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.melodyTimer) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    this.notify();
  }

  toggleMusic() {
    if (this.isPlaying) {
      this.pauseBackgroundMusic();
      return false;
    } else {
      this.playBackgroundMusic();
      return true;
    }
  }

  startSynthMelody() {
    if (this.melodyTimer || !this.ctx || !this.isPlaying) return;

    // Gentle Happy Birthday music-box melody with warm bass accompaniment
    const melody = [
      { f: 392.0, bass: 196.0, d: 0.42 },
      { f: 392.0, bass: null, d: 0.42 },
      { f: 440.0, bass: 261.63, d: 0.78 },
      { f: 392.0, bass: null, d: 0.78 },
      { f: 523.25, bass: 261.63, d: 0.78 },
      { f: 493.88, bass: 196.0, d: 1.35 },

      { f: 392.0, bass: 196.0, d: 0.42 },
      { f: 392.0, bass: null, d: 0.42 },
      { f: 440.0, bass: 246.94, d: 0.78 },
      { f: 392.0, bass: null, d: 0.78 },
      { f: 587.33, bass: 293.66, d: 0.78 },
      { f: 523.25, bass: 261.63, d: 1.35 },

      { f: 392.0, bass: 261.63, d: 0.42 },
      { f: 392.0, bass: null, d: 0.42 },
      { f: 783.99, bass: 329.63, d: 0.78 },
      { f: 659.25, bass: null, d: 0.78 },
      { f: 523.25, bass: 261.63, d: 0.78 },
      { f: 493.88, bass: 174.61, d: 0.78 },
      { f: 440.0, bass: null, d: 1.2 },

      { f: 698.46, bass: 174.61, d: 0.42 },
      { f: 698.46, bass: null, d: 0.42 },
      { f: 659.25, bass: 261.63, d: 0.78 },
      { f: 523.25, bass: null, d: 0.78 },
      { f: 587.33, bass: 196.0, d: 0.78 },
      { f: 523.25, bass: 261.63, d: 1.85 },
    ];

    let idx = 0;
    const playStep = () => {
      if (!this.isPlaying || this.userMuted || !this.ctx) {
        this.melodyTimer = null;
        return;
      }
      const note = melody[idx];
      this.playMusicBoxNote(note.f, note.d * 1.45, 0.085);
      if (note.bass) {
        this.playWarmPadNote(note.bass, note.d * 1.9, 0.035);
      }
      idx = (idx + 1) % melody.length;
      this.melodyTimer = setTimeout(playStep, note.d * 860);
    };

    playStep();
  }

  playMusicBoxNote(freq, duration = 1.0, peakGain = 0.08) {
    if (!this.ctx || this.userMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const harmGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      harmGain.gain.setValueAtTime(0.0005, now);
      harmGain.gain.exponentialRampToValueAtTime(peakGain * 0.2, now + 0.02);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

      osc.connect(gain);
      harmonic.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + duration + 0.05);
      harmonic.stop(now + duration + 0.05);
    } catch {
      // ignore audio restrictions
    }
  }

  playWarmPadNote(freq, duration = 1.4, peakGain = 0.035) {
    if (!this.ctx || this.userMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch {
      // ignore
    }
  }

  playPageTurn() {
    if (this.userMuted) return;
    const ctx = this.init();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.18);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.Q.setValueAtTime(1.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
    } catch {
      // ignore
    }
  }

  playSparkle() {
    if (this.userMuted) return;
    const ctx = this.init();
    if (!ctx) return;
    try {
      const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      freqs.forEach((freq, idx) => {
        setTimeout(() => {
          this.playMusicBoxNote(freq, 0.7, 0.06);
        }, idx * 65);
      });
    } catch {
      // ignore
    }
  }
}

export const audioController = new BirthdayAudioController();
