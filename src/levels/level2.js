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
        arcPoints(625, 290, 95, 95, Math.PI, Math.PI * 2, 6, { tideReq: 'ebb' }),
        arcPoints(965, 290, 95, 95, Math.PI, Math.PI * 2, 6, { tideReq: 'flood' }),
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
    },
    {
      level: 2,
      phase: 5,
      name: 'Rapid Tide Gates',
      hint: 'Pass through alternating EBB and FLOOD gates before the plaster sets!',
      defaultScale: 2.0,
      availableScales: [2.0, 2.5],
      hitRadius: 21,
      splitLaneLabel: true,
      tide: { enabled: true, period: 8.5, carriageAmpX: 30, driftAmpX: 18 },
      plaster: {
        drainRate: 2.3,
        droplets: [
          { x: 645, y: 360, restore: 15 },
          { x: 945, y: 360, restore: 15 }
        ]
      },
      gates: [
        { x: 695, y: 210, w: 18, h: 120, openOn: 'ebb' },
        { x: 877, y: 390, w: 18, h: 120, openOn: 'flood' }
      ],
      obstacles: [
        { type: 'beam', x: 785, y: 280, w: 20, h: 160 }
      ],
      strokes: [
        linePoints(555, 220, 670, 220, 4, { scaleReq: 2.0, tideReq: 'ebb' }),
        linePoints(555, 220, 555, 490, 5, { scaleReq: 2.0 }),
        linePoints(920, 500, 1035, 500, 4, { scaleReq: 2.5, tideReq: 'flood', showBadge: true }),
        linePoints(1035, 220, 1035, 500, 5, { scaleReq: 2.5 })
      ]
    },
    {
      level: 2,
      phase: 6,
      name: 'Venetian Canal Vault',
      hint: 'Tighter plaster drying! Complete both split-lane vault ribs across Ebb and Flood.',
      defaultScale: 2.0,
      availableScales: [2.0, 3.0],
      hitRadius: 21,
      splitLaneLabel: true,
      tide: { enabled: true, period: 8.0, carriageAmpX: 34, driftAmpX: 20, driftAmpY: 10 },
      plaster: {
        drainRate: 2.4,
        droplets: [{ x: 795, y: 220, restore: 18 }]
      },
      obstacles: [
        { type: 'beam', x: 745, y: 325, w: 100, h: 20 },
        { type: 'moving_beam', x: 745, y: 455, w: 100, h: 18, ampX: 80, speed: 1.5 }
      ],
      strokes: [
        arcPoints(620, 360, 100, 130, Math.PI * 0.85, Math.PI * 1.9, 6, { scaleReq: 2.0, tideReq: 'ebb', showBadge: true }),
        arcPoints(970, 360, 100, 130, Math.PI * 1.1, Math.PI * 2.15, 6, { scaleReq: 2.0, tideReq: 'flood', showBadge: true }),
        linePoints(515, 190, 1075, 190, 7, { scaleReq: 3.0, showBadge: true })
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
