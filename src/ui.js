(function (root) {
  'use strict';

  const Engine = root.Fresco ? root.Fresco.Engine : require('./engine.js');
  const Renderer = root.Fresco ? root.Fresco.Renderer : require('./renderer.js');
  const HUD = root.Fresco ? root.Fresco.HUD : require('./hud.js');
  const LevelRegistry = root.Fresco ? root.Fresco.LevelRegistry : require('./levels/index.js');
  const { WIDTH, HEIGHT } = Engine.CONSTANTS;

  function renderPanel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(28, 20, 15, 0.94)';
    Renderer.drawRoundedRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#d4a44a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function renderTitleScreen(ctx, state, actions) {
    state.buttons = [];
    ctx.fillStyle = 'rgba(18, 13, 10, 0.84)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    renderPanel(ctx, 210, 95, 780, 530);

    ctx.fillStyle = '#f5d27a';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FRESCO PANTOGRAPH', WIDTH / 2, 175);

    ctx.fillStyle = '#dfc89e';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('Renaissance Scale-Driven Physics Puzzle · 5 Levels · 30 Phases', WIDTH / 2, 212);

    ctx.strokeStyle = '#8b6a3b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(310, 236);
    ctx.lineTo(890, 236);
    ctx.stroke();

    const bullets = [
      'Trace miniature blueprints on your left oak desk to paint giant dome murals.',
      'Shift Pantograph Scale (1.5x–3.0x) and Mirror Mode (M) to reach distant vaults.',
      'Time split-lane strokes around reversing Ebb & Flood Venetian canal tides.',
      'Finish every mosaic node before the drying lime plaster hardens!'
    ];
    ctx.fillStyle = '#f4ead5';
    ctx.font = '16px Georgia, serif';
    for (let i = 0; i < bullets.length; i++) {
      ctx.fillText(bullets[i], WIDTH / 2, 282 + i * 34);
    }

    ctx.fillStyle = '#b9d9eb';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Controls: Mouse or WASD/Arrows  |  Scale: 1-4 or Q/E  |  Mirror: M  |  Restart: R', WIDTH / 2, 438);

    HUD.drawButton(ctx, state, 'title_play', 340, 480, 240, 56, 'Start Level 1 (Phase 1)', {
      active: true,
      activeColor: '#2d936c',
      font: 'bold 17px Georgia, serif'
    }, actions.onStartGame);

    HUD.drawButton(ctx, state, 'title_select', 620, 480, 240, 56, 'Select Level / Phase', {
      active: true,
      activeColor: '#8b5e2b',
      font: 'bold 17px Georgia, serif'
    }, actions.onOpenSelector);
  }

  function renderSelectorOverlay(ctx, state, actions) {
    ctx.fillStyle = 'rgba(14, 10, 8, 0.86)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    renderPanel(ctx, 130, 75, 940, 570);

    ctx.fillStyle = '#f5d27a';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Select Level & Phase (5 Levels · 30 Phases)', WIDTH / 2, 126);

    // 5 Level Tabs
    const metas = LevelRegistry.LEVEL_META;
    for (let i = 0; i < metas.length; i++) {
      const m = metas[i];
      HUD.drawButton(
        ctx,
        state,
        'sel_lvl_' + i,
        165 + i * 176,
        152,
        164,
        44,
        'Level ' + m.level,
        {
          active: state.selectorLevelTab === i,
          activeColor: '#b8832c',
          font: 'bold 15px Georgia, serif'
        },
        () => {
          state.selectorLevelTab = i;
        }
      );
    }

    const activeMeta = metas[state.selectorLevelTab];
    ctx.fillStyle = '#f4ead5';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('Level ' + activeMeta.level + ': ' + activeMeta.title, WIDTH / 2, 232);
    ctx.fillStyle = '#cbb896';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(activeMeta.subtitle, WIDTH / 2, 256);

    // 6 Phase Cards for the selected level
    for (let p = 0; p < 6; p++) {
      const col = p % 3;
      const row = Math.floor(p / 3);
      const px = 175 + col * 290;
      const py = 282 + row * 136;
      const phaseDef = LevelRegistry.getPhase(state.selectorLevelTab, p);
      const globalNum = state.selectorLevelTab * 6 + p + 1;
      const stars = (state.progress && state.progress.stars && state.progress.stars[globalNum]) || 0;
      const starStr = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';

      HUD.drawButton(
        ctx,
        state,
        'sel_phase_' + p,
        px,
        py,
        268,
        112,
        '',
        {
          active: state.levelIndex === state.selectorLevelTab && state.phaseIndex === p,
          activeColor: '#5a4326'
        },
        () => actions.onLoadPhase(state.selectorLevelTab, p)
      );

      ctx.fillStyle = '#f5d27a';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Phase ' + (p + 1) + '  (#' + globalNum + '/30)', px + 134, py + 32);

      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Georgia, serif';
      ctx.fillText(phaseDef ? phaseDef.name : '', px + 134, py + 60);

      ctx.fillStyle = stars > 0 ? '#ffd86b' : '#8a7862';
      ctx.font = '16px sans-serif';
      ctx.fillText(starStr, px + 134, py + 90);
    }

    HUD.drawButton(
      ctx,
      state,
      'sel_close',
      WIDTH / 2 - 90,
      572,
      180,
      44,
      'Resume Current',
      { active: true, activeColor: '#2d936c', font: 'bold 15px Georgia, serif' },
      actions.onCloseSelector
    );
  }

  function renderResultOverlay(ctx, state, actions) {
    ctx.fillStyle = 'rgba(14, 10, 8, 0.78)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    renderPanel(ctx, 310, 170, 580, 380);

    const won = state.screen === 'won' || state.screen === 'victory';
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#f5d27a' : '#f17865';
    ctx.font = 'bold 34px Georgia, serif';

    if (state.screen === 'victory') {
      ctx.fillText('GRAND CUPOLA MASTERED!', WIDTH / 2, 238);
      ctx.fillStyle = '#f4ead5';
      ctx.font = '17px Georgia, serif';
      ctx.fillText('You completed all 5 Levels and 30 Phases of Fresco Pantograph!', WIDTH / 2, 286);
    } else if (won) {
      ctx.fillText('FRESCO COMPLETED!', WIDTH / 2, 238);
      const stars = state.stats.starsEarned || 1;
      ctx.fillStyle = '#ffd86b';
      ctx.font = '32px sans-serif';
      ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), WIDTH / 2, 290);
      ctx.fillStyle = '#f4ead5';
      ctx.font = '16px Georgia, serif';
      ctx.fillText(
        'Remaining Lime Moisture: ' + Math.ceil(state.plaster.moisture) + '%   |   Collisions: ' + state.stats.collisions,
        WIDTH / 2,
        336
      );
    } else {
      ctx.fillText('LIME PLASTER DRIED!', WIDTH / 2, 238);
      ctx.fillStyle = '#f4ead5';
      ctx.font = '17px Georgia, serif';
      ctx.fillText(
        'Completed ' + state.stats.completedCount + ' of ' + state.stats.totalCount + ' mosaic nodes before plaster hardened.',
        WIDTH / 2,
        296
      );
      ctx.fillStyle = '#cbb896';
      ctx.font = '14px Georgia, serif';
      ctx.fillText('Tip: Switch scales with 1-4 or Q/E and scoop blue moisture droplets!', WIDTH / 2, 336);
    }

    if (state.screen === 'won') {
      HUD.drawButton(ctx, state, 'res_next', 360, 415, 220, 52, 'Next Phase (Enter)', {
        active: true,
        activeColor: '#2d936c',
        font: 'bold 16px Georgia, serif'
      }, actions.onNextPhase);
      HUD.drawButton(ctx, state, 'res_retry', 620, 415, 220, 52, 'Replay (R)', {
        active: true,
        activeColor: '#7a582e',
        font: 'bold 16px Georgia, serif'
      }, actions.onRestart);
    } else if (state.screen === 'victory') {
      HUD.drawButton(ctx, state, 'res_phases', 360, 415, 220, 52, 'Phase Selector', {
        active: true,
        activeColor: '#b8832c',
        font: 'bold 16px Georgia, serif'
      }, actions.onOpenSelector);
      HUD.drawButton(ctx, state, 'res_replay1', 620, 415, 220, 52, 'Play From Phase 1', {
        active: true,
        activeColor: '#2d936c',
        font: 'bold 16px Georgia, serif'
      }, () => actions.onLoadPhase(0, 0));
    } else {
      HUD.drawButton(ctx, state, 'res_retry', 360, 415, 220, 52, 'Instant Retry (R)', {
        active: true,
        activeColor: '#b03a2e',
        font: 'bold 16px Georgia, serif'
      }, actions.onRestart);
      HUD.drawButton(ctx, state, 'res_phases', 620, 415, 220, 52, 'Select Phase', {
        active: true,
        activeColor: '#7a582e',
        font: 'bold 16px Georgia, serif'
      }, actions.onOpenSelector);
    }
  }

  function renderUI(ctx, state, actions) {
    if (state.screen === 'title') {
      renderTitleScreen(ctx, state, actions);
    } else if (state.screen === 'selector') {
      renderSelectorOverlay(ctx, state, actions);
    } else if (state.screen === 'won' || state.screen === 'lost' || state.screen === 'victory') {
      renderResultOverlay(ctx, state, actions);
    }
  }

  const UI = {
    renderUI
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.UI = UI;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
  }
})(typeof window !== 'undefined' ? window : globalThis);
