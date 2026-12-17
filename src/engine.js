(function (root) {
  'use strict';

  const CONSTANTS = {
    WIDTH: 1200,
    HEIGHT: 720,
    DESK: { x: 40, y: 112, w: 320, h: 500, cx: 200, cy: 362, pad: 18 },
    WALL: { x: 425, y: 96, w: 740, h: 530, cx: 795, cy: 361, pad: 16 },
    CANAL: { x: 425, y: 632, w: 740, h: 72 },
    ANCHOR_BASE: { x: 392, y: 362 },
    SCALES: [1.5, 2.0, 2.5, 3.0],
    STORAGE_KEY: 'fresco_pantograph_progress_v1'
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function loadProgress() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(CONSTANTS.STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            unlockedGlobalPhase: clamp(parsed.unlockedGlobalPhase || 1, 1, 30),
            stars: parsed.stars || {}
          };
        }
      }
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
    return { unlockedGlobalPhase: 30, stars: {} };
  }

  function saveProgress(progress) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CONSTANTS.STORAGE_KEY, JSON.stringify(progress));
      }
    } catch (_) {
      // Ignore storage failures
    }
  }

  function createInitialState() {
    const progress = loadProgress();
    return {
      screen: 'title',
      levelIndex: 0,
      phaseIndex: 0,
      globalPhase: 1,
      progress,
      phaseData: null,
      stylus: {
        x: CONSTANTS.DESK.cx,
        y: CONSTANTS.DESK.cy,
        vx: 0,
        vy: 0,
        targetX: CONSTANTS.DESK.cx,
        targetY: CONSTANTS.DESK.cy,
        keyboardSpeed: 240
      },
      nib: {
        x: CONSTANTS.WALL.cx,
        y: CONSTANTS.WALL.cy,
        vx: 0,
        vy: 0,
        radius: 13,
        stunTimer: 0,
        trail: []
      },
      pantograph: {
        scale: 2.0,
        targetScale: 2.0,
        availableScales: [2.0],
        mirror: false,
        allowMirror: false,
        anchorX: CONSTANTS.ANCHOR_BASE.x,
        anchorY: CONSTANTS.ANCHOR_BASE.y,
        joints: null
      },
      tide: {
        enabled: false,
        cycleTime: 0,
        period: 12,
        phase: 0,
        direction: 1, // +1 = FLOOD (right), -1 = EBB (left)
        strength: 0,
        carriageAmpX: 0,
        carriageAmpY: 0,
        driftForceX: 0,
        driftForceY: 0,
        label: 'CALM'
      },
      plaster: {
        moisture: 100,
        maxMoisture: 100,
        drainRate: 1.4,
        crusts: [],
        droplets: [],
        warningPulse: 0
      },
      nodes: [],
      paths: [],
      obstacles: [],
      gates: [],
      particles: [],
      floatingTexts: [],
      buttons: [],
      stats: {
        elapsed: 0,
        collisions: 0,
        completedCount: 0,
        totalCount: 0,
        starsEarned: 0
      },
      input: {
        keys: {},
        mouseX: CONSTANTS.DESK.cx,
        mouseY: CONSTANTS.DESK.cy,
        mouseInDesk: false,
        pointerDown: false,
        hoveredBtnId: null
      },
      muted: false,
      selectorLevelTab: 0
    };
  }

  function stepKeyboardStylus(state, dt) {
    const keys = state.input.keys;
    let kx = 0;
    let ky = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) kx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) kx += 1;
    if (keys['ArrowUp'] || keys['KeyW']) ky -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) ky += 1;

    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      kx /= len;
      ky /= len;
      state.input.mouseInDesk = false;
      state.stylus.targetX += kx * state.stylus.keyboardSpeed * dt;
      state.stylus.targetY += ky * state.stylus.keyboardSpeed * dt;
    }

    const d = CONSTANTS.DESK;
    state.stylus.targetX = clamp(state.stylus.targetX, d.x + d.pad, d.x + d.w - d.pad);
    state.stylus.targetY = clamp(state.stylus.targetY, d.y + d.pad, d.y + d.h - d.pad);

    // Smooth responsive stylus tracking
    const followRate = 1 - Math.exp(-20 * dt);
    state.stylus.x = lerp(state.stylus.x, state.stylus.targetX, followRate);
    state.stylus.y = lerp(state.stylus.y, state.stylus.targetY, followRate);
  }

  function spawnParticle(state, x, y, vx, vy, color, size, life) {
    if (state.particles.length > 260) state.particles.shift();
    state.particles.push({ x, y, vx, vy, color, size, life, maxLife: life });
  }

  function spawnFloatingText(state, x, y, text, color) {
    state.floatingTexts.push({ x, y, text, color: color || '#f6d365', life: 1.0, maxLife: 1.0 });
  }

  function updateParticles(state, dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 38 * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const t = state.floatingTexts[i];
      t.y -= 28 * dt;
      t.life -= dt;
      if (t.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  function attachInputListeners(canvas, state, handlers) {
    function toCanvasCoords(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * CONSTANTS.WIDTH,
        y: ((clientY - rect.top) / rect.height) * CONSTANTS.HEIGHT
      };
    }

    function updateHoveredButton(cx, cy) {
      state.input.hoveredBtnId = null;
      for (let i = state.buttons.length - 1; i >= 0; i--) {
        const b = state.buttons[i];
        if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
          state.input.hoveredBtnId = b.id;
          return b;
        }
      }
      return null;
    }

    canvas.addEventListener('pointermove', (e) => {
      const pos = toCanvasCoords(e.clientX, e.clientY);
      state.input.mouseX = pos.x;
      state.input.mouseY = pos.y;
      updateHoveredButton(pos.x, pos.y);

      const d = CONSTANTS.DESK;
      if (
        state.screen === 'playing' &&
        pos.x >= d.x &&
        pos.x <= d.x + d.w &&
        pos.y >= d.y &&
        pos.y <= d.y + d.h
      ) {
        state.input.mouseInDesk = true;
        state.stylus.targetX = clamp(pos.x, d.x + d.pad, d.x + d.w - d.pad);
        state.stylus.targetY = clamp(pos.y, d.y + d.pad, d.y + d.h - d.pad);
      }
    });

    canvas.addEventListener('pointerdown', (e) => {
      const pos = toCanvasCoords(e.clientX, e.clientY);
      state.input.pointerDown = true;
      const btn = updateHoveredButton(pos.x, pos.y);
      if (btn && typeof btn.onClick === 'function') {
        btn.onClick();
        return;
      }
      const d = CONSTANTS.DESK;
      if (
        state.screen === 'playing' &&
        pos.x >= d.x &&
        pos.x <= d.x + d.w &&
        pos.y >= d.y &&
        pos.y <= d.y + d.h
      ) {
        state.input.mouseInDesk = true;
        state.stylus.targetX = clamp(pos.x, d.x + d.pad, d.x + d.w - d.pad);
        state.stylus.targetY = clamp(pos.y, d.y + d.pad, d.y + d.h - d.pad);
      }
    });

    window.addEventListener('pointerup', () => {
      state.input.pointerDown = false;
    });

    window.addEventListener('keydown', (e) => {
      state.input.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (handlers && typeof handlers.onKeyDown === 'function') {
        handlers.onKeyDown(e);
      }
    });

    window.addEventListener('keyup', (e) => {
      state.input.keys[e.code] = false;
    });
  }

  const Engine = {
    CONSTANTS,
    clamp,
    lerp,
    dist,
    loadProgress,
    saveProgress,
    createInitialState,
    stepKeyboardStylus,
    spawnParticle,
    spawnFloatingText,
    updateParticles,
    attachInputListeners
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.Engine = Engine;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
