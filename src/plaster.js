(function (root) {
  'use strict';

  function resetPlaster(state, cfg) {
    const p = state.plaster;
    p.maxMoisture = 100;
    p.moisture = (cfg && cfg.startMoisture) || 100;
    p.drainRate = (cfg && cfg.drainRate) || 1.4;
    p.warningPulse = 0;

    p.crusts = ((cfg && cfg.crusts) || []).map((c) => ({
      x: c.x,
      y: c.y,
      radius: c.startRadius || 10,
      startRadius: c.startRadius || 10,
      maxRadius: c.maxRadius || 36,
      growthRate: c.growthRate || 0.9
    }));

    p.droplets = ((cfg && cfg.droplets) || []).map((d, idx) => ({
      id: idx,
      x: d.x,
      y: d.y,
      restore: d.restore || 18,
      collected: false,
      bobOffset: idx * 1.1
    }));
  }

  function updatePlaster(state, dt) {
    const p = state.plaster;
    p.moisture = Math.max(0, p.moisture - p.drainRate * dt);

    if (p.moisture < 30) {
      p.warningPulse += dt * 4.5;
    } else {
      p.warningPulse = 0;
    }

    // Grow creeping plaster crusts slowly up to their cap
    for (let i = 0; i < p.crusts.length; i++) {
      const c = p.crusts[i];
      if (c.radius < c.maxRadius) {
        c.radius = Math.min(c.maxRadius, c.radius + c.growthRate * dt);
      }
    }
  }

  function getPlasterStatus(moisture) {
    if (moisture >= 60) return { label: 'WET LIME', color: '#6fd08c' };
    if (moisture >= 28) return { label: 'SETTING', color: '#f0b949' };
    return { label: 'HARDENING!', color: '#eb6553' };
  }

  function computeStars(moisture) {
    if (moisture >= 52) return 3;
    if (moisture >= 24) return 2;
    return 1;
  }

  function getCrustPressure(state) {
    const crusts = state.plaster.crusts || [];
    if (crusts.length === 0) return 0;
    let total = 0;
    for (let i = 0; i < crusts.length; i++) {
      total += crusts[i].radius / Math.max(1, crusts[i].maxRadius);
    }
    return total / crusts.length;
  }

  const Plaster = {
    resetPlaster,
    updatePlaster,
    getPlasterStatus,
    computeStars,
    getCrustPressure
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.Plaster = Plaster;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Plaster;
  }
})(typeof window !== 'undefined' ? window : globalThis);
