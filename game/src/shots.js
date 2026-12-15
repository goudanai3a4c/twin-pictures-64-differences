// Deterministic screenshot states, selected with ?shot=<name>.
// Each state freezes the animation clock and the level timer, pre-finds some
// differences, and sets score/time/mistakes to believable mid-game values, so
// the four screenshots in screenshots/ are exact renders of real gameplay.
//
//   ?shot=harbor   level 1, 2 found, 6 left, crosshair on the right picture
//   ?shot=market   level 3, 5 found, 3 left, a hint ring pulsing
//   ?shot=beach    level 7, 3 found, 5 left
//   ?shot=library  level 8 complete, all 8 marked, grand summary over the twins

export const SHOT_STATES = {
  harbor: {
    level: 0, found: [0, 3], score: 175, mistakes: 1, hintsUsed: 0,
    time: 42, screen: 'playing', crosshair: { side: 1, x: 402, y: 196 },
  },
  market: {
    level: 2, found: [0, 1, 3, 5, 6], score: 1240, mistakes: 2, hintsUsed: 1,
    time: 96, screen: 'playing', hintDiff: 2, crosshair: { side: 0, x: 150, y: 300 },
  },
  beach: {
    level: 6, found: [0, 3, 6], score: 3985, mistakes: 1, hintsUsed: 0,
    time: 58, screen: 'playing', crosshair: { side: 1, x: 384, y: 112 },
  },
  library: {
    level: 7, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 5120, mistakes: 3, hintsUsed: 2,
    time: 121, screen: 'allComplete', crosshair: null,
  },
};

export function shotFromUrl() {
  const name = new URLSearchParams(location.search).get('shot');
  if (!name || !(name in SHOT_STATES)) return null;
  return { name, ...SHOT_STATES[name] };
}
