(function (root) {
  'use strict';

  const Engine = root.Fresco ? root.Fresco.Engine : require('./engine.js');
  const Renderer = root.Fresco ? root.Fresco.Renderer : require('./renderer.js');
  const Plaster = root.Fresco ? root.Fresco.Plaster : require('./plaster.js');
  const { WIDTH, DESK } = Engine.CONSTANTS;

  function drawButton(ctx, state, id, x, y, w, h, label, opts, onClick) {
    state.buttons.push({ id, x, y, w, h, onClick });
    const hovered = state.input.hoveredBtnId === id;
    const active = opts && opts.active;
    const disabled = opts && opts.disabled;

    Renderer.drawRoundedRect(ctx, x, y, w, h, 6);
    if (disabled) {
      ctx.fillStyle = 'rgba(48, 38, 30, 0.55)';
    } else if (active) {
      ctx.fillStyle = (opts && opts.activeColor) || '#b8832c';
    } else if (hovered) {
      ctx.fillStyle = '#6c5138';
    } else {
      ctx.fillStyle = '#473424';
    }
    ctx.fill();

    ctx.strokeStyle = active ? '#ffe28a' : hovered ? '#e5b84b' : '#8b6a3b';
    ctx.lineWidth = active ? 2.2 : 1.5;
    ctx.stroke();

    ctx.fillStyle = disabled ? '#8c7a66' : '#fff6e2';
    ctx.font = (opts && opts.font) || 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
    ctx.textBaseline = 'alphabetic';
  }

  function renderHUD(ctx, state, actions) {
    state.buttons = [];
    if (state.screen === 'title') return;

    // Top HUD Ribbon
    ctx.fillStyle = 'rgba(26, 19, 14, 0.92)';
    ctx.fillRect(0, 0, WIDTH, 82);
    ctx.strokeStyle = '#9a743f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 82);
    ctx.lineTo(WIDTH, 82);
    ctx.stroke();

    const pData = state.phaseData;
    const lvNum = state.levelIndex + 1;
    const phNum = state.phaseIndex + 1;

    ctx.fillStyle = '#f5d27a';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      'Level ' + lvNum + ' · Phase ' + phNum + '/6  (#' + state.globalPhase + '/30): ' + (pData ? pData.name : ''),
      24,
      30
    );

    ctx.fillStyle = '#d9cab0';
    ctx.font = '13px Georgia, serif';
    ctx.fillText((pData && pData.hint) || 'Trace the miniature blueprint onto the dome wall.', 24, 54);

    // Mosaic Progress Bar
    const progX = 560;
    const progY = 18;
    const progW = 190;
    const ratio = state.stats.totalCount > 0 ? state.stats.completedCount / state.stats.totalCount : 0;

    ctx.fillStyle = '#e7dac2';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MOSAIC: ' + state.stats.completedCount + ' / ' + state.stats.totalCount, progX, progY + 11);

    ctx.fillStyle = '#2d2219';
    Renderer.drawRoundedRect(ctx, progX, progY + 18, progW, 14, 5);
    ctx.fill();
    if (ratio > 0) {
      ctx.fillStyle = '#2d936c';
      Renderer.drawRoundedRect(ctx, progX, progY + 18, Math.max(10, progW * ratio), 14, 5);
      ctx.fill();
    }
    ctx.strokeStyle = '#8b6a3b';
    ctx.lineWidth = 1.5;
    Renderer.drawRoundedRect(ctx, progX, progY + 18, progW, 14, 5);
    ctx.stroke();

    // Drying Lime Plaster Moisture Gauge
    const plasX = 774;
    const plasY = 18;
    const plasW = 205;
    const m = Math.ceil(state.plaster.moisture);
    const pStatus = Plaster.getPlasterStatus(state.plaster.moisture);

    ctx.fillStyle = pStatus.color;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('LIME PLASTER: ' + m + '% (' + pStatus.label + ')', plasX, plasY + 11);

    ctx.fillStyle = '#2d2219';
    Renderer.drawRoundedRect(ctx, plasX, plasY + 18, plasW, 14, 5);
    ctx.fill();
    if (state.plaster.moisture > 0) {
      ctx.fillStyle = pStatus.color;
      Renderer.drawRoundedRect(ctx, plasX, plasY + 18, Math.max(8, plasW * (state.plaster.moisture / 100)), 14, 5);
      ctx.fill();
    }
    ctx.strokeStyle = '#8b6a3b';
    Renderer.drawRoundedRect(ctx, plasX, plasY + 18, plasW, 14, 5);
    ctx.stroke();

    // Top-Right Control Buttons
    drawButton(ctx, state, 'btn_restart', 996, 18, 66, 44, 'Restart\n(R)', { font: 'bold 12px sans-serif' }, actions.onRestart);
    drawButton(ctx, state, 'btn_phases', 1068, 18, 66, 44, 'Phases', { font: 'bold 12px sans-serif' }, actions.onOpenSelector);
    drawButton(
      ctx,
      state,
      'btn_mute',
      1140,
      18,
      44,
      44,
      state.muted ? 'OFF' : 'SFX',
      { font: 'bold 11px sans-serif', active: !state.muted, activeColor: '#4c7043' },
      actions.onToggleMute
    );

    // Bottom-Left Pantograph Controls Bar under Blueprint Desk
    const barY = 632;
    ctx.fillStyle = 'rgba(32, 23, 17, 0.92)';
    Renderer.drawRoundedRect(ctx, DESK.x - 10, barY, DESK.w + 20, 72, 8);
    ctx.fill();
    ctx.strokeStyle = '#8b6a3b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e7d5b3';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('PANTOGRAPH SCALE (Keys 1-4 or Q/E):', DESK.x, barY + 18);

    const scales = Engine.CONSTANTS.SCALES;
    const allowed = state.pantograph.availableScales || [2.0];
    for (let i = 0; i < scales.length; i++) {
      const sc = scales[i];
      const isAllowed = allowed.includes(sc);
      const isActive = Math.abs(state.pantograph.targetScale - sc) < 0.05;
      drawButton(
        ctx,
        state,
        'btn_scale_' + i,
        DESK.x + i * 62,
        barY + 28,
        56,
        34,
        sc.toFixed(1) + 'x',
        {
          active: isActive,
          disabled: !isAllowed,
          activeColor: Renderer.scaleColor(sc),
          font: 'bold 12px sans-serif'
        },
        () => isAllowed && actions.onSelectScale(sc)
      );
    }

    // Mirror Toggle Button (Level 3+)
    drawButton(
      ctx,
      state,
      'btn_mirror',
      DESK.x + 252,
      barY + 28,
      70,
      34,
      state.pantograph.mirror ? 'MIRROR' : 'NORMAL',
      {
        active: state.pantograph.mirror,
        disabled: !state.pantograph.allowMirror,
        activeColor: '#7d3c98',
        font: 'bold 11px sans-serif'
      },
      () => state.pantograph.allowMirror && actions.onToggleMirror()
    );
  }

  const HUD = {
    drawButton,
    renderHUD
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.HUD = HUD;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = HUD;
  }
})(typeof window !== 'undefined' ? window : globalThis);
