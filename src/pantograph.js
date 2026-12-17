(function (root) {
  'use strict';

  const Engine = root.Fresco ? root.Fresco.Engine : require('./engine.js');
  const { DESK, WALL, ANCHOR_BASE } = Engine.CONSTANTS;

  function stylusToWall(stylusX, stylusY, scale, mirror, shiftX, shiftY) {
    const sx = shiftX || 0;
    const sy = shiftY || 0;
    const dx = stylusX - DESK.cx;
    const dy = stylusY - DESK.cy;
    const signY = mirror ? -1 : 1;
    return {
      x: WALL.cx + dx * scale + sx,
      y: WALL.cy + dy * scale * signY + sy
    };
  }

  function wallToStylus(wallX, wallY, scale, mirror, shiftX, shiftY) {
    const sx = shiftX || 0;
    const sy = shiftY || 0;
    const signY = mirror ? -1 : 1;
    return {
      x: DESK.cx + (wallX - WALL.cx - sx) / scale,
      y: DESK.cy + ((wallY - WALL.cy - sy) * signY) / scale
    };
  }

  function solveTwoBoneIK(ax, ay, bx, by, len1, len2, bendSign) {
    const dx = bx - ax;
    const dy = by - ay;
    const d = Math.max(1, Math.min(len1 + len2 - 2, Math.hypot(dx, dy)));
    const baseAngle = Math.atan2(dy, dx);
    const cosA = Engine.clamp((len1 * len1 + d * d - len2 * len2) / (2 * len1 * d), -1, 1);
    const angleA = Math.acos(cosA);
    const theta = baseAngle + bendSign * angleA;
    return {
      x: ax + Math.cos(theta) * len1,
      y: ay + Math.sin(theta) * len1
    };
  }

  function computeLinkageJoints(stylusX, stylusY, nibX, nibY, anchorX, anchorY, scale, mirror) {
    // Central brass pivot gantry plus two articulated parallelogram arm pairs
    const leftElbow = solveTwoBoneIK(anchorX, anchorY, stylusX, stylusY, 190, 190, mirror ? 1 : -1);
    const rightElbow = solveTwoBoneIK(anchorX, anchorY, nibX, nibY, 270, 290, mirror ? -1 : 1);

    // Secondary parallel linkage bar scaled by current ratio
    const ratioOffset = (scale - 1.5) * 18;
    const collarTop = {
      x: anchorX,
      y: anchorY - 52 - ratioOffset
    };
    const collarBot = {
      x: anchorX,
      y: anchorY + 52 + ratioOffset
    };

    return {
      anchor: { x: anchorX, y: anchorY },
      leftElbow,
      rightElbow,
      collarTop,
      collarBot
    };
  }

  function setScale(state, newScale) {
    const allowed = state.pantograph.availableScales;
    if (!allowed || allowed.length === 0) return false;
    if (!allowed.includes(newScale)) return false;
    if (state.pantograph.targetScale !== newScale) {
      state.pantograph.targetScale = newScale;
      return true;
    }
    return false;
  }

  function cycleScale(state, delta) {
    const allowed = state.pantograph.availableScales;
    if (!allowed || allowed.length <= 1) return false;
    const idx = allowed.indexOf(state.pantograph.targetScale);
    const cur = idx === -1 ? 0 : idx;
    const next = (cur + delta + allowed.length) % allowed.length;
    state.pantograph.targetScale = allowed[next];
    return true;
  }

  function toggleMirror(state) {
    if (!state.pantograph.allowMirror) return false;
    state.pantograph.mirror = !state.pantograph.mirror;
    return true;
  }

  function getCarriageInfo(state) {
    return {
      offsetX: state.tide.carriageOffsetX || 0,
      offsetY: state.tide.carriageOffsetY || 0,
      isSliding: Boolean(state.tide.carriageAmpX || state.tide.carriageAmpY),
      mirror: state.pantograph.mirror
    };
  }

  function updatePantograph(state, dt) {
    const p = state.pantograph;
    // Smooth scale transition so linkage glides cleanly
    const rate = 1 - Math.exp(-14 * dt);
    p.scale = Engine.lerp(p.scale, p.targetScale, rate);

    // Anchor carriage shifts gently with tide if enabled
    p.anchorX = ANCHOR_BASE.x + state.tide.carriageOffsetX * 0.25;
    p.anchorY = ANCHOR_BASE.y + state.tide.carriageOffsetY * 0.25;

    const target = stylusToWall(
      state.stylus.x,
      state.stylus.y,
      p.scale,
      p.mirror,
      state.tide.carriageOffsetX + state.tide.driftOffsetX,
      state.tide.carriageOffsetY + state.tide.driftOffsetY
    );

    p.joints = computeLinkageJoints(
      state.stylus.x,
      state.stylus.y,
      state.nib.x,
      state.nib.y,
      p.anchorX,
      p.anchorY,
      p.scale,
      p.mirror
    );

    return target;
  }

  const Pantograph = {
    stylusToWall,
    wallToStylus,
    solveTwoBoneIK,
    computeLinkageJoints,
    setScale,
    cycleScale,
    toggleMirror,
    getCarriageInfo,
    updatePantograph
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.Pantograph = Pantograph;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Pantograph;
  }
})(typeof window !== 'undefined' ? window : globalThis);
