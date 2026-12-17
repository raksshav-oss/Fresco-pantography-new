(function (root) {
  'use strict';

  const Schema = root.Fresco ? root.Fresco.LevelSchema : require('./schema.js');
  const { linePoints, arcPoints } = Schema;

  // Level 3: Counterweight Pulleys & Mirror Arms (Phases 13-18)
  const LEVEL_3 = [
    {
      level: 3,
      phase: 1,
      name: 'Inverted Cupola',
      hint: 'Mirror Mode (M) is active: moving the stylus UP sweeps the giant brush DOWN!',
      defaultScale: 2.0,
      availableScales: [2.0],
      allowMirror: true,
      startMirror: true,
      hitRadius: 22,
      tide: { enabled: false },
      plaster: { drainRate: 1.9 },
      strokes: [
        arcPoints(795, 290, 165, 130, 0, Math.PI, 9, { mirrorReq: true })
      ]
    },
    {
      level: 3,
      phase: 2,
      name: 'Sliding Anchor Carriage',
      hint: 'Tide currents slide the central anchor carriage vertically & horizontally—ride the float!',
      defaultScale: 2.0,
      availableScales: [2.0, 2.5],
      allowMirror: true,
      startMirror: false,
      hitRadius: 22,
      tide: { enabled: true, period: 10, carriageAmpX: 35, carriageAmpY: 24, driftAmpX: 14 },
      plaster: {
        drainRate: 2.2,
        droplets: [{ x: 795, y: 360, restore: 18 }]
      },
      obstacles: [
        { type: 'beam', x: 645, y: 270, w: 120, h: 18 },
        { type: 'beam', x: 825, y: 440, w: 120, h: 18 }
      ],
      strokes: [
        linePoints(560, 210, 1030, 210, 6, { scaleReq: 2.0 }),
        linePoints(515, 510, 1075, 510, 6, { scaleReq: 2.5, showBadge: true })
      ]
    }
  ];

  root.Fresco = root.Fresco || {};
  root.Fresco.Levels = root.Fresco.Levels || {};
  root.Fresco.Levels[3] = LEVEL_3;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LEVEL_3;
  }
})(typeof window !== 'undefined' ? window : globalThis);
