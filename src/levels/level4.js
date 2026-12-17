(function (root) {
  'use strict';

  const Schema = root.Fresco ? root.Fresco.LevelSchema : require('./schema.js');
  const { linePoints, arcPoints } = Schema;

  // Level 4: Aqueduct Surge & Crust Hazards (Phases 19-24)
  const LEVEL_4 = [
    {
      level: 4,
      phase: 1,
      name: 'Creeping Lime Crusts',
      hint: 'Avoid expanding pale plaster crusts as they harden across the wall!',
      defaultScale: 2.0,
      availableScales: [2.0, 2.5],
      allowMirror: true,
      hitRadius: 21,
      tide: { enabled: true, period: 10, carriageAmpX: 22, driftAmpX: 12 },
      plaster: {
        drainRate: 2.4,
        crusts: [
          { x: 695, y: 310, startRadius: 14, maxRadius: 44, growthRate: 1.2 },
          { x: 895, y: 310, startRadius: 14, maxRadius: 44, growthRate: 1.2 },
          { x: 795, y: 455, startRadius: 14, maxRadius: 42, growthRate: 1.1 }
        ],
        droplets: [{ x: 795, y: 350, restore: 18 }]
      },
      strokes: [
        linePoints(530, 200, 1060, 200, 7, { scaleReq: 2.5, showBadge: true }),
        linePoints(575, 240, 575, 515, 5, { scaleReq: 2.0 }),
        linePoints(1015, 240, 1015, 515, 5, { scaleReq: 2.0 }),
        linePoints(575, 535, 1015, 535, 6, { scaleReq: 2.0 })
      ]
    },
    {
      level: 4,
      phase: 2,
      name: 'Surge Tide Channels',
      hint: 'Blue aqueduct surge zones push your brush sideways—ride or brace against the flow!',
      defaultScale: 2.0,
      availableScales: [2.0, 3.0],
      allowMirror: true,
      hitRadius: 21,
      tide: { enabled: true, period: 9.0, carriageAmpX: 24, driftAmpX: 16 },
      plaster: {
        drainRate: 2.5,
        droplets: [{ x: 795, y: 360, restore: 18 }]
      },
      surgeZones: [
        { x: 520, y: 205, w: 550, h: 75, fx: 240, fy: 0 },
        { x: 520, y: 440, w: 550, h: 75, fx: -240, fy: 0 }
      ],
      strokes: [
        linePoints(560, 242, 1030, 242, 7, { scaleReq: 2.0 }),
        linePoints(520, 478, 1070, 478, 7, { scaleReq: 3.0, showBadge: true })
      ]
    }
  ];

  root.Fresco = root.Fresco || {};
  root.Fresco.Levels = root.Fresco.Levels || {};
  root.Fresco.Levels[4] = LEVEL_4;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LEVEL_4;
  }
})(typeof window !== 'undefined' ? window : globalThis);
