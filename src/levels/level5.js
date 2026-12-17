(function (root) {
  'use strict';

  const Schema = root.Fresco ? root.Fresco.LevelSchema : require('./schema.js');
  const { linePoints, arcPoints } = Schema;

  // Level 5: The Master's Cupola (Phases 25-30)
  const LEVEL_5 = [
    {
      level: 5,
      phase: 1,
      name: 'Cupola Ribbing',
      hint: 'Scale between 2.0x and 3.0x across split-lane ribs with sliding tide carriage!',
      defaultScale: 2.0,
      availableScales: [2.0, 3.0],
      allowMirror: true,
      hitRadius: 20,
      splitLaneLabel: true,
      tide: { enabled: true, period: 8.5, carriageAmpX: 30, carriageAmpY: 18, driftAmpX: 16 },
      plaster: {
        drainRate: 2.6,
        crusts: [{ x: 795, y: 360, startRadius: 12, maxRadius: 34, growthRate: 1.0 }],
        droplets: [{ x: 795, y: 215, restore: 18 }]
      },
      obstacles: [
        { type: 'moving_beam', x: 735, y: 470, w: 120, h: 18, ampX: 110, speed: 1.6 }
      ],
      strokes: [
        arcPoints(795, 360, 145, 130, Math.PI, 0, 7, { scaleReq: 2.0 }),
        linePoints(515, 225, 515, 495, 5, { scaleReq: 3.0, tideReq: 'ebb', showBadge: true }),
        linePoints(1075, 225, 1075, 495, 5, { scaleReq: 3.0, tideReq: 'flood', showBadge: true })
      ]
    },
    {
      level: 5,
      phase: 2,
      name: 'Celestial Astrolabe',
      hint: 'Trace concentric celestial rings using Normal and Mirror modes past twin pendulums.',
      defaultScale: 1.5,
      availableScales: [1.5, 2.5],
      allowMirror: true,
      hitRadius: 20,
      tide: { enabled: true, period: 8.5, carriageAmpX: 24, driftAmpX: 14 },
      plaster: {
        drainRate: 2.65,
        droplets: [
          { x: 605, y: 360, restore: 16 },
          { x: 985, y: 360, restore: 16 }
        ]
      },
      obstacles: [
        { type: 'pendulum', pivotX: 660, pivotY: 130, length: 180, speed: 2.1, maxAngle: 0.45, bobRadius: 15 },
        { type: 'pendulum', pivotX: 930, pivotY: 130, length: 180, speed: 2.1, maxAngle: 0.45, phase: Math.PI, bobRadius: 15 }
      ],
      strokes: [
        arcPoints(795, 360, 88, 88, 0, Math.PI * 2, 9, { scaleReq: 1.5, showBadge: true }),
        arcPoints(795, 360, 215, 155, Math.PI, 0, 8, { scaleReq: 2.5, mirrorReq: false, showBadge: true }),
        arcPoints(795, 360, 215, 155, 0, Math.PI, 8, { scaleReq: 2.5, mirrorReq: true })
      ]
    }
  ];

  root.Fresco = root.Fresco || {};
  root.Fresco.Levels = root.Fresco.Levels || {};
  root.Fresco.Levels[5] = LEVEL_5;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LEVEL_5;
  }
})(typeof window !== 'undefined' ? window : globalThis);
