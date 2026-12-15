// Twin Pictures — shared layout and scoring constants.
// The whole game is drawn on one 1280x720 logical canvas, scaled to fit the window.

export const W = 1280;
export const H = 720;

// The two picture panels. Each scene is painted in a 580x430 local space and
// clipped into its panel, so a difference has the same local coordinates on both sides.
export const SCENE_W = 580;
export const SCENE_H = 430;
export const PANELS = [
  { x: 28, y: 124, w: 596, h: 446, sx: 36, sy: 132 },
  { x: 656, y: 124, w: 596, h: 446, sx: 664, sy: 132 },
];

export const DIFFS_PER_LEVEL = 8;
export const LEVELS_TOTAL = 8;
export const CLICK_RADIUS = 32; // generous: a near miss on the object still counts
export const HINTS_PER_LEVEL = 3;

export const SCORE_FIND = 100;
export const SCORE_MISTAKE = -25;
export const SCORE_HINT = -50;

export const COLORS = {
  ink: '#1d2733',
  paper: '#f7f1e3',
  panel: '#fffaf0',
  accent: '#e4572e',
  accentDark: '#b83a17',
  teal: '#177e89',
  gold: '#f2b705',
  green: '#2e9e5b',
  muted: '#6b7684',
  hudBg: '#16202c',
  hudPanel: '#22303f',
};

export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
