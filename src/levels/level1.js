(function (root) {
  'use strict';

  const Schema = root.Fresco ? root.Fresco.LevelSchema : require('./schema.js');
  const { linePoints, arcPoints } = Schema;

  // Level 1: Calm Dome Scaffolds (Guided starter stage, Phases 1-6)
  const LEVEL_1 = [
    {
      level: 1,
      phase: 1,
      name: 'First Roman Arch',
      hint: 'Move mouse or WASD/Arrows over the left Blueprint Desk to trace the arch onto the dome wall!',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 26,
      tide: { enabled: false },
      plaster: { drainRate: 1.0 },
      strokes: [
        arcPoints(795, 420, 170, 165, Math.PI, Math.PI * 2, 9)
      ]
    },
    {
      level: 1,
      phase: 2,
      name: 'Twin Colonnade',
      hint: 'Trace both marble pillars smoothly before the lime plaster dries.',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 25,
      tide: { enabled: false },
      plaster: { drainRate: 1.15 },
      strokes: [
        linePoints(660, 200, 660, 520, 6),
        linePoints(930, 200, 930, 520, 6),
        linePoints(640, 200, 950, 200, 5)
      ]
    },
    {
      level: 1,
      phase: 3,
      name: 'Florence Sun Rosette',
      hint: 'Trace the curved rosette ring and sunbeams across the calm dome section.',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 24,
      tide: { enabled: false },
      plaster: { drainRate: 1.25 },
      strokes: [
        arcPoints(795, 360, 125, 125, 0, Math.PI * 2, 13),
        linePoints(795, 175, 795, 235, 3),
        linePoints(795, 485, 795, 545, 3),
        linePoints(610, 360, 670, 360, 3),
        linePoints(920, 360, 980, 360, 3)
      ]
    },
    {
      level: 1,
      phase: 4,
      name: 'Fulcrum Scale Shift',
      hint: 'Use 1.5x (Emerald) for the inner ring, then press E or click 2.5x (Blue) for the outer wings!',
      defaultScale: 1.5,
      availableScales: [1.5, 2.5],
      hitRadius: 24,
      tide: { enabled: false },
      plaster: { drainRate: 1.3 },
      strokes: [
        arcPoints(795, 360, 95, 95, 0, Math.PI * 2, 9, { scaleReq: 1.5, showBadge: true }),
        linePoints(495, 260, 495, 460, 5, { scaleReq: 2.5, showBadge: true }),
        linePoints(1095, 260, 1095, 460, 5, { scaleReq: 2.5, showBadge: true })
      ]
    },
    {
      level: 1,
      phase: 5,
      name: 'Timber Scaffold Passage',
      hint: 'Guide the brush cleanly around wooden scaffold beams to avoid plaster scuffs.',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 23,
      tide: { enabled: false },
      plaster: { drainRate: 1.4 },
      obstacles: [
        { type: 'beam', x: 690, y: 280, w: 210, h: 22 },
        { type: 'beam', x: 690, y: 425, w: 210, h: 22 }
      ],
      strokes: [
        linePoints(570, 220, 1020, 220, 6),
        linePoints(570, 362, 1020, 362, 6),
        linePoints(570, 505, 1020, 505, 6)
      ]
    },
    {
      level: 1,
      phase: 6,
      name: 'Dome Keystone Finale',
      hint: 'Switch between 2.0x and 3.0x scales and grab the blue lime droplet to keep plaster wet!',
      defaultScale: 2.0,
      availableScales: [2.0, 3.0],
      hitRadius: 23,
      tide: { enabled: false },
      plaster: {
        drainRate: 1.5,
        droplets: [{ x: 795, y: 455, restore: 20 }]
      },
      obstacles: [
        { type: 'beam', x: 725, y: 310, w: 140, h: 20 }
      ],
      strokes: [
        arcPoints(795, 360, 160, 140, Math.PI, Math.PI * 2, 8, { scaleReq: 2.0, showBadge: true }),
        arcPoints(795, 360, 300, 190, Math.PI * 1.08, Math.PI * 1.92, 9, { scaleReq: 3.0, showBadge: true }),
        linePoints(690, 520, 900, 520, 4, { scaleReq: 2.0 })
      ]
    }
  ];

  root.Fresco = root.Fresco || {};
  root.Fresco.Levels = root.Fresco.Levels || {};
  root.Fresco.Levels[1] = LEVEL_1;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LEVEL_1;
  }
})(typeof window !== 'undefined' ? window : globalThis);
