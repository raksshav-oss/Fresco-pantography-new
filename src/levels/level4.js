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
    },
    {
      level: 4,
      phase: 3,
      name: 'Triple Scale Vault',
      hint: 'Switch cleanly across 1.5x, 2.0x, and 3.0x concentric dome tiers!',
      defaultScale: 1.5,
      availableScales: [1.5, 2.0, 3.0],
      allowMirror: true,
      hitRadius: 20,
      tide: { enabled: true, period: 9.5, carriageAmpX: 25, driftAmpX: 14 },
      plaster: {
        drainRate: 2.55,
        crusts: [
          { x: 795, y: 360, startRadius: 12, maxRadius: 34, growthRate: 0.9 }
        ],
        droplets: [
          { x: 605, y: 360, restore: 16 },
          { x: 985, y: 360, restore: 16 }
        ]
      },
      strokes: [
        arcPoints(795, 360, 82, 82, 0, Math.PI * 2, 8, { scaleReq: 1.5, showBadge: true }),
        arcPoints(795, 360, 155, 130, Math.PI, 0, 7, { scaleReq: 2.0, showBadge: true }),
        arcPoints(795, 360, 275, 185, Math.PI * 0.9, Math.PI * 0.1, 8, { scaleReq: 3.0, showBadge: true })
      ]
    },
    {
      level: 4,
      phase: 4,
      name: 'Split-Lane Pendulums',
      hint: 'Split-lane Ebb/Flood targets guarded by swinging brass pendulums!',
      defaultScale: 2.0,
      availableScales: [2.0, 2.5],
      allowMirror: true,
      hitRadius: 20,
      splitLaneLabel: true,
      tide: { enabled: true, period: 8.5, carriageAmpX: 28, driftAmpX: 16 },
      plaster: {
        drainRate: 2.6,
        droplets: [{ x: 795, y: 200, restore: 18 }]
      },
      obstacles: [
        { type: 'pendulum', pivotX: 635, pivotY: 130, length: 190, speed: 2.0, maxAngle: 0.5, bobRadius: 16 },
        { type: 'pendulum', pivotX: 955, pivotY: 130, length: 190, speed: 2.0, maxAngle: 0.5, phase: 2.2, bobRadius: 16 }
      ],
      strokes: [
        linePoints(545, 455, 710, 455, 5, { scaleReq: 2.0, tideReq: 'ebb' }),
        linePoints(545, 220, 545, 455, 5, { scaleReq: 2.0, tideReq: 'ebb' }),
        linePoints(880, 455, 1045, 455, 5, { scaleReq: 2.5, tideReq: 'flood', showBadge: true }),
        linePoints(1045, 220, 1045, 455, 5, { scaleReq: 2.5, tideReq: 'flood' })
      ]
    },
    {
      level: 4,
      phase: 5,
      name: 'Aqueduct Rosette',
      hint: 'Precision circular rosette under mirrored lower arc and fast Ebb/Flood surge!',
      defaultScale: 2.0,
      availableScales: [1.5, 2.0],
      allowMirror: true,
      hitRadius: 20,
      tide: { enabled: true, period: 8.5, carriageAmpX: 26, driftAmpX: 16 },
      plaster: {
        drainRate: 2.65,
        crusts: [
          { x: 615, y: 215, startRadius: 12, maxRadius: 34, growthRate: 1.0 },
          { x: 975, y: 215, startRadius: 12, maxRadius: 34, growthRate: 1.0 }
        ],
        droplets: [{ x: 795, y: 360, restore: 18 }]
      },
      surgeZones: [
        { x: 540, y: 335, w: 510, h: 55, fx: 200, fy: 0 }
      ],
      strokes: [
        arcPoints(795, 360, 130, 130, Math.PI, Math.PI * 2, 8, { scaleReq: 2.0 }),
        arcPoints(795, 360, 130, 130, 0, Math.PI, 8, { scaleReq: 2.0, mirrorReq: true }),
        arcPoints(795, 360, 68, 68, 0, Math.PI * 2, 7, { scaleReq: 1.5, showBadge: true })
      ]
    },
    {
      level: 4,
      phase: 6,
      name: 'Lantern Dome Breach',
      hint: 'Fast-drying lime! Grab both moisture droplets while navigating moving beams and crusts.',
      defaultScale: 2.0,
      availableScales: [2.0, 2.5, 3.0],
      allowMirror: true,
      hitRadius: 20,
      tide: { enabled: true, period: 8.0, carriageAmpX: 30, carriageAmpY: 16, driftAmpX: 16 },
      plaster: {
        startMoisture: 80,
        drainRate: 3.1,
        crusts: [
          { x: 795, y: 295, startRadius: 12, maxRadius: 32, growthRate: 1.0 },
          { x: 795, y: 430, startRadius: 12, maxRadius: 32, growthRate: 1.0 }
        ],
        droplets: [
          { x: 605, y: 360, restore: 20 },
          { x: 985, y: 360, restore: 20 }
        ]
      },
      obstacles: [
        { type: 'moving_beam', x: 745, y: 210, w: 100, h: 16, ampX: 90, speed: 1.7 }
      ],
      strokes: [
        linePoints(530, 180, 1060, 180, 7, { scaleReq: 3.0, showBadge: true }),
        linePoints(555, 250, 555, 495, 5, { scaleReq: 2.5, tideReq: 'ebb', showBadge: true }),
        linePoints(1035, 250, 1035, 495, 5, { scaleReq: 2.5, tideReq: 'flood', showBadge: true }),
        linePoints(615, 535, 975, 535, 6, { scaleReq: 2.0 })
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
