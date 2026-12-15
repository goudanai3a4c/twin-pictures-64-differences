// Twin Pictures — game state and rules.
//
// Eight pairs of pictures, eight planted differences in each, sixty-four in
// all. Click a difference on either picture and it is marked on both; the big
// counter at the top always says how many are still hiding. Wrong clicks and
// hints cost points, every picture is timed and starred, and finishing all
// eight brings up the grand summary.

import { W, H, PANELS, SCENE_W, SCENE_H, CLICK_RADIUS, HINTS_PER_LEVEL } from './config.js';
import { SCORE_FIND, SCORE_MISTAKE, SCORE_HINT } from './config.js';
import { LEVELS } from './scenes.js';
import { draw, layoutButtons } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const state = {
  screen: 'title',
  level: 0,
  found: new Set(),
  foundOrder: [],
  foundAt: {},
  score: 0,
  levelStartScore: 0,
  mistakes: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintsUsed: 0,
  time: 0,
  totalTime: 0,
  stars: new Array(LEVELS.length).fill(0),
  lastStars: 0,
  unlocked: 1,
  crosshair: { side: 0, x: SCENE_W / 2, y: SCENE_H / 2, active: false },
  mouse: { x: -100, y: -100 },
  hint: null,
  mistakeMark: null,
  shake: null,
  message: 'Click a difference on either picture.',
  messageKind: 'info',
  animT: 0,
  muted: false,
  frozen: false, // screenshot states freeze the clocks
};

function say(message, kind = 'info') {
  state.message = message;
  state.messageKind = kind;
  status.textContent = message;
}

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.foundOrder = [];
  state.foundAt = {};
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.time = 0;
  state.hint = null;
  state.mistakeMark = null;
  state.shake = null;
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.crosshair = { side: 0, x: SCENE_W / 2, y: SCENE_H / 2, active: false };
  state.screen = 'playing';
  const level = LEVELS[index];
  say(`${level.name}: 8 differences are hiding. Good hunting!`);
}

function starsFor(mistakes, hintsUsed, time) {
  if (mistakes <= 1 && hintsUsed === 0) return 3;
  if (mistakes <= 4 && hintsUsed <= 1 && time <= 300) return 2;
  return 1;
}

function completeLevel() {
  state.lastStars = starsFor(state.mistakes, state.hintsUsed, state.time);
  state.stars[state.level] = Math.max(state.stars[state.level], state.lastStars);
  state.totalTime += state.time;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.level + 2));
  if (state.level === LEVELS.length - 1) {
    state.screen = 'allComplete';
    sfx.allClear();
    say('All 64 differences found. Every twin has given up its secrets!', 'good');
  } else {
    state.screen = 'levelComplete';
    sfx.levelClear();
    say(`${LEVELS[state.level].name} solved — ${state.lastStars} star${state.lastStars > 1 ? 's' : ''}!`, 'good');
  }
}

function guess(side, x, y) {
  if (state.screen !== 'playing') return;
  const level = LEVELS[state.level];
  let best = -1;
  let bestDist = CLICK_RADIUS;
  level.diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.foundOrder.push(best);
    state.foundAt[best] = state.animT;
    state.score += SCORE_FIND;
    if (state.hint && state.hint.idx === best) state.hint = null;
    sfx.found(state.found.size);
    const left = level.diffs.length - state.found.size;
    say(left === 0
      ? `Found: ${level.diffs[best].label}. That was the last one!`
      : `Found (+${SCORE_FIND}): ${level.diffs[best].label}. ${left} to go.`, 'good');
    if (left === 0) completeLevel();
    return;
  }
  // Clicking an already-marked difference is free; anywhere else is a miss.
  const onFound = level.diffs.some((d, i) => state.found.has(i) && Math.hypot(d.x - x, d.y - y) <= CLICK_RADIUS);
  if (onFound) {
    say('That one is already marked. Keep looking!');
    return;
  }
  state.mistakes += 1;
  state.score += SCORE_MISTAKE;
  state.mistakeMark = { side, x, y, until: state.animT + 0.7 };
  state.shake = { side, until: state.animT + 0.35 };
  sfx.mistake();
  say(`Not there (${SCORE_MISTAKE}). The twins agree on that spot.`, 'bad');
}

function useHint() {
  if (state.screen !== 'playing') return;
  if (state.hintsLeft <= 0) {
    say('No hints left in this picture. Your eyes are on their own!', 'bad');
    return;
  }
  const level = LEVELS[state.level];
  const unfound = level.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!unfound.length) return;
  const idx = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score += SCORE_HINT;
  state.hint = { idx, until: state.animT + 3 };
  sfx.hint();
  say(`Hint (${SCORE_HINT}): follow the golden ring. ${state.hintsLeft} hint${state.hintsLeft === 1 ? '' : 's'} left.`);
}

function panelAt(x, y) {
  for (let side = 0; side < 2; side++) {
    const p = PANELS[side];
    if (x >= p.sx && x <= p.sx + SCENE_W && y >= p.sy && y <= p.sy + SCENE_H) {
      return { side, x: x - p.sx, y: y - p.sy };
    }
  }
  return null;
}

function activate(id) {
  sfx.unlock();
  if (id === 'start') { sfx.click(); startLevel(0, false); state.totalTime = 0; }
  else if (id === 'next') { sfx.click(); startLevel(Math.min(LEVELS.length - 1, state.level + 1)); }
  else if (id === 'again') {
    sfx.click();
    state.stars = new Array(LEVELS.length).fill(0);
    state.totalTime = 0;
    startLevel(0, false);
  } else if (id === 'resume') { sfx.click(); state.screen = 'playing'; }
  else if (id === 'hint') useHint();
  else if (id === 'pause') { if (state.screen === 'playing') state.screen = 'paused'; }
  else if (id === 'restart') { sfx.click(); state.score = state.levelStartScore; startLevel(state.level); }
  else if (id === 'mute') {
    state.muted = sfx.toggleMute();
    say(state.muted ? 'Sound off.' : 'Sound on.');
  } else if (id.startsWith('level:')) {
    const index = Number(id.slice(6));
    if (index < state.unlocked) { sfx.click(); startLevel(index); }
  }
}

function onClick(x, y) {
  sfx.unlock();
  for (const b of layoutButtons(state)) {
    if (!b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      activate(b.id);
      return;
    }
  }
  const hit = panelAt(x, y);
  if (hit && state.screen === 'playing') {
    state.crosshair = { side: hit.side, x: hit.x, y: hit.y, active: false };
    guess(hit.side, hit.x, hit.y);
  }
}

function onMove(x, y) {
  state.mouse = { x, y };
  const hit = panelAt(x, y);
  canvas.style.cursor = hit && state.screen === 'playing' ? 'crosshair' : 'default';
}

function onKey(code, shift) {
  sfx.unlock();
  if (code === 'KeyM') { activate('mute'); return; }
  if (state.screen === 'title') {
    if (code === 'Enter' || code === 'Space') activate('start');
    return;
  }
  if (state.screen === 'levelComplete') {
    if (code === 'Enter' || code === 'Space') activate('next');
    return;
  }
  if (state.screen === 'allComplete') {
    if (code === 'Enter' || code === 'Space') activate('again');
    return;
  }
  if (code === 'KeyP' || code === 'Escape') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
    return;
  }
  if (state.screen !== 'playing') return;
  if (code === 'KeyH') { useHint(); return; }
  if (code === 'KeyR') { activate('restart'); return; }
  if (code === 'Tab' || code === 'KeyQ' || code === 'KeyE') {
    state.crosshair.side = state.crosshair.side ? 0 : 1;
    state.crosshair.active = true;
    return;
  }
  const step = shift ? 4 : 16;
  const ch = state.crosshair;
  if (code === 'ArrowLeft' || code === 'KeyA') { ch.x -= step; ch.active = true; }
  else if (code === 'ArrowRight' || code === 'KeyD') { ch.x += step; ch.active = true; }
  else if (code === 'ArrowUp' || code === 'KeyW') { ch.y -= step; ch.active = true; }
  else if (code === 'ArrowDown' || code === 'KeyS') { ch.y += step; ch.active = true; }
  else if (code === 'Space' || code === 'Enter') {
    ch.active = true;
    guess(ch.side, ch.x, ch.y);
    return;
  } else return;
  ch.x = Math.max(6, Math.min(SCENE_W - 6, ch.x));
  ch.y = Math.max(6, Math.min(SCENE_H - 6, ch.y));
}

attachInput(canvas, { onClick, onMove, onKey });

// ---- deterministic screenshot states (?shot=...) ---------------------------
const shot = shotFromUrl();
if (shot) {
  state.frozen = true;
  state.animT = 1.25;
  state.level = shot.level;
  state.unlocked = LEVELS.length;
  state.stars = [3, 3, 2, 3, 2, 3, 2, 3];
  state.score = shot.score;
  state.levelStartScore = shot.score;
  state.mistakes = shot.mistakes;
  state.hintsUsed = shot.hintsUsed;
  state.hintsLeft = HINTS_PER_LEVEL - shot.hintsUsed;
  state.time = shot.time;
  state.totalTime = 1184;
  state.found = new Set(shot.found);
  state.foundOrder = [...shot.found];
  state.foundAt = {};
  shot.found.forEach((i) => { state.foundAt[i] = -10; });
  state.lastStars = 3;
  if (shot.hintDiff !== undefined) state.hint = { idx: shot.hintDiff, until: state.animT + 3 };
  if (shot.crosshair) state.crosshair = { ...shot.crosshair, active: true };
  state.screen = shot.screen;
  const left = 8 - shot.found.length;
  say(shot.screen === 'allComplete'
    ? 'All 64 differences found. Every twin has given up its secrets!'
    : `Found: ${LEVELS[shot.level].diffs[shot.found[shot.found.length - 1]].label}. ${left} to go.`, 'good');
}

// Read-only debug hook for automated play-testing; it cannot change the game
// except through the same guess/start paths a player uses.
window.__twin = {
  get state() {
    return {
      screen: state.screen,
      level: state.level,
      found: [...state.found],
      remaining: LEVELS[state.level].diffs.length - state.found.size,
      score: state.score,
      mistakes: state.mistakes,
      hintsLeft: state.hintsLeft,
      hintsUsed: state.hintsUsed,
      unlocked: state.unlocked,
      stars: [...state.stars],
      message: state.message,
      crosshair: { ...state.crosshair },
    };
  },
  diffs: () => LEVELS[state.level].diffs.map((d) => ({ ...d })),
  panels: () => PANELS.map((p) => ({ ...p })),
  buttons: () => layoutButtons(state).map((b) => ({ ...b })),
  levelNames: () => LEVELS.map((l) => l.name),
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    state.animT += dt;
    if (state.screen === 'playing') state.time += dt;
  }
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
