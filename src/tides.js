(function (root) {
  'use strict';

  function resetTide(state, cfg) {
    const t = state.tide;
    t.enabled = Boolean(cfg && cfg.enabled);
    t.period = (cfg && cfg.period) || 12;
    t.cycleTime = (cfg && cfg.startOffset) || 0;
    t.carriageAmpX = (cfg && cfg.carriageAmpX) || 0;
    t.carriageAmpY = (cfg && cfg.carriageAmpY) || 0;
    t.driftAmpX = (cfg && cfg.driftAmpX) || 0;
    t.driftAmpY = (cfg && cfg.driftAmpY) || 0;
    t.carriageOffsetX = 0;
    t.carriageOffsetY = 0;
    t.driftOffsetX = 0;
    t.driftOffsetY = 0;
    t.phase = 0;
    t.strength = 0;
    t.direction = 1;
    t.label = t.enabled ? 'FLOOD' : 'CALM';
  }

  function updateTide(state, dt, callbacks) {
    const t = state.tide;
    if (!t.enabled) {
      t.strength = 0;
      t.direction = 1;
      t.carriageOffsetX = 0;
      t.carriageOffsetY = 0;
      t.driftOffsetX = 0;
      t.driftOffsetY = 0;
      t.label = 'CALM';
      return;
    }

    const prevDir = t.direction;
    t.cycleTime += dt;
    const progress = (t.cycleTime % t.period) / t.period;
    const angle = progress * Math.PI * 2;
    const wave = Math.sin(angle);

    t.phase = progress;
    t.strength = wave; // -1 (peak EBB) to +1 (peak FLOOD)
    t.direction = wave >= 0 ? 1 : -1;
    t.label = t.direction > 0 ? 'FLOOD' : 'EBB';

    t.carriageOffsetX = wave * t.carriageAmpX;
    t.carriageOffsetY = wave * t.carriageAmpY;
    t.driftOffsetX = wave * t.driftAmpX;
    t.driftOffsetY = wave * t.driftAmpY;

    if (prevDir !== t.direction && callbacks && callbacks.onTideFlip) {
      callbacks.onTideFlip(t.direction, t.label);
    }
  }

  const Tides = {
    resetTide,
    updateTide
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.Tides = Tides;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Tides;
  }
})(typeof window !== 'undefined' ? window : globalThis);
