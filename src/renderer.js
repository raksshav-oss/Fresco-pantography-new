(function (root) {
  'use strict';

  const Engine = root.Fresco ? root.Fresco.Engine : require('./engine.js');
  const { WIDTH, HEIGHT, DESK, WALL, CANAL } = Engine.CONSTANTS;

  const SCALE_COLORS = {
    1.5: '#2d936c',
    2.0: '#c78c28',
    2.5: '#2874a6',
    3.0: '#b03a2e'
  };

  function scaleColor(scale) {
    return SCALE_COLORS[scale] || '#c78c28';
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderBackdrop(ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    bgGrad.addColorStop(0, '#2a2019');
    bgGrad.addColorStop(1, '#17110d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle Renaissance workshop timber rafters
    ctx.strokeStyle = 'rgba(255, 224, 170, 0.04)';
    ctx.lineWidth = 2;
    for (let x = 60; x < WIDTH; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }
  }

  function renderBlueprintDesk(ctx, state) {
    // Oak drafting frame
    ctx.fillStyle = '#4a3322';
    drawRoundedRect(ctx, DESK.x - 10, DESK.y - 10, DESK.w + 20, DESK.h + 20, 10);
    ctx.fill();
    ctx.strokeStyle = '#b88b4a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Parchment sheet
    const pGrad = ctx.createLinearGradient(DESK.x, DESK.y, DESK.x + DESK.w, DESK.y + DESK.h);
    pGrad.addColorStop(0, '#f7ecd3');
    pGrad.addColorStop(1, '#ead8b2');
    ctx.fillStyle = pGrad;
    drawRoundedRect(ctx, DESK.x, DESK.y, DESK.w, DESK.h, 6);
    ctx.fill();

    // Drafting grid
    ctx.save();
    ctx.beginPath();
    ctx.rect(DESK.x, DESK.y, DESK.w, DESK.h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(130, 98, 56, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = DESK.x + 20; gx < DESK.x + DESK.w; gx += 20) {
      ctx.beginPath();
      ctx.moveTo(gx, DESK.y);
      ctx.lineTo(gx, DESK.y + DESK.h);
      ctx.stroke();
    }
    for (let gy = DESK.y + 20; gy < DESK.y + DESK.h; gy += 20) {
      ctx.beginPath();
      ctx.moveTo(DESK.x, gy);
      ctx.lineTo(DESK.x + DESK.w, gy);
      ctx.stroke();
    }

    // Center crosshairs
    ctx.strokeStyle = 'rgba(130, 98, 56, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(DESK.cx, DESK.y + 10);
    ctx.lineTo(DESK.cx, DESK.y + DESK.h - 10);
    ctx.moveTo(DESK.x + 10, DESK.cy);
    ctx.lineTo(DESK.x + DESK.w - 10, DESK.cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Blueprint label
    ctx.fillStyle = '#6f5232';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('MINIATURE BLUEPRINT DESK', DESK.x + 12, DESK.y + 20);

    if (state.pantograph.mirror) {
      ctx.fillStyle = '#7d3c98';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('MIRROR INVERT (M)', DESK.x + DESK.w - 12, DESK.y + 20);
      ctx.strokeStyle = 'rgba(142, 68, 173, 0.35)';
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(DESK.x + 10, DESK.cy);
      ctx.lineTo(DESK.x + DESK.w - 10, DESK.cy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw miniature blueprint guide paths
    for (let pIdx = 0; pIdx < state.paths.length; pIdx++) {
      const pathIds = state.paths[pIdx];
      if (pathIds.length < 2) continue;
      for (let k = 0; k < pathIds.length - 1; k++) {
        const a = state.nodes[pathIds[k]];
        const b = state.nodes[pathIds[k + 1]];
        if (!a || !b) continue;
        const done = a.completed && b.completed;
        ctx.strokeStyle = done ? '#2e8b57' : scaleColor(a.scaleReq || 2.0);
        ctx.lineWidth = done ? 3.5 : 2.2;
        ctx.globalAlpha = done ? 0.9 : 0.72;
        ctx.beginPath();
        ctx.moveTo(a.bpX, a.bpY);
        ctx.lineTo(b.bpX, b.bpY);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Draw miniature blueprint nodes
    for (let i = 0; i < state.nodes.length; i++) {
      const n = state.nodes[i];
      ctx.beginPath();
      ctx.arc(n.bpX, n.bpY, n.completed ? 4.5 : 5.5, 0, Math.PI * 2);
      if (n.completed) {
        ctx.fillStyle = '#2e8b57';
        ctx.fill();
      } else {
        ctx.fillStyle = '#fff9eb';
        ctx.fill();
        ctx.strokeStyle = scaleColor(n.scaleReq || 2.0);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (n.mirrorReq && !n.completed) {
        ctx.fillStyle = '#8e44ad';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('M', n.bpX, n.bpY - 8);
      }
    }

    // Stylus marker on desk
    const sx = state.stylus.x;
    const sy = state.stylus.y;
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212, 160, 56, 0.25)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#c88a28';
    ctx.fill();
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  function renderDomeWall(ctx, state) {
    // Limestone arch frame around wall
    ctx.fillStyle = '#5c4b3b';
    drawRoundedRect(ctx, WALL.x - 10, WALL.y - 10, WALL.w + 20, WALL.h + 20, 12);
    ctx.fill();
    ctx.strokeStyle = '#b88b4a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Wet lime plaster base
    const wGrad = ctx.createRadialGradient(WALL.cx, WALL.cy, 60, WALL.cx, WALL.cy, 460);
    wGrad.addColorStop(0, '#f4ebd7');
    wGrad.addColorStop(0.75, '#e5d4b5');
    wGrad.addColorStop(1, '#cfba94');
    ctx.fillStyle = wGrad;
    drawRoundedRect(ctx, WALL.x, WALL.y, WALL.w, WALL.h, 8);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.rect(WALL.x, WALL.y, WALL.w, WALL.h);
    ctx.clip();

    // Faint dome ribs architecture background
    ctx.strokeStyle = 'rgba(135, 105, 68, 0.14)';
    ctx.lineWidth = 2;
    for (let r = 120; r <= 360; r += 80) {
      ctx.beginPath();
      ctx.arc(WALL.cx, WALL.cy + 40, r, Math.PI, 0);
      ctx.stroke();
    }

    // Surge current lanes (Level 4+)
    if (state.phaseData && state.phaseData.surgeZones) {
      const dir = state.tide.enabled ? state.tide.direction : 1;
      for (let i = 0; i < state.phaseData.surgeZones.length; i++) {
        const sz = state.phaseData.surgeZones[i];
        ctx.fillStyle = 'rgba(52, 152, 219, 0.13)';
        ctx.fillRect(sz.x, sz.y, sz.w, sz.h);
        ctx.strokeStyle = 'rgba(41, 128, 185, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sz.x, sz.y, sz.w, sz.h);

        ctx.fillStyle = 'rgba(41, 128, 185, 0.5)';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        const arrow = dir * sz.fx >= 0 ? '>>>' : '<<<';
        ctx.fillText('SURGE ' + arrow, sz.x + sz.w / 2, sz.y + sz.h / 2 + 5);
      }
    }

    // Split lane divider hint if phase has lane gates
    if (state.phaseData && state.phaseData.splitLaneLabel) {
      ctx.strokeStyle = 'rgba(92, 72, 48, 0.25)';
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(WALL.cx, WALL.y + 20);
      ctx.lineTo(WALL.cx, WALL.y + WALL.h - 20);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Sinopia underdrawing & completed fresco mosaic paths
    for (let pIdx = 0; pIdx < state.paths.length; pIdx++) {
      const pathIds = state.paths[pIdx];
      if (pathIds.length < 2) continue;
      for (let k = 0; k < pathIds.length - 1; k++) {
        const a = state.nodes[pathIds[k]];
        const b = state.nodes[pathIds[k + 1]];
        if (!a || !b) continue;
        const done = a.completed && b.completed;
        if (done) {
          // Gold-rimmed lapis fresco line
          ctx.strokeStyle = '#d4a028';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = '#1f5b9c';
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(138, 72, 45, 0.42)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }

    // Creeping plaster crusts
    for (let i = 0; i < state.plaster.crusts.length; i++) {
      const c = state.plaster.crusts[i];
      // Show subtle max-expansion warning ring
      if (c.radius < c.maxRadius - 1) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.maxRadius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(139, 119, 87, 0.28)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(202, 187, 158, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#8b7757';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Cracks inside crust
      ctx.strokeStyle = 'rgba(92, 74, 48, 0.45)';
      ctx.lineWidth = 1.3;
      for (let a = 0; a < 4; a++) {
        const ang = a * 1.57 + 0.4;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(ang) * c.radius * 0.8, c.y + Math.sin(ang) * c.radius * 0.8);
        ctx.stroke();
      }
    }

    // Scaffold obstacles & pendulums
    for (let i = 0; i < state.obstacles.length; i++) {
      const ob = state.obstacles[i];
      if (ob.type === 'beam' || ob.type === 'moving_beam') {
        ctx.fillStyle = ob.type === 'moving_beam' ? '#7b4926' : '#5e391e';
        drawRoundedRect(ctx, ob.x, ob.y, ob.w, ob.h, 4);
        ctx.fill();
        ctx.strokeStyle = '#361f0f';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Timber grain rivets
        ctx.fillStyle = '#c89b54';
        ctx.beginPath();
        ctx.arc(ob.x + 7, ob.y + ob.h / 2, 2.5, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.w - 7, ob.y + ob.h / 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.type === 'pendulum') {
        ctx.strokeStyle = '#5c4028';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ob.pivotX, ob.pivotY);
        ctx.lineTo(ob.bobX, ob.bobY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ob.pivotX, ob.pivotY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#b88b4a';
        ctx.fill();

        const r = ob.bobRadius || 16;
        const bGrad = ctx.createRadialGradient(ob.bobX - 4, ob.bobY - 4, 2, ob.bobX, ob.bobY, r);
        bGrad.addColorStop(0, '#f7d58b');
        bGrad.addColorStop(1, '#8c5f20');
        ctx.beginPath();
        ctx.arc(ob.bobX, ob.bobY, r, 0, Math.PI * 2);
        ctx.fillStyle = bGrad;
        ctx.fill();
        ctx.strokeStyle = '#472d0b';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Ebb/Flood Tide Gates
    for (let i = 0; i < state.gates.length; i++) {
      const g = state.gates[i];
      if (g.isOpen) {
        ctx.strokeStyle = g.openOn === 'ebb' ? 'rgba(52, 152, 219, 0.35)' : 'rgba(230, 126, 34, 0.35)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x, g.y, g.w, g.h);
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = g.openOn === 'ebb' ? 'rgba(41, 128, 185, 0.78)' : 'rgba(211, 84, 0, 0.78)';
        drawRoundedRect(ctx, g.x, g.y, g.w, g.h, 4);
        ctx.fill();
        ctx.strokeStyle = '#24180c';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(g.openOn.toUpperCase(), g.x + g.w / 2, g.y + g.h / 2 + 4);
      }
    }

    // Wet Lime Moisture Droplets
    const t = state.stats.elapsed;
    for (let i = 0; i < state.plaster.droplets.length; i++) {
      const d = state.plaster.droplets[i];
      if (d.collected) continue;
      const by = d.y + Math.sin(t * 3 + d.bobOffset) * 4;
      ctx.beginPath();
      ctx.arc(d.x, by, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#53c8e6';
      ctx.fill();
      ctx.strokeStyle = '#1d6f8a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(d.x - 3, by - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wall Mosaic Target Nodes
    for (let i = 0; i < state.nodes.length; i++) {
      const n = state.nodes[i];
      if (n.completed) {
        // Gleaming lapis & gold tessera
        ctx.fillStyle = '#e5b84b';
        ctx.fillRect(n.x - 7, n.y - 7, 14, 14);
        ctx.fillStyle = '#2466ad';
        ctx.fillRect(n.x - 4, n.y - 4, 8, 8);
      } else {
        const lockedByTide =
          (n.tideReq === 'ebb' && state.tide.direction >= 0) ||
          (n.tideReq === 'flood' && state.tide.direction <= 0);
        const pulse = 1 + Math.sin(t * 4 + i * 0.6) * 0.12;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 12 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = lockedByTide ? 'rgba(130, 120, 105, 0.35)' : 'rgba(255, 248, 225, 0.9)';
        ctx.fill();
        ctx.strokeStyle = lockedByTide ? '#7f786c' : scaleColor(n.scaleReq || 2.0);
        ctx.lineWidth = 3;
        ctx.stroke();

        // Scale tag on first node of a scale group or if different from active scale
        if (n.showBadge || (n.scaleReq && Math.abs(n.scaleReq - state.pantograph.targetScale) > 0.05)) {
          ctx.fillStyle = scaleColor(n.scaleReq || 2.0);
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText((n.scaleReq || 2.0).toFixed(1) + 'x', n.x, n.y - 16);
        }
        if (n.tideReq) {
          ctx.fillStyle = n.tideReq === 'ebb' ? '#2471a3' : '#ca6f1e';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(n.tideReq.toUpperCase(), n.x, n.y + 23);
        }
      }
    }

    // Nib wet pigment trail
    const trail = state.nib.trail;
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      ctx.strokeStyle = 'rgba(218, 165, 32, ' + Math.max(0, b.life * 0.7) + ')';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Drying lime plaster edge vignette (stronger as moisture drops)
    const dryRatio = 1 - state.plaster.moisture / state.plaster.maxMoisture;
    if (dryRatio > 0.25) {
      const alpha = Engine.clamp((dryRatio - 0.25) * 0.75, 0, 0.55);
      const crustGrad = ctx.createRadialGradient(WALL.cx, WALL.cy, 210 * (1 - dryRatio * 0.45), WALL.cx, WALL.cy, 440);
      crustGrad.addColorStop(0, 'rgba(220, 206, 178, 0)');
      crustGrad.addColorStop(1, 'rgba(182, 164, 132, ' + alpha.toFixed(3) + ')');
      ctx.fillStyle = crustGrad;
      ctx.fillRect(WALL.x, WALL.y, WALL.w, WALL.h);
    }

    // Hardening warning pulse border
    if (state.plaster.moisture < 28 && state.screen === 'playing') {
      const pulseAlpha = 0.25 + 0.25 * Math.sin(state.plaster.warningPulse);
      ctx.strokeStyle = 'rgba(225, 70, 50, ' + pulseAlpha.toFixed(2) + ')';
      ctx.lineWidth = 10;
      ctx.strokeRect(WALL.x + 5, WALL.y + 5, WALL.w - 10, WALL.h - 10);
    }

    ctx.restore();
  }

  function renderPantographLinkage(ctx, state) {
    const p = state.pantograph;
    if (!p.joints) return;
    const { anchor, leftElbow, rightElbow, collarTop, collarBot } = p.joints;
    const sx = state.stylus.x;
    const sy = state.stylus.y;
    const nx = state.nib.x;
    const ny = state.nib.y;

    ctx.save();
    // Brass rail between desk and wall
    ctx.strokeStyle = '#6f5331';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(anchor.x, DESK.y + 16);
    ctx.lineTo(anchor.x, DESK.y + DESK.h - 16);
    ctx.stroke();

    // Secondary parallel stabilization bars
    ctx.strokeStyle = 'rgba(165, 124, 62, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(collarTop.x, collarTop.y);
    ctx.lineTo(leftElbow.x, leftElbow.y);
    ctx.moveTo(collarBot.x, collarBot.y);
    ctx.lineTo(rightElbow.x, rightElbow.y);
    ctx.stroke();

    // Main articulated brass pantograph arms (shadow + highlight)
    const drawArm = (x1, y1, x2, y2, w) => {
      ctx.strokeStyle = 'rgba(0,0,0,0.32)';
      ctx.lineWidth = w + 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 3);
      ctx.lineTo(x2, y2 + 3);
      ctx.stroke();

      ctx.strokeStyle = p.mirror ? '#9c6ade' : '#d6a449';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    drawArm(sx, sy, leftElbow.x, leftElbow.y, 5);
    drawArm(leftElbow.x, leftElbow.y, anchor.x, anchor.y, 6);
    drawArm(anchor.x, anchor.y, rightElbow.x, rightElbow.y, 7);
    drawArm(rightElbow.x, rightElbow.y, nx, ny, 6);

    // Brass rivets at joints
    const rivets = [leftElbow, anchor, rightElbow, collarTop, collarBot];
    for (let i = 0; i < rivets.length; i++) {
      const r = rivets[i];
      ctx.beginPath();
      ctx.arc(r.x, r.y, i === 1 ? 9 : 6, 0, Math.PI * 2);
      ctx.fillStyle = i === 1 ? '#e5b84b' : '#b88635';
      ctx.fill();
      ctx.strokeStyle = '#3b240c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Giant Fresco Brush / Mosaic Nib on Wall
    ctx.beginPath();
    ctx.arc(nx, ny, state.nib.radius + 5, 0, Math.PI * 2);
    ctx.fillStyle = state.nib.stunTimer > 0 ? 'rgba(235, 80, 60, 0.35)' : 'rgba(229, 184, 75, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(nx, ny, state.nib.radius, 0, Math.PI * 2);
    ctx.fillStyle = state.nib.stunTimer > 0 ? '#e74c3c' : '#2466ad';
    ctx.fill();
    ctx.strokeStyle = '#ffd86b';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
  }

  function renderTideCanal(ctx, state) {
    const t = state.tide;
    ctx.save();
    drawRoundedRect(ctx, CANAL.x, CANAL.y, CANAL.w, CANAL.h, 8);
    ctx.fillStyle = '#18374a';
    ctx.fill();
    ctx.strokeStyle = '#8b6a3b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.clip();

    // Animated Venetian canal waves
    const speed = t.enabled ? t.direction * (1.5 + Math.abs(t.strength) * 2.5) : 0.3;
    const waveShift = state.stats.elapsed * 42 * speed;

    ctx.strokeStyle = t.enabled ? (t.direction > 0 ? '#5ec2e6' : '#4ca4d8') : 'rgba(110, 175, 205, 0.4)';
    ctx.lineWidth = 2.5;
    for (let row = 0; row < 2; row++) {
      const baseY = CANAL.y + 24 + row * 18;
      ctx.beginPath();
      for (let x = CANAL.x; x <= CANAL.x + CANAL.w; x += 14) {
        const y = baseY + Math.sin((x - waveShift) * 0.045 + row) * 4;
        if (x === CANAL.x) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Floating counterweight pontoon linked to tide carriage
    const pontoonX = CANAL.x + CANAL.w / 2 + t.carriageOffsetX * 1.4;
    const pontoonY = CANAL.y + 30 + Math.sin(state.stats.elapsed * 3) * 2;
    ctx.fillStyle = '#7c532d';
    drawRoundedRect(ctx, pontoonX - 36, pontoonY, 72, 22, 5);
    ctx.fill();
    ctx.strokeStyle = '#d4a450';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Canal status label
    ctx.fillStyle = '#e7f6fc';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    const tideTxt = !t.enabled
      ? 'CANAL TIDE: CALM (Guided Practice)'
      : t.direction > 0
      ? 'CANAL CURRENT: FLOOD  >>>  (Pushing East)'
      : 'CANAL CURRENT: EBB    <<<  (Pulling West)';
    ctx.fillText(tideTxt, CANAL.x + 16, CANAL.y + 21);

    // Tide cycle progress bar
    if (t.enabled) {
      const barW = 180;
      const barX = CANAL.x + CANAL.w - barW - 18;
      const barY = CANAL.y + 12;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(barX, barY, barW, 10);
      const fillW = t.phase * barW;
      ctx.fillStyle = t.direction > 0 ? '#f39c12' : '#3498db';
      ctx.fillRect(barX, barY, fillW, 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.strokeRect(barX, barY, barW, 10);
    }

    ctx.restore();
  }

  function renderParticles(ctx, state) {
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      ctx.globalAlpha = Engine.clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      ctx.globalAlpha = Engine.clamp(ft.life / ft.maxLife, 0, 1);
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  function renderScene(ctx, state) {
    renderBackdrop(ctx);
    renderBlueprintDesk(ctx, state);
    renderDomeWall(ctx, state);
    renderTideCanal(ctx, state);
    renderPantographLinkage(ctx, state);
    renderParticles(ctx, state);
  }

  const Renderer = {
    SCALE_COLORS,
    scaleColor,
    drawRoundedRect,
    renderScene
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.Renderer = Renderer;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
  }
})(typeof window !== 'undefined' ? window : globalThis);
