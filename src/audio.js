(function (root) {
  'use strict';

  let audioCtx = null;

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!Ctx) return null;
    audioCtx = new Ctx();
    return audioCtx;
  }

  function playTone(freq, duration, type, gainVal, slideTo) {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(gainVal || 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNodeChime(state, comboIndex) {
    if (state.muted) return;
    const pentatonic = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0];
    const f = pentatonic[comboIndex % pentatonic.length];
    playTone(f, 0.18, 'triangle', 0.075);
  }

  function playScaleClick(state) {
    if (state.muted) return;
    playTone(310, 0.07, 'sine', 0.05, 420);
  }

  function playCollision(state) {
    if (state.muted) return;
    playTone(135, 0.14, 'sawtooth', 0.07, 70);
  }

  function playDroplet(state) {
    if (state.muted) return;
    playTone(520, 0.16, 'sine', 0.07, 780);
  }

  function playTideFlip(state) {
    if (state.muted) return;
    playTone(220, 0.25, 'sine', 0.045, 290);
  }

  function playWin(state) {
    if (state.muted) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.35, 'triangle', 0.08), idx * 75);
    });
  }

  function playLose(state) {
    if (state.muted) return;
    [293.66, 246.94, 196.0].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.28, 'sawtooth', 0.06), idx * 95);
    });
  }

  const AudioSFX = {
    playNodeChime,
    playScaleClick,
    playCollision,
    playDroplet,
    playTideFlip,
    playWin,
    playLose
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.AudioSFX = AudioSFX;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioSFX;
  }
})(typeof window !== 'undefined' ? window : globalThis);
