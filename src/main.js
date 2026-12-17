(function (root) {
  'use strict';

  const Engine = root.Fresco.Engine;
  const Pantograph = root.Fresco.Pantograph;
  const Physics = root.Fresco.Physics;
  const Tides = root.Fresco.Tides;
  const Plaster = root.Fresco.Plaster;
  const Renderer = root.Fresco.Renderer;
  const HUD = root.Fresco.HUD;
  const UI = root.Fresco.UI;
  const AudioSFX = root.Fresco.AudioSFX;
  const LevelSchema = root.Fresco.LevelSchema;
  const LevelRegistry = root.Fresco.LevelRegistry;

  function boot() {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const state = Engine.createInitialState();

    // Preload Level 1 Phase 1 visually behind the title overlay
    const firstPhase = LevelRegistry.getPhase(0, 0);
    if (firstPhase) {
      LevelSchema.loadPhaseIntoState(state, firstPhase);
      state.screen = 'title';
    }

    function loadPhase(levelIdx, phaseIdx) {
      const def = LevelRegistry.getPhase(levelIdx, phaseIdx);
      if (!def) return;
      LevelSchema.loadPhaseIntoState(state, def);
      state.selectorLevelTab = levelIdx;
    }

    const actions = {
      onStartGame: () => {
        loadPhase(0, 0);
      },
      onRestart: () => {
        loadPhase(state.levelIndex, state.phaseIndex);
      },
      onNextPhase: () => {
        let nextLevel = state.levelIndex;
        let nextPhase = state.phaseIndex + 1;
        if (nextPhase >= 6) {
          nextLevel += 1;
          nextPhase = 0;
        }
        if (nextLevel >= 5) {
          state.screen = 'victory';
        } else {
          loadPhase(nextLevel, nextPhase);
        }
      },
      onLoadPhase: (lvIdx, phIdx) => {
        loadPhase(lvIdx, phIdx);
      },
      onOpenSelector: () => {
        if (state.screen === 'selector') {
          state.screen = state.phaseData ? 'playing' : 'title';
        } else {
          state.selectorLevelTab = state.levelIndex;
          state.screen = 'selector';
        }
      },
      onCloseSelector: () => {
        state.screen = state.phaseData ? 'playing' : 'title';
      },
      onToggleMute: () => {
        state.muted = !state.muted;
      },
      onSelectScale: (sc) => {
        if (Pantograph.setScale(state, sc)) {
          AudioSFX.playScaleClick(state);
        }
      },
      onToggleMirror: () => {
        if (Pantograph.toggleMirror(state)) {
          AudioSFX.playScaleClick(state);
        }
      }
    };

    Engine.attachInputListeners(canvas, state, {
      onKeyDown: (e) => {
        if (e.code === 'KeyR') {
          if (state.screen !== 'title') actions.onRestart();
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          actions.onOpenSelector();
        } else if (e.code === 'KeyM' && state.screen === 'playing') {
          actions.onToggleMirror();
        } else if (e.code === 'KeyQ' && state.screen === 'playing') {
          if (Pantograph.cycleScale(state, -1)) AudioSFX.playScaleClick(state);
        } else if (e.code === 'KeyE' && state.screen === 'playing') {
          if (Pantograph.cycleScale(state, 1)) AudioSFX.playScaleClick(state);
        } else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code) && state.screen === 'playing') {
          const idx = Number(e.code.replace('Digit', '')) - 1;
          actions.onSelectScale(Engine.CONSTANTS.SCALES[idx]);
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (state.screen === 'title') actions.onStartGame();
          else if (state.screen === 'won') actions.onNextPhase();
          else if (state.screen === 'lost') actions.onRestart();
        }
      }
    });

    function stepSimulation(dt) {
      if (state.screen === 'playing') {
        state.stats.elapsed += dt;

        Engine.stepKeyboardStylus(state, dt);
        Tides.updateTide(state, dt, {
          onTideFlip: (_, label) => {
            AudioSFX.playTideFlip(state);
            Engine.spawnFloatingText(
              state,
              Engine.CONSTANTS.WALL.cx,
              Engine.CONSTANTS.WALL.y + 38,
              'TIDE REVERSED -> ' + label,
              label === 'FLOOD' ? '#f5b041' : '#5dade2'
            );
          }
        });

        const targetNib = Pantograph.updatePantograph(state, dt);
        Physics.updateObstacles(state, dt);
        Physics.stepNibPhysics(state, targetNib, dt, {
          onNodeComplete: () => {
            AudioSFX.playNodeChime(state, state.stats.completedCount);
          },
          onCollision: () => {
            AudioSFX.playCollision(state);
          },
          onDroplet: () => {
            AudioSFX.playDroplet(state);
          }
        });

        Plaster.updatePlaster(state, dt);

        // Win / Lose checks
        if (state.stats.completedCount >= state.stats.totalCount && state.stats.totalCount > 0) {
          const stars = Plaster.computeStars(state.plaster.moisture);
          state.stats.starsEarned = stars;
          const prev = state.progress.stars[state.globalPhase] || 0;
          if (stars > prev) state.progress.stars[state.globalPhase] = stars;
          state.progress.unlockedGlobalPhase = Math.max(
            state.progress.unlockedGlobalPhase || 1,
            Math.min(30, state.globalPhase + 1)
          );
          Engine.saveProgress(state.progress);
          AudioSFX.playWin(state);
          state.screen = state.globalPhase >= 30 ? 'victory' : 'won';
        } else if (state.plaster.moisture <= 0) {
          state.plaster.moisture = 0;
          AudioSFX.playLose(state);
          state.screen = 'lost';
        }
      } else {
        // Keep pantograph linkage visually aligned even on paused/title preview
        Pantograph.updatePantograph(state, dt);
      }

      Engine.updateParticles(state, dt);
    }

    let lastTime = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      stepSimulation(dt);
      Renderer.renderScene(ctx, state);
      HUD.renderHUD(ctx, state, actions);
      UI.renderUI(ctx, state, actions);

      canvas.style.cursor = state.input.hoveredBtnId ? 'pointer' : 'crosshair';
      requestAnimationFrame(frame);
    }

    root.FrescoApp = { state, actions, stepSimulation };
    requestAnimationFrame(frame);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
