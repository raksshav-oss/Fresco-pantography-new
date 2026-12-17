(function (root) {
  'use strict';

  const Engine = root.Fresco ? root.Fresco.Engine : require('../engine.js');
  const Pantograph = root.Fresco ? root.Fresco.Pantograph : require('../pantograph.js');
  const Tides = root.Fresco ? root.Fresco.Tides : require('../tides.js');
  const Plaster = root.Fresco ? root.Fresco.Plaster : require('../plaster.js');

  function linePoints(x1, y1, x2, y2, count, opts) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      pts.push(Object.assign({
        x: Math.round(x1 + (x2 - x1) * t),
        y: Math.round(y1 + (y2 - y1) * t)
      }, opts || {}, { showBadge: i === 0 && Boolean(opts && opts.showBadge) }));
    }
    return pts;
  }

  function arcPoints(cx, cy, rx, ry, startRad, endRad, count, opts) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      const a = startRad + (endRad - startRad) * t;
      pts.push(Object.assign({
        x: Math.round(cx + Math.cos(a) * rx),
        y: Math.round(cy + Math.sin(a) * ry)
      }, opts || {}, { showBadge: i === 0 && Boolean(opts && opts.showBadge) }));
    }
    return pts;
  }

  function compilePhase(def) {
    const nodes = [];
    const paths = [];
    const defaultScale = def.defaultScale || 2.0;

    for (let s = 0; s < def.strokes.length; s++) {
      const stroke = def.strokes[s];
      const pathIds = [];
      for (let i = 0; i < stroke.length; i++) {
        const pt = stroke[i];
        const scaleReq = pt.scaleReq || defaultScale;
        const mirrorReq = Boolean(pt.mirrorReq);
        const bp = Pantograph.wallToStylus(pt.x, pt.y, scaleReq, mirrorReq, 0, 0);
        const id = nodes.length;
        nodes.push({
          id,
          x: pt.x,
          y: pt.y,
          bpX: bp.x,
          bpY: bp.y,
          scaleReq,
          mirrorReq,
          tideReq: pt.tideReq || null,
          showBadge: Boolean(pt.showBadge),
          completed: false,
          completedAt: 0
        });
        pathIds.push(id);
      }
      paths.push(pathIds);
    }

    return {
      level: def.level,
      phase: def.phase,
      globalPhase: (def.level - 1) * 6 + def.phase,
      name: def.name,
      hint: def.hint,
      defaultScale,
      availableScales: def.availableScales || [defaultScale],
      allowMirror: Boolean(def.allowMirror),
      startMirror: Boolean(def.startMirror),
      hitRadius: def.hitRadius || 23,
      splitLaneLabel: Boolean(def.splitLaneLabel),
      tide: def.tide || { enabled: false },
      plaster: def.plaster || { drainRate: 1.3 },
      obstacles: def.obstacles || [],
      gates: def.gates || [],
      surgeZones: def.surgeZones || [],
      nodes,
      paths
    };
  }

  function loadPhaseIntoState(state, phaseDef) {
    const compiled = compilePhase(phaseDef);
    state.levelIndex = compiled.level - 1;
    state.phaseIndex = compiled.phase - 1;
    state.globalPhase = compiled.globalPhase;
    state.phaseData = compiled;

    state.nodes = compiled.nodes;
    state.paths = compiled.paths;
    state.obstacles = compiled.obstacles.map((ob) => Object.assign({}, ob, {
      baseX: ob.x,
      baseY: ob.y,
      bobX: ob.pivotX || 0,
      bobY: (ob.pivotY || 0) + (ob.length || 0)
    }));
    state.gates = compiled.gates.map((g) => Object.assign({}, g, { isOpen: false }));

    state.pantograph.availableScales = compiled.availableScales.slice();
    state.pantograph.scale = compiled.defaultScale;
    state.pantograph.targetScale = compiled.defaultScale;
    state.pantograph.allowMirror = compiled.allowMirror;
    state.pantograph.mirror = compiled.startMirror;

    state.stylus.x = Engine.CONSTANTS.DESK.cx;
    state.stylus.y = Engine.CONSTANTS.DESK.cy;
    state.stylus.targetX = Engine.CONSTANTS.DESK.cx;
    state.stylus.targetY = Engine.CONSTANTS.DESK.cy;

    state.nib.x = Engine.CONSTANTS.WALL.cx;
    state.nib.y = Engine.CONSTANTS.WALL.cy;
    state.nib.vx = 0;
    state.nib.vy = 0;
    state.nib.stunTimer = 0;
    state.nib.trail = [];

    Tides.resetTide(state, compiled.tide);
    Plaster.resetPlaster(state, compiled.plaster);

    state.particles = [];
    state.floatingTexts = [];
    state.stats.elapsed = 0;
    state.stats.collisions = 0;
    state.stats.completedCount = 0;
    state.stats.totalCount = compiled.nodes.length;
    state.stats.starsEarned = 0;
    state.screen = 'playing';
  }

  const LevelSchema = {
    linePoints,
    arcPoints,
    compilePhase,
    loadPhaseIntoState
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.LevelSchema = LevelSchema;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LevelSchema;
  }
})(typeof window !== 'undefined' ? window : globalThis);
