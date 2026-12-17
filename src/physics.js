(function (root) {
  'use strict';

  const Engine = root.Fresco ? root.Fresco.Engine : require('./engine.js');
  const { WALL } = Engine.CONSTANTS;

  function circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Engine.clamp(cx, rx, rx + rw);
    const closestY = Engine.clamp(cy, ry, ry + rh);
    const dx = cx - closestX;
    const dy = cy - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq >= r * r) return null;

    const d = Math.sqrt(distSq);
    if (d > 0.0001) {
      return {
        nx: dx / d,
        ny: dy / d,
        penetration: r - d,
        hitX: closestX,
        hitY: closestY
      };
    }

    // Center inside rectangle: push out along shallowest axis
    const leftPen = cx - rx;
    const rightPen = rx + rw - cx;
    const topPen = cy - ry;
    const botPen = ry + rh - cy;
    const minPen = Math.min(leftPen, rightPen, topPen, botPen);
    if (minPen === leftPen) return { nx: -1, ny: 0, penetration: r + leftPen, hitX: rx, hitY: cy };
    if (minPen === rightPen) return { nx: 1, ny: 0, penetration: r + rightPen, hitX: rx + rw, hitY: cy };
    if (minPen === topPen) return { nx: 0, ny: -1, penetration: r + topPen, hitX: cx, hitY: ry };
    return { nx: 0, ny: 1, penetration: r + botPen, hitX: cx, hitY: ry + rh };
  }

  function updateObstacles(state, dt) {
    const t = state.stats.elapsed;
    for (let i = 0; i < state.obstacles.length; i++) {
      const ob = state.obstacles[i];
      if (ob.type === 'moving_beam') {
        const s = Math.sin(t * (ob.speed || 1.4) + (ob.phase || 0));
        ob.x = ob.baseX + (ob.ampX || 0) * s;
        ob.y = ob.baseY + (ob.ampY || 0) * s;
      } else if (ob.type === 'pendulum') {
        const angle = Math.sin(t * (ob.speed || 1.8) + (ob.phase || 0)) * (ob.maxAngle || 0.65);
        ob.bobX = ob.pivotX + Math.sin(angle) * ob.length;
        ob.bobY = ob.pivotY + Math.cos(angle) * ob.length;
      }
    }
  }

  function stepNibPhysics(state, targetNib, dt, callbacks) {
    const nib = state.nib;
    if (nib.stunTimer > 0) {
      nib.stunTimer = Math.max(0, nib.stunTimer - dt);
    }

    // Spring-damper toward target pantograph projection
    const stiffness = nib.stunTimer > 0 ? 48 : 185;
    const damping = 20;

    const ax = (targetNib.x - nib.x) * stiffness - nib.vx * damping;
    const ay = (targetNib.y - nib.y) * stiffness - nib.vy * damping;

    nib.vx += ax * dt;
    nib.vy += ay * dt;

    // Add surge current lane velocity if inside a surge zone
    if (state.phaseData && state.phaseData.surgeZones) {
      for (let i = 0; i < state.phaseData.surgeZones.length; i++) {
        const sz = state.phaseData.surgeZones[i];
        if (nib.x >= sz.x && nib.x <= sz.x + sz.w && nib.y >= sz.y && nib.y <= sz.y + sz.h) {
          const dir = state.tide.enabled ? state.tide.direction : 1;
          nib.vx += sz.fx * dir * dt * 2.2;
          nib.vy += sz.fy * dir * dt * 2.2;
        }
      }
    }

    nib.x += nib.vx * dt;
    nib.y += nib.vy * dt;

    // Clamp to Giant Wall bounds
    const pad = nib.radius + 4;
    if (nib.x < WALL.x + pad) { nib.x = WALL.x + pad; nib.vx = Math.max(0, nib.vx); }
    if (nib.x > WALL.x + WALL.w - pad) { nib.x = WALL.x + WALL.w - pad; nib.vx = Math.min(0, nib.vx); }
    if (nib.y < WALL.y + pad) { nib.y = WALL.y + pad; nib.vy = Math.max(0, nib.vy); }
    if (nib.y > WALL.y + WALL.h - pad) { nib.y = WALL.y + WALL.h - pad; nib.vy = Math.min(0, nib.vy); }

    // Record smooth fresco brush trail
    if (nib.trail.length === 0 || Engine.dist(nib.x, nib.y, nib.trail[nib.trail.length - 1].x, nib.trail[nib.trail.length - 1].y) > 4) {
      nib.trail.push({ x: nib.x, y: nib.y, life: 0.75 });
      if (nib.trail.length > 42) nib.trail.shift();
    }
    for (let i = nib.trail.length - 1; i >= 0; i--) {
      nib.trail[i].life -= dt;
      if (nib.trail[i].life <= 0) nib.trail.splice(i, 1);
    }

    // Sprite collision vs Obstacles (Beams, Closed Tide Gates, Pendulums)
    const collideRect = (rx, ry, rw, rh, penalty, label) => {
      const hit = circleIntersectsRect(nib.x, nib.y, nib.radius, rx, ry, rw, rh);
      if (hit) {
        nib.x += hit.nx * hit.penetration;
        nib.y += hit.ny * hit.penetration;
        const vn = nib.vx * hit.nx + nib.vy * hit.ny;
        if (vn < 0) {
          nib.vx -= 1.65 * vn * hit.nx;
          nib.vy -= 1.65 * vn * hit.ny;
        }
        if (nib.stunTimer <= 0) {
          nib.stunTimer = 0.28;
          state.stats.collisions += 1;
          state.plaster.moisture = Math.max(0, state.plaster.moisture - (penalty || 4));
          for (let k = 0; k < 8; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 40 + Math.random() * 80;
            Engine.spawnParticle(state, hit.hitX, hit.hitY, Math.cos(ang) * spd, Math.sin(ang) * spd, '#e8dcc4', 3.5, 0.45);
          }
          if (label) {
            Engine.spawnFloatingText(state, nib.x, nib.y - 16, label, '#ff8f70');
          }
          if (callbacks && callbacks.onCollision) callbacks.onCollision();
        }
      }
    };

    for (let i = 0; i < state.obstacles.length; i++) {
      const ob = state.obstacles[i];
      if (ob.type === 'beam' || ob.type === 'moving_beam') {
        collideRect(ob.x, ob.y, ob.w, ob.h, 4, '-4% Plaster');
      } else if (ob.type === 'pendulum') {
        const dx = nib.x - ob.bobX;
        const dy = nib.y - ob.bobY;
        const minD = nib.radius + (ob.bobRadius || 16);
        const d = Math.hypot(dx, dy);
        if (d < minD && d > 0.001) {
          const nx = dx / d;
          const ny = dy / d;
          nib.x += nx * (minD - d);
          nib.y += ny * (minD - d);
          nib.vx = nx * 160;
          nib.vy = ny * 160;
          if (nib.stunTimer <= 0) {
            nib.stunTimer = 0.3;
            state.stats.collisions += 1;
            state.plaster.moisture = Math.max(0, state.plaster.moisture - 5);
            Engine.spawnFloatingText(state, nib.x, nib.y - 16, 'Plumb Hit! -5%', '#ff8f70');
            if (callbacks && callbacks.onCollision) callbacks.onCollision();
          }
        }
      }
    }

    // Closed tide gates act as physical barriers until matching Ebb/Flood interval
    for (let i = 0; i < state.gates.length; i++) {
      const g = state.gates[i];
      const isOpen =
        (g.openOn === 'ebb' && state.tide.direction < 0) ||
        (g.openOn === 'flood' && state.tide.direction > 0);
      g.isOpen = isOpen;
      if (!isOpen) {
        collideRect(g.x, g.y, g.w, g.h, 3, g.openOn === 'ebb' ? 'Opens on EBB' : 'Opens on FLOOD');
      }
    }

    // Hardened plaster crust circle collisions
    for (let i = 0; i < state.plaster.crusts.length; i++) {
      const c = state.plaster.crusts[i];
      const d = Engine.dist(nib.x, nib.y, c.x, c.y);
      const minD = nib.radius + c.radius;
      if (d < minD && d > 0.001) {
        const nx = (nib.x - c.x) / d;
        const ny = (nib.y - c.y) / d;
        nib.x += nx * (minD - d);
        nib.y += ny * (minD - d);
        nib.vx += nx * 110;
        nib.vy += ny * 110;
        if (nib.stunTimer <= 0) {
          nib.stunTimer = 0.25;
          state.stats.collisions += 1;
          state.plaster.moisture = Math.max(0, state.plaster.moisture - 4);
          Engine.spawnFloatingText(state, nib.x, nib.y - 14, 'Dry Crust! -4%', '#f5b971');
          if (callbacks && callbacks.onCollision) callbacks.onCollision();
        }
      }
    }

    // Collect wet lime droplets
    for (let i = state.plaster.droplets.length - 1; i >= 0; i--) {
      const drop = state.plaster.droplets[i];
      if (!drop.collected && Engine.dist(nib.x, nib.y, drop.x, drop.y) <= nib.radius + 14) {
        drop.collected = true;
        state.plaster.moisture = Math.min(state.plaster.maxMoisture, state.plaster.moisture + (drop.restore || 18));
        for (let k = 0; k < 10; k++) {
          const ang = Math.random() * Math.PI * 2;
          Engine.spawnParticle(state, drop.x, drop.y, Math.cos(ang) * 70, Math.sin(ang) * 70, '#7de3f4', 4, 0.55);
        }
        Engine.spawnFloatingText(state, drop.x, drop.y - 14, '+' + (drop.restore || 18) + '% Moisture', '#7de3f4');
        if (callbacks && callbacks.onDroplet) callbacks.onDroplet();
      }
    }

    // Check Mosaic Target Nodes
    const hitRadius = (state.phaseData && state.phaseData.hitRadius) || 22;
    for (let i = 0; i < state.nodes.length; i++) {
      const node = state.nodes[i];
      if (node.completed) continue;

      // Optional lane tide gate lock
      if (node.tideReq === 'ebb' && state.tide.direction >= 0) continue;
      if (node.tideReq === 'flood' && state.tide.direction <= 0) continue;

      const d = Engine.dist(nib.x, nib.y, node.x, node.y);
      if (d <= hitRadius) {
        node.completed = true;
        node.completedAt = state.stats.elapsed;
        state.stats.completedCount += 1;
        for (let k = 0; k < 12; k++) {
          const ang = (Math.PI * 2 * k) / 12;
          const spd = 45 + Math.random() * 55;
          Engine.spawnParticle(state, node.x, node.y, Math.cos(ang) * spd, Math.sin(ang) * spd, '#ffd86b', 3.5, 0.55);
        }
        if (callbacks && callbacks.onNodeComplete) callbacks.onNodeComplete(node);
      }
    }
  }

  const Physics = {
    circleIntersectsRect,
    updateObstacles,
    stepNibPhysics
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.Physics = Physics;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Physics;
  }
})(typeof window !== 'undefined' ? window : globalThis);
