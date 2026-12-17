(function (root) {
  'use strict';

  const LEVEL_META = [
    { level: 1, title: 'Calm Dome Scaffolds', subtitle: 'Guided Starter — Scale & Brush Basics' },
    { level: 2, title: 'Split-Lane Tide Channels', subtitle: 'Ebb & Flood Reversals & Tighter Timing' },
    { level: 3, title: 'Counterweight Pulleys & Mirror Arms', subtitle: 'Mirror Mode, Sliding Carriage & Plumb-Bobs' },
    { level: 4, title: 'Aqueduct Surge & Crust Hazards', subtitle: 'Creeping Plaster Crusts & Surge Currents' },
    { level: 5, title: "The Master's Cupola", subtitle: 'Grand Multi-Scale & Tide Finale' }
  ];

  function getLevelsMap() {
    if (root.Fresco && root.Fresco.Levels && root.Fresco.Levels[1] && root.Fresco.Levels[5]) {
      return root.Fresco.Levels;
    }
    if (typeof require === 'function') {
      return {
        1: require('./level1.js'),
        2: require('./level2.js'),
        3: require('./level3.js'),
        4: require('./level4.js'),
        5: require('./level5.js')
      };
    }
    return (root.Fresco && root.Fresco.Levels) || {};
  }

  function getAllPhases() {
    const map = getLevelsMap();
    const list = [];
    for (let lv = 1; lv <= 5; lv++) {
      const arr = map[lv] || [];
      for (let i = 0; i < arr.length; i++) {
        list.push(arr[i]);
      }
    }
    return list;
  }

  function getPhase(levelIdx, phaseIdx) {
    const map = getLevelsMap();
    const lv = map[levelIdx + 1];
    return lv ? lv[phaseIdx] || null : null;
  }

  const LevelRegistry = {
    LEVEL_META,
    getAllPhases,
    getPhase
  };

  root.Fresco = root.Fresco || {};
  root.Fresco.LevelRegistry = LevelRegistry;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LevelRegistry;
  }
})(typeof window !== 'undefined' ? window : globalThis);
