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
        arcPoints(795, 420, 170, 165, Math.PI, 0, 9)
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
    }
  ];

  root.Fresco = root.Fresco || {};
  root.Fresco.Levels = root.Fresco.Levels || {};
  root.Fresco.Levels[1] = LEVEL_1;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LEVEL_1;
  }
})(typeof window !== 'undefined' ? window : globalThis);
