(function (root) {
  'use strict';

  const Schema = root.Fresco ? root.Fresco.LevelSchema : require('./schema.js');
  const { linePoints, arcPoints } = Schema;

  // Level 2: Split-Lane Tide Channels (Complex dual-target challenge, Phases 7-12)
  const LEVEL_2 = [
    {
      level: 2,
      phase: 1,
      name: 'Ebb & Flood Awakening',
      hint: 'Tide currents reverse between FLOOD and EBB. Watch the canal bar and trace both arches!',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 23,
      splitLaneLabel: true,
      tide: { enabled: true, period: 11, carriageAmpX: 28, driftAmpX: 16 },
      plaster: { drainRate: 1.85 },
      strokes: [
        arcPoints(620, 360, 105, 130, Math.PI * 0.8, -Math.PI * 0.2, 6, { tideReq: 'ebb' }),
        arcPoints(970, 360, 105, 130, Math.PI * 1.2, Math.PI * 0.2, 6, { tideReq: 'flood' })
      ]
    },
    {
      level: 2,
      phase: 2,
      name: 'Split-Lane Diptych',
      hint: 'Left lane unlocks during EBB tide; right lane unlocks during FLOOD tide!',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 22,
      splitLaneLabel: true,
      tide: { enabled: true, period: 10, carriageAmpX: 32, driftAmpX: 14 },
      plaster: {
        drainRate: 2.0,
        droplets: [{ x: 795, y: 205, restore: 16 }]
      },
      obstacles: [
        { type: 'beam', x: 785, y: 250, w: 20, h: 220 }
      ],
      gates: [
        { x: 720, y: 150, w: 18, h: 90, openOn: 'ebb' },
        { x: 852, y: 480, w: 18, h: 90, openOn: 'flood' }
      ],
      strokes: [
        linePoints(560, 210, 680, 210, 4, { tideReq: 'ebb' }),
        linePoints(560, 210, 560, 490, 5, { tideReq: 'ebb' }),
        linePoints(910, 210, 1030, 210, 4, { tideReq: 'flood' }),
        linePoints(1030, 210, 1030, 490, 5, { tideReq: 'flood' })
      ]
    },
    {
      level: 2,
      phase: 3,
      name: 'Counter-Current Arch',
      hint: 'Steer gently against the shifting Ebb/Flood current while tracing the dual-lane vault.',
      defaultScale: 2.0,
      availableScales: [2.0],
      hitRadius: 22,
      splitLaneLabel: true,
      tide: { enabled: true, period: 9.5, carriageAmpX: 38, driftAmpX: 22, driftAmpY: 12 },
      plaster: {
        drainRate: 2.15,
        droplets: [{ x: 795, y: 360, restore: 16 }]
      },
      obstacles: [
        { type: 'beam', x: 640, y: 345, w: 90, h: 18 },
        { type: 'beam', x: 860, y: 345, w: 90, h: 18 }
      ],
      strokes: [
        arcPoints(625, 290, 95, 95, Math.PI, 0, 6, { tideReq: 'ebb' }),
        arcPoints(965, 290, 95, 95, Math.PI, 0, 6, { tideReq: 'flood' }),
        linePoints(625, 440, 965, 440, 6)
      ]
    },
    {
      level: 2,
      phase: 4,
      name: 'Dual-Ratio Split Lanes',
      hint: 'Combine 1.5x inner lane and 2.5x outer lane while timing Ebb and Flood reversals!',
      defaultScale: 1.5,
      availableScales: [1.5, 2.5],
      hitRadius: 22,
      splitLaneLabel: true,
      tide: { enabled: true, period: 9.5, carriageAmpX: 26, driftAmpX: 16 },
      plaster: {
        drainRate: 2.2,
        droplets: [{ x: 795, y: 495, restore: 18 }]
      },
      obstacles: [
        { type: 'beam', x: 785, y: 170, w: 20, h: 140 }
      ],
      strokes: [
        linePoints(660, 240, 660, 440, 5, { scaleReq: 1.5, tideReq: 'ebb', showBadge: true }),
        linePoints(930, 240, 930, 440, 5, { scaleReq: 1.5, tideReq: 'flood', showBadge: true }),
        linePoints(510, 200, 510, 480, 5, { scaleReq: 2.5, tideReq: 'ebb', showBadge: true }),
        linePoints(1080, 200, 1080, 480, 5, { scaleReq: 2.5, tideReq: 'flood', showBadge: true })
      ]
    }
  ];

  root.Fresco = root.Fresco || {};
  root.Fresco.Levels = root.Fresco.Levels || {};
  root.Fresco.Levels[2] = LEVEL_2;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LEVEL_2;
  }
})(typeof window !== 'undefined' ? window : globalThis);
