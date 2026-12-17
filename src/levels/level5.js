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
        arcPoints(795, 360, 215, 155, Math.PI, Math.PI * 2, 8, { scaleReq: 2.5, mirrorReq: false, showBadge: true }),
        arcPoints(795, 360, 215, 155, 0, Math.PI, 8, { scaleReq: 2.5, mirrorReq: true })
      ]
    },
    {
      level: 5,
      phase: 3,
      name: 'Floodgate Fresco',
      hint: 'Quick Ebb/Flood gate flips! Scoop droplets between surge zones and hardening crusts.',
      defaultScale: 2.0,
      availableScales: [2.0, 2.5],
      allowMirror: true,
      hitRadius: 20,
      splitLaneLabel: true,
      tide: { enabled: true, period: 7.5, carriageAmpX: 28, driftAmpX: 18 },
      plaster: {
        startMoisture: 85,
        drainRate: 3.1,
        crusts: [
          { x: 795, y: 260, startRadius: 12, maxRadius: 34, growthRate: 1.1 },
          { x: 795, y: 460, startRadius: 12, maxRadius: 34, growthRate: 1.1 }
        ],
        droplets: [
          { x: 645, y: 360, restore: 20 },
          { x: 945, y: 360, restore: 20 }
        ]
      },
      gates: [
        { x: 685, y: 170, w: 18, h: 115, openOn: 'ebb' },
        { x: 887, y: 435, w: 18, h: 115, openOn: 'flood' }
      ],
      surgeZones: [
        { x: 540, y: 335, w: 510, h: 50, fx: 210, fy: 0 }
      ],
      strokes: [
        linePoints(530, 210, 650, 210, 4, { scaleReq: 2.0, tideReq: 'ebb' }),
        linePoints(530, 210, 530, 495, 5, { scaleReq: 2.0 }),
        linePoints(940, 505, 1060, 505, 4, { scaleReq: 2.5, tideReq: 'flood', showBadge: true }),
        linePoints(1060, 210, 1060, 505, 5, { scaleReq: 2.5 })
      ]
    },
    {
      level: 5,
      phase: 4,
      name: 'Twin-Tower Vault',
      hint: 'Dual split-lane towers with mirrored buttresses and sliding timber scaffolds!',
      defaultScale: 2.0,
      availableScales: [1.5, 2.0, 3.0],
      allowMirror: true,
      hitRadius: 19,
      splitLaneLabel: true,
      tide: { enabled: true, period: 8.0, carriageAmpX: 28, carriageAmpY: 16, driftAmpX: 16 },
      plaster: {
        drainRate: 2.85,
        crusts: [
          { x: 795, y: 360, startRadius: 14, maxRadius: 36, growthRate: 1.0 }
        ],
        droplets: [
          { x: 795, y: 195, restore: 18 },
          { x: 795, y: 525, restore: 18 }
        ]
      },
      obstacles: [
        { type: 'moving_beam', x: 605, y: 350, w: 85, h: 16, ampY: 85, speed: 1.7 },
        { type: 'moving_beam', x: 900, y: 350, w: 85, h: 16, ampY: 85, speed: 1.7, phase: Math.PI }
      ],
      strokes: [
        linePoints(515, 210, 515, 510, 6, { scaleReq: 3.0, tideReq: 'ebb', showBadge: true }),
        linePoints(1075, 210, 1075, 510, 6, { scaleReq: 3.0, tideReq: 'flood', showBadge: true }),
        arcPoints(795, 265, 115, 75, Math.PI, Math.PI * 2, 6, { scaleReq: 1.5, mirrorReq: false, showBadge: true }),
        arcPoints(795, 455, 115, 75, 0, Math.PI, 6, { scaleReq: 2.0, mirrorReq: true })
      ]
    },
    {
      level: 5,
      phase: 5,
      name: "Maestro's Trial",
      hint: 'Rapid Ebb/Flood cycles, three scales, pendulums, and creeping crusts!',
      defaultScale: 1.5,
      availableScales: [1.5, 2.0, 2.5, 3.0],
      allowMirror: true,
      hitRadius: 19,
      splitLaneLabel: true,
      tide: { enabled: true, period: 7.5, carriageAmpX: 30, carriageAmpY: 16, driftAmpX: 18 },
      plaster: {
        startMoisture: 88,
        drainRate: 3.15,
        crusts: [
          { x: 675, y: 360, startRadius: 12, maxRadius: 34, growthRate: 1.1 },
          { x: 915, y: 360, startRadius: 12, maxRadius: 34, growthRate: 1.1 }
        ],
        droplets: [
          { x: 795, y: 360, restore: 22 },
          { x: 795, y: 185, restore: 18 }
        ]
      },
      obstacles: [
        { type: 'pendulum', pivotX: 795, pivotY: 125, length: 165, speed: 2.2, maxAngle: 0.45, bobRadius: 15 },
        { type: 'moving_beam', x: 735, y: 495, w: 120, h: 16, ampX: 120, speed: 1.9 }
      ],
      strokes: [
        arcPoints(795, 360, 75, 75, 0, Math.PI * 2, 7, { scaleReq: 1.5, showBadge: true }),
        linePoints(515, 225, 515, 495, 5, { scaleReq: 3.0, tideReq: 'ebb', showBadge: true }),
        linePoints(1075, 225, 1075, 495, 5, { scaleReq: 3.0, tideReq: 'flood', showBadge: true }),
        linePoints(595, 200, 995, 200, 6, { scaleReq: 2.5, showBadge: true })
      ]
    },
    {
      level: 5,
      phase: 6,
      name: 'Sistine Finale — The Grand Dome',
      hint: 'Phase 30! Complete the Grand Renaissance Cupola across every scale and tide!',
      defaultScale: 2.0,
      availableScales: [1.5, 2.0, 2.5, 3.0],
      allowMirror: true,
      hitRadius: 20,
      splitLaneLabel: true,
      tide: { enabled: true, period: 8.0, carriageAmpX: 32, carriageAmpY: 18, driftAmpX: 18 },
      plaster: {
        startMoisture: 95,
        drainRate: 3.0,
        crusts: [
          { x: 695, y: 430, startRadius: 12, maxRadius: 32, growthRate: 1.0 },
          { x: 895, y: 430, startRadius: 12, maxRadius: 32, growthRate: 1.0 }
        ],
        droplets: [
          { x: 615, y: 270, restore: 20 },
          { x: 975, y: 270, restore: 20 },
          { x: 795, y: 525, restore: 22 }
        ]
      },
      obstacles: [
        { type: 'pendulum', pivotX: 795, pivotY: 125, length: 165, speed: 2.0, maxAngle: 0.42, bobRadius: 15 },
        { type: 'beam', x: 735, y: 345, w: 120, h: 18 }
      ],
      surgeZones: [
        { x: 525, y: 295, w: 540, h: 42, fx: 190, fy: 0 }
      ],
      strokes: [
        arcPoints(795, 360, 82, 82, 0, Math.PI * 2, 8, { scaleReq: 1.5, showBadge: true }),
        arcPoints(795, 360, 250, 175, Math.PI * 0.92, Math.PI * 0.08, 9, { scaleReq: 3.0, showBadge: true }),
        linePoints(530, 240, 530, 505, 5, { scaleReq: 2.5, tideReq: 'ebb', showBadge: true }),
        linePoints(1060, 240, 1060, 505, 5, { scaleReq: 2.5, tideReq: 'flood', showBadge: true }),
        arcPoints(795, 455, 140, 85, 0, Math.PI, 6, { scaleReq: 2.0, mirrorReq: true })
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
