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
    },
    {
      level: 3,
      phase: 3,
      name: 'Moisture Harvest',
      hint: 'Lime dries fast! Scoop up blue moisture droplets along the scaffold to finish every node.',
      defaultScale: 2.0,
      availableScales: [1.5, 2.0, 2.5],
      allowMirror: true,
      startMirror: false,
      hitRadius: 21,
      tide: { enabled: true, period: 10, carriageAmpX: 25, driftAmpX: 14 },
      plaster: {
        startMoisture: 75,
        drainRate: 3.1,
        droplets: [
          { x: 615, y: 270, restore: 20 },
          { x: 975, y: 270, restore: 20 },
          { x: 795, y: 495, restore: 22 }
        ]
      },
      obstacles: [
        { type: 'beam', x: 725, y: 345, w: 140, h: 20 }
      ],
      strokes: [
        arcPoints(795, 360, 195, 165, Math.PI, 0, 8, { scaleReq: 2.5, showBadge: true }),
        arcPoints(795, 360, 110, 100, 0, Math.PI, 7, { scaleReq: 1.5, showBadge: true }),
        linePoints(640, 520, 950, 520, 5, { scaleReq: 2.0 })
      ]
    },
    {
      level: 3,
      phase: 4,
      name: 'Twin-Arch Symmetry',
      hint: 'Trace the upper arch in NORMAL mode, then press M to invert for the lower arch!',
      defaultScale: 2.0,
      availableScales: [2.0],
      allowMirror: true,
      startMirror: false,
      hitRadius: 21,
      tide: { enabled: true, period: 11, carriageAmpX: 22, driftAmpX: 12 },
      plaster: {
        drainRate: 2.35,
        droplets: [{ x: 795, y: 362, restore: 16 }]
      },
      strokes: [
        arcPoints(795, 285, 165, 115, Math.PI, 0, 7, { mirrorReq: false }),
        arcPoints(795, 440, 165, 115, 0, Math.PI, 7, { mirrorReq: true })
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
