'use strict';

const assert = require('assert');
const Engine = require('../src/engine.js');
const Pantograph = require('../src/pantograph.js');
const Physics = require('../src/physics.js');
const Tides = require('../src/tides.js');
const Plaster = require('../src/plaster.js');
const LevelSchema = require('../src/levels/schema.js');
const LevelRegistry = require('../src/levels/index.js');

const { DESK, WALL } = Engine.CONSTANTS;

// 1. Verify Pantograph Kinematics Round-Trip
for (const scale of Engine.CONSTANTS.SCALES) {
  for (const mirror of [false, true]) {
    const wx = WALL.cx + 120;
    const wy = WALL.cy - 90;
    const bp = Pantograph.wallToStylus(wx, wy, scale, mirror, 0, 0);
    const back = Pantograph.stylusToWall(bp.x, bp.y, scale, mirror, 0, 0);
    assert(Math.abs(back.x - wx) < 1e-6, `Round-trip X mismatch at scale ${scale}`);
    assert(Math.abs(back.y - wy) < 1e-6, `Round-trip Y mismatch at scale ${scale}`);
  }
}

// 2. Verify 5 Levels & 30 Phases
const allPhases = LevelRegistry.getAllPhases();
assert.strictEqual(allPhases.length, 30, `Expected 30 phases, got ${allPhases.length}`);

for (let lv = 0; lv < 5; lv++) {
  for (let ph = 0; ph < 6; ph++) {
    const def = LevelRegistry.getPhase(lv, ph);
    assert(def, `Missing level ${lv + 1} phase ${ph + 1}`);
    const compiled = LevelSchema.compilePhase(def);
    assert.strictEqual(compiled.level, lv + 1);
    assert.strictEqual(compiled.phase, ph + 1);
    assert.strictEqual(compiled.globalPhase, lv * 6 + ph + 1);
    assert(compiled.nodes.length >= 4, `Phase ${compiled.globalPhase} has too few nodes`);

    for (const node of compiled.nodes) {
      assert(
        node.x >= WALL.x + 20 && node.x <= WALL.x + WALL.w - 20,
        `Phase ${compiled.globalPhase} (${compiled.name}) node X=${node.x} out of WALL bounds`
      );
      assert(
        node.y >= WALL.y + 20 && node.y <= WALL.y + WALL.h - 20,
        `Phase ${compiled.globalPhase} (${compiled.name}) node Y=${node.y} out of WALL bounds`
      );
      assert(
        node.bpX >= DESK.x + DESK.pad && node.bpX <= DESK.x + DESK.w - DESK.pad,
        `Phase ${compiled.globalPhase} (${compiled.name}) bpX=${node.bpX.toFixed(1)} out of DESK bounds`
      );
      assert(
        node.bpY >= DESK.y + DESK.pad && node.bpY <= DESK.y + DESK.h - DESK.pad,
        `Phase ${compiled.globalPhase} (${compiled.name}) bpY=${node.bpY.toFixed(1)} out of DESK bounds`
      );
      assert(
        compiled.availableScales.includes(node.scaleReq),
        `Phase ${compiled.globalPhase} node scaleReq ${node.scaleReq} not in availableScales`
      );

      // Ensure static beams do not cover nodes
      for (const ob of compiled.obstacles) {
        if (ob.type === 'beam') {
          const overlap = Physics.circleIntersectsRect(node.x, node.y, 10, ob.x, ob.y, ob.w, ob.h);
          assert(!overlap, `Phase ${compiled.globalPhase} node (${node.x},${node.y}) overlaps static beam`);
        }
      }

      // Ensure max plaster crusts do not overlap nodes
      const crusts = (compiled.plaster && compiled.plaster.crusts) || [];
      for (const c of crusts) {
        const d = Engine.dist(node.x, node.y, c.x, c.y);
        assert(
          d > (c.maxRadius || 36) + 8,
          `Phase ${compiled.globalPhase} node (${node.x},${node.y}) too close to crust (${c.x},${c.y})`
        );
      }
    }
  }
}

// 3. Verify Tide Reversal, Plaster Drying, and Collision Physics Simulation
const state = Engine.createInitialState();
LevelSchema.loadPhaseIntoState(state, LevelRegistry.getPhase(1, 0)); // Level 2 Phase 1 (Ebb & Flood)
let sawFlood = false;
let sawEbb = false;
for (let step = 0; step < 300; step++) {
  Tides.updateTide(state, 0.05);
  if (state.tide.direction > 0) sawFlood = true;
  if (state.tide.direction < 0) sawEbb = true;
  Plaster.updatePlaster(state, 0.05);
}
assert(sawFlood && sawEbb, 'Expected Level 2 tide cycle to alternate between FLOOD and EBB');
assert(state.plaster.moisture < 100, 'Expected lime plaster moisture to drain over time');

// 4. Verify Circle-Rect Collision Resolution
const rectHit = Physics.circleIntersectsRect(105, 110, 12, 100, 100, 50, 20);
assert(rectHit !== null && rectHit.penetration > 0, 'Expected circle-rect collision hit');

console.log('ALL VERIFICATION CHECKS PASSED: 5 levels, 30 phases, pantograph kinematics, tides, plaster, and collisions.');
