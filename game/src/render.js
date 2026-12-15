// All drawing: the dark HUD, the two picture panels with their markers, the
// bottom bar (level select, buttons, message), and the overlay cards for the
// title, pause, level-complete and grand-summary screens.

import { W, H, PANELS, SCENE_W, SCENE_H, COLORS, fmtTime } from './config.js';
import { LEVELS } from './scenes.js';

function rr(c, x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function txt(c, s, x, y, size, color, align = 'center', weight = '700') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function starShape(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

// Clickable regions, shared by the renderer (to draw) and main (to hit-test).
export function layoutButtons(state) {
  const buttons = [];
  if (state.screen === 'title') {
    buttons.push({ id: 'start', x: 490, y: 512, w: 300, h: 62, label: 'Start hunting' });
    return buttons;
  }
  if (state.screen === 'levelComplete') {
    buttons.push({ id: 'next', x: 500, y: 520, w: 280, h: 58, label: 'Next picture  →' });
    return buttons;
  }
  if (state.screen === 'allComplete') {
    buttons.push({ id: 'again', x: 500, y: 528, w: 280, h: 58, label: 'Play again' });
    return buttons;
  }
  if (state.screen === 'paused') {
    buttons.push({ id: 'resume', x: 500, y: 400, w: 280, h: 58, label: 'Keep looking' });
    return buttons;
  }
  // Bottom bar during play: level select on the left, actions on the right.
  for (let i = 0; i < LEVELS.length; i++) {
    buttons.push({
      id: `level:${i}`, x: 28 + i * 62, y: 636, w: 54, h: 54,
      label: String(i + 1), disabled: i >= state.unlocked, levelButton: i,
    });
  }
  const actions = [
    ['hint', `Hint (${state.hintsLeft})`, state.hintsLeft <= 0],
    ['pause', 'Pause', false],
    ['restart', 'Restart', false],
    ['mute', state.muted ? 'Unmute' : 'Mute', false],
  ];
  actions.forEach(([id, label, disabled], i) => {
    buttons.push({ id, x: 756 + i * 126, y: 636, w: 118, h: 54, label, disabled });
  });
  return buttons;
}

function drawButton(c, b, state) {
  const hover = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w &&
    state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
  if (b.levelButton !== undefined) {
    const i = b.levelButton;
    const current = i === state.level;
    rr(c, b.x, b.y, b.w, b.h, 12, b.disabled ? '#2a3644' : current ? COLORS.accent : hover ? '#31455a' : '#22303f');
    c.strokeStyle = current ? '#ffb59d' : '#3d5269'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 12); c.stroke();
    txt(c, b.disabled ? '·' : b.label, b.x + b.w / 2, b.y + 20, 22, b.disabled ? '#5a6a7a' : '#f7f1e3');
    const stars = state.stars[i] || 0;
    for (let s = 0; s < 3; s++) {
      starShape(c, b.x + 15 + s * 12, b.y + 42, 5.5, s < stars ? COLORS.gold : '#43566b');
    }
    return;
  }
  const big = b.h > 56;
  rr(c, b.x, b.y, b.w, b.h, 14, b.disabled ? '#2a3644' : hover ? '#f0643a' : COLORS.accent);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 14); c.stroke();
  txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, big ? 26 : 19,
    b.disabled ? '#7d8b9a' : '#ffffff');
}

function drawHud(c, state) {
  const level = LEVELS[state.level];
  const remaining = level.diffs.length - state.found.size;
  // Left: which picture
  txt(c, 'TWIN PICTURES', 28, 30, 21, COLORS.gold, 'left');
  txt(c, `Level ${state.level + 1} of 8 · ${level.name}`, 28, 62, 27, '#f7f1e3', 'left');
  txt(c, level.sub, 28, 92, 16.5, '#9fb2c4', 'left', '400');
  // Centre: the remaining counter, impossible to miss
  rr(c, 486, 12, 308, 92, 20, remaining === 0 ? COLORS.green : COLORS.accent);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(486, 12, 308, 92, 20); c.stroke();
  txt(c, remaining === 0 ? 'ALL FOUND!' : `${remaining} LEFT`, 640, 46, 46, '#ffffff');
  for (let i = 0; i < level.diffs.length; i++) {
    const done = state.foundOrder.length > i;
    circ(c, 640 + (i - 3.5) * 30, 86, 9, done ? '#ffffff' : 'rgba(255,255,255,0.32)');
    if (done) txt(c, '✓', 640 + (i - 3.5) * 30, 87, 13, COLORS.green);
  }
  // Right: score / time / hints / mistakes
  const stats = [
    ['SCORE', String(state.score)],
    ['TIME', fmtTime(state.time)],
    ['HINTS', '●'.repeat(state.hintsLeft) + '○'.repeat(3 - state.hintsLeft)],
    ['MISSES', String(state.mistakes)],
  ];
  stats.forEach(([label, value], i) => {
    const x = 836 + i * 106;
    rr(c, x, 16, 98, 80, 14, COLORS.hudPanel);
    txt(c, label, x + 49, 36, 14, '#9fb2c4');
    txt(c, value, x + 49, 68, label === 'HINTS' ? 19 : 27,
      label === 'MISSES' && state.mistakes > 0 ? '#ff9d8a' : '#f7f1e3');
  });
}

function drawPanel(c, state, side) {
  const panel = PANELS[side];
  const level = LEVELS[state.level];
  let shakeX = 0;
  if (state.shake && state.shake.side === side && state.animT < state.shake.until) {
    shakeX = Math.sin((state.shake.until - state.animT) * 55) * 5;
  }
  c.save();
  c.translate(shakeX, 0);
  // frame + shadow
  rr(c, panel.x + 3, panel.y + 6, panel.w, panel.h, 18, 'rgba(0,0,0,0.4)');
  rr(c, panel.x, panel.y, panel.w, panel.h, 18, COLORS.panel);
  // the scene itself, clipped to the inner rectangle
  c.save();
  c.beginPath(); c.roundRect(panel.sx, panel.sy, SCENE_W, SCENE_H, 12); c.clip();
  c.translate(panel.sx, panel.sy);
  level.paint(c, side, state.animT);
  c.restore();
  c.strokeStyle = 'rgba(29,39,51,0.25)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(panel.sx, panel.sy, SCENE_W, SCENE_H, 12); c.stroke();
  // corner chip
  const chip = side === 0 ? 'ORIGINAL' : 'THE TWIN';
  rr(c, panel.sx + 10, panel.sy + 10, 118, 28, 14, 'rgba(22,32,44,0.72)');
  txt(c, chip, panel.sx + 69, panel.sy + 25, 15, '#f7f1e3');
  // found markers, mirrored on both pictures, numbered in find order
  state.foundOrder.forEach((diffIdx, order) => {
    const d = level.diffs[diffIdx];
    const x = panel.sx + d.x, y = panel.sy + d.y;
    const age = state.animT - (state.foundAt[diffIdx] ?? -10);
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
    const r = 30 * pop;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 8; c.stroke();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = COLORS.green; c.lineWidth = 4.5; c.stroke();
    circ(c, x + r * 0.72, y - r * 0.72, 13, COLORS.green);
    c.beginPath(); c.arc(x + r * 0.72, y - r * 0.72, 13, 0, Math.PI * 2);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
    txt(c, String(order + 1), x + r * 0.72, y - r * 0.72 + 1, 16, '#ffffff');
  });
  // hint ring, pulsing on one unfound difference
  if (state.hint && state.animT < state.hint.until) {
    const d = level.diffs[state.hint.idx];
    const x = panel.sx + d.x, y = panel.sy + d.y;
    const pulse = 34 + Math.sin(state.animT * 7) * 7;
    c.beginPath(); c.arc(x, y, pulse, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 8; c.stroke();
    c.beginPath(); c.arc(x, y, pulse, 0, Math.PI * 2);
    c.strokeStyle = COLORS.gold; c.lineWidth = 5; c.setLineDash([10, 7]); c.stroke();
    c.setLineDash([]);
    rr(c, x - 30, y - pulse - 28, 60, 24, 12, 'rgba(22,32,44,0.85)');
    txt(c, 'HINT', x, y - pulse - 15, 15, COLORS.gold);
  }
  // mistake cross
  if (state.mistakeMark && state.mistakeMark.side === side && state.animT < state.mistakeMark.until) {
    const x = panel.sx + state.mistakeMark.x, y = panel.sy + state.mistakeMark.y;
    const fade = Math.min(1, (state.mistakeMark.until - state.animT) / 0.25);
    c.globalAlpha = fade;
    c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15);
    c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15); c.stroke();
    c.strokeStyle = '#d64541'; c.lineWidth = 5;
    c.beginPath();
    c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15);
    c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15); c.stroke();
    txt(c, '−25', x, y - 34, 20, '#d64541');
    c.globalAlpha = 1;
  }
  // keyboard crosshair
  if (state.screen === 'playing' && state.crosshair.active && state.crosshair.side === side) {
    const x = panel.sx + state.crosshair.x, y = panel.sy + state.crosshair.y;
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(22,32,44,0.85)'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 30, y); c.lineTo(x - 12, y); c.moveTo(x + 12, y); c.lineTo(x + 30, y);
    c.moveTo(x, y - 30); c.lineTo(x, y - 12); c.moveTo(x, y + 12); c.lineTo(x, y + 30);
    c.stroke();
    circ(c, x, y, 3, COLORS.accent);
  }
  c.restore();
}

function drawBottomBar(c, state) {
  // message line
  const msgColor = state.messageKind === 'good' ? '#7fe0a8'
    : state.messageKind === 'bad' ? '#ff9d8a' : '#c8d6e2';
  txt(c, state.message, 28, 600, 21, msgColor, 'left');
  txt(c, 'Click either picture · Arrows/WASD + Space to mark · Tab switches picture · H hint · P pause · R restart · M mute',
    1252, 624, 14.5, '#7d8b9a', 'right', '400');
  for (const b of layoutButtons(state)) drawButton(c, b, state);
}

function overlayCard(c, x, y, w, h, alpha = 0.96) {
  c.fillStyle = 'rgba(13,20,28,0.55)';
  c.fillRect(0, 0, W, H);
  rr(c, x + 4, y + 8, w, h, 24, 'rgba(0,0,0,0.45)');
  c.globalAlpha = alpha;
  rr(c, x, y, w, h, 24, COLORS.paper);
  c.globalAlpha = 1;
  c.strokeStyle = '#d8c9a8'; c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(x, y, w, h, 24); c.stroke();
}

function drawTitle(c, state) {
  overlayCard(c, 290, 96, 700, 528, 0.97);
  txt(c, 'TWIN PICTURES', 640, 168, 64, COLORS.ink);
  txt(c, '64 differences hiding in 8 pairs of pictures', 640, 216, 24, COLORS.accentDark);
  const lines = [
    'Each pair looks identical — but 8 things have changed.',
    'Click a difference on either picture to mark it on both.',
    'Found +100 · a wrong click −25 · a hint −50 (3 per picture).',
    '',
    'Harbor Dawn · Mountain Cabin · Market Street · The Greenhouse',
    'Train Station · Bakery Corner · Summer Beach · The Old Library',
    '',
    'Mouse, or arrows/WASD + Space · Tab switches picture',
    'H hint · P pause · R restart · M mute',
  ];
  lines.forEach((s, i) => txt(c, s, 640, 262 + i * 27, 19.5, '#44536a', 'center', i < 3 ? '700' : '400'));
  for (const b of layoutButtons(state)) drawButton(c, b, state);
}

function drawPaused(c, state) {
  overlayCard(c, 390, 220, 500, 280);
  txt(c, 'Paused', 640, 292, 48, COLORS.ink);
  txt(c, `${LEVELS[state.level].name} · ${8 - state.found.size} still hiding`, 640, 342, 21, '#44536a', 'center', '400');
  for (const b of layoutButtons(state)) drawButton(c, b, state);
}

function drawLevelComplete(c, state) {
  const level = LEVELS[state.level];
  overlayCard(c, 330, 118, 620, 484, 0.94);
  txt(c, `${level.name} — solved!`, 640, 172, 40, COLORS.ink);
  for (let s = 0; s < 3; s++) {
    starShape(c, 640 + (s - 1) * 62, 228, 27, s < state.lastStars ? COLORS.gold : '#d8c9a8');
  }
  txt(c, `Time ${fmtTime(state.time)}   ·   Misses ${state.mistakes}   ·   Hints ${state.hintsUsed}   ·   Score ${state.score}`,
    640, 278, 21, '#44536a');
  txt(c, 'The eight changes were:', 640, 318, 18, COLORS.accentDark);
  state.foundOrder.forEach((diffIdx, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    txt(c, `${i + 1}. ${level.diffs[diffIdx].label}`, 372 + col * 300, 350 + row * 30, 16.5, '#44536a', 'left', '400');
  });
  for (const b of layoutButtons(state)) drawButton(c, b, state);
}

function drawAllComplete(c, state) {
  overlayCard(c, 350, 108, 580, 496, 0.93);
  txt(c, 'All 64 found!', 640, 168, 52, COLORS.ink);
  txt(c, 'Every twin has given up its secrets.', 640, 212, 21, COLORS.accentDark);
  const totalStars = state.stars.reduce((a, b) => a + (b || 0), 0);
  for (let s = 0; s < 3; s++) {
    starShape(c, 640 + (s - 1) * 62, 262, 27, s < Math.round(totalStars / 8) ? COLORS.gold : '#d8c9a8');
  }
  const rows = [
    ['Final score', String(state.score)],
    ['Total time', fmtTime(state.totalTime)],
    ['Stars earned', `${totalStars} of 24`],
    ['Pictures solved', '8 of 8'],
  ];
  rows.forEach(([k, v], i) => {
    txt(c, k, 470, 326 + i * 40, 21, '#44536a', 'left', '400');
    txt(c, v, 810, 326 + i * 40, 23, COLORS.ink, 'right');
  });
  for (const b of layoutButtons(state)) drawButton(c, b, state);
}

export function draw(c, state) {
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1b2836');
  bg.addColorStop(1, '#101820');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  drawHud(c, state);
  drawPanel(c, state, 0);
  drawPanel(c, state, 1);
  if (state.screen === 'playing' || state.screen === 'paused') drawBottomBar(c, state);
  if (state.screen === 'title') drawTitle(c, state);
  else if (state.screen === 'paused') drawPaused(c, state);
  else if (state.screen === 'levelComplete') drawLevelComplete(c, state);
  else if (state.screen === 'allComplete') drawAllComplete(c, state);
}
