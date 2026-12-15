// Eight hand-painted scenes, each painted twice: side 0 is the original picture,
// side 1 is its twin with exactly eight planted differences. A painter receives
// the side and uses P(side, original, twin) wherever the twins disagree, so the
// two pictures can never drift apart anywhere else. Decorative scatter comes
// from a seeded RNG that is re-created for every paint, identical on both sides.
//
// Every scene is drawn in a 580x430 local space with plain canvas shapes —
// buildings, people, plants, signs, animals — no images, no emoji.

import { Rng } from './random.js';

const P = (side, a, b) => (side ? b : a);

function rr(c, x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, color, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function txt(c, s, x, y, size, color, align = 'center', weight = '700') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function skyGrad(c, stops, h = 430) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(0, 0, 580, h);
}
function cloud(c, x, y, s, color) {
  ell(c, x, y, 34 * s, 13 * s, color);
  ell(c, x - 22 * s, y + 4 * s, 22 * s, 10 * s, color);
  ell(c, x + 24 * s, y + 4 * s, 24 * s, 10 * s, color);
  ell(c, x + 2 * s, y - 8 * s, 20 * s, 11 * s, color);
}
function gull(c, x, y, s, color) {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = color; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function pine(c, x, y, h, color = '#2f6b4f') {
  rr(c, x - 3, y - h * 0.16, 6, h * 0.16, 2, '#6b4a2f');
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), top = y - h + i * h * 0.26;
    tri(c, x - w / 2, top + h * 0.34, x + w / 2, top + h * 0.34, x, top, color);
  }
}
function person(c, x, y, h, shirt, pants, hat = null) {
  // y is the feet. Simple storybook figure: legs, torso, arms, head, optional hat.
  line(c, x - 2, y - h * 0.42, x - h * 0.11, y, pants, h * 0.11);
  line(c, x + 2, y - h * 0.42, x + h * 0.11, y, pants, h * 0.11);
  rr(c, x - h * 0.17, y - h * 0.78, h * 0.34, h * 0.4, h * 0.1, shirt);
  line(c, x - h * 0.16, y - h * 0.72, x - h * 0.3, y - h * 0.42, shirt, h * 0.09);
  line(c, x + h * 0.16, y - h * 0.72, x + h * 0.3, y - h * 0.42, shirt, h * 0.09);
  circ(c, x, y - h * 0.88, h * 0.13, '#f2c49b');
  if (hat) {
    ell(c, x, y - h * 0.97, h * 0.22, h * 0.05, hat);
    rr(c, x - h * 0.13, y - h * 1.08, h * 0.26, h * 0.12, 3, hat);
  }
}
function flower(c, x, y, color, s = 1) {
  line(c, x, y, x, y - 9 * s, '#3d7a44', 2 * s);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circ(c, x + Math.cos(a) * 4.4 * s, y - 12 * s + Math.sin(a) * 4.4 * s, 3.6 * s, color);
  }
  circ(c, x, y - 12 * s, 2.8 * s, '#f7c948');
}
function star(c, x, y, r, color) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = color; c.fill();
}
function cat(c, x, y, s, color, flip = 1) {
  ell(c, x, y, 20 * s, 11 * s, color);
  circ(c, x + 18 * s * flip, y - 9 * s, 9.5 * s, color);
  tri(c, x + 11 * s * flip, y - 16 * s, x + 15 * s * flip, y - 24 * s, x + 18 * s * flip, y - 15 * s, color);
  tri(c, x + 20 * s * flip, y - 17 * s, x + 25 * s * flip, y - 24 * s, x + 27 * s * flip, y - 14 * s, color);
  c.beginPath();
  c.arc(x - 20 * s * flip, y - 4 * s, 11 * s, flip > 0 ? 2.6 : -0.6, flip > 0 ? 4.4 : 1.2, flip < 0);
  c.strokeStyle = color; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
  circ(c, x + 21 * s * flip, y - 10 * s, 1.6 * s, '#22303f');
}
function windowLit(c, x, y, w, h, lit, frame = '#5b4632') {
  rr(c, x - 2, y - 2, w + 4, h + 4, 3, frame);
  rr(c, x, y, w, h, 2, lit ? '#ffd97a' : '#33475c');
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 2);
  if (lit) { circ(c, x + w / 2, y + h / 2, w * 0.55, 'rgba(255,214,110,0.16)'); }
}

// ---------------------------------------------------------------- 1. Harbor
function paintHarbor(c, side, t) {
  const rng = new Rng(101);
  skyGrad(c, [[0, '#7fb2d9'], [0.45, '#f6c98b'], [0.62, '#f9e2b8'], [1, '#f9e2b8']]);
  // sun (difference: size)
  const sunR = P(side, 34, 24);
  circ(c, 452, 82, sunR + 14, 'rgba(255,190,90,0.35)');
  circ(c, 452, 82, sunR, '#ffb84d');
  circ(c, 452, 82, sunR * 0.78, '#ffcf7d');
  cloud(c, 110, 58, 1.1, 'rgba(255,244,224,0.95)');
  cloud(c, 300, 42, 0.8, 'rgba(255,244,224,0.9)');
  cloud(c, 520, 150, 0.7, 'rgba(255,238,214,0.85)');
  cloud(c, 190, 118, 0.65, 'rgba(255,238,214,0.8)');
  // gulls; one of them is a difference (present / gone)
  gull(c, 150, 92, 1, '#41586e'); gull(c, 196, 74, 0.8, '#41586e');
  gull(c, 356, 108, 0.9, '#41586e'); gull(c, 92, 140, 0.7, '#5a7186');
  if (!side) gull(c, 262, 132, 1.05, '#33475c');
  // distant hills
  c.beginPath(); c.moveTo(0, 252);
  c.quadraticCurveTo(90, 196, 190, 238); c.quadraticCurveTo(300, 200, 420, 240);
  c.quadraticCurveTo(510, 214, 580, 244); c.lineTo(580, 262); c.lineTo(0, 262);
  c.closePath(); c.fillStyle = '#7d9b8a'; c.fill();
  // sea
  const sea = c.createLinearGradient(0, 252, 0, 430);
  sea.addColorStop(0, '#3f8ea6'); sea.addColorStop(1, '#256b84');
  c.fillStyle = sea; c.fillRect(0, 252, 580, 178);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rng.range(6, 556), y = rng.range(262, 392), w = rng.range(10, 30);
    const drift = Math.sin(t * 0.7 + i) * 3;
    c.beginPath(); c.moveTo(x + drift, y); c.lineTo(x + w + drift, y); c.stroke();
  }
  // sun glitter path
  for (let i = 0; i < 16; i++) {
    const y = 262 + i * 8, w = 14 + rng.range(0, 26);
    rr(c, 452 - w / 2 + rng.range(-12, 12), y, w, 3, 2, 'rgba(255,196,96,0.55)');
  }
  // shore houses, left
  const houses = [
    { x: 14, y: 196, w: 58, h: 62, wall: '#f3e3c2', roof: '#b84a39' },
    { x: 78, y: 182, w: 66, h: 76, wall: '#f7efe0', roof: '#38618c' },
    { x: 150, y: 204, w: 50, h: 54, wall: '#f0d9b5', roof: '#7a9e43' },
  ];
  for (const hs of houses) {
    rr(c, hs.x, hs.y, hs.w, hs.h, 3, hs.wall);
    tri(c, hs.x - 5, hs.y + 2, hs.x + hs.w + 5, hs.y + 2, hs.x + hs.w / 2, hs.y - 26, hs.roof);
    rr(c, hs.x + hs.w / 2 - 8, hs.y + hs.h - 28, 16, 28, 3, '#6b4a2f');
  }
  windowLit(c, 28, 214, 16, 20, true);
  windowLit(c, 92, 200, 18, 22, P(side, true, false)); // difference: lit / dark
  windowLit(c, 162, 220, 15, 18, true);
  // lighthouse on its rock, right (difference: stripe colour)
  ell(c, 512, 306, 62, 20, '#5d6d7a'); ell(c, 486, 296, 34, 14, '#6d7f8c');
  const stripe = P(side, '#d64541', '#177e89');
  for (let i = 0; i < 5; i++) {
    const y0 = 288 - i * 30, w0 = 44 - i * 3.4;
    c.beginPath();
    c.moveTo(512 - w0 / 2, y0); c.lineTo(512 + w0 / 2, y0);
    c.lineTo(512 + (w0 - 3.4) / 2, y0 - 30); c.lineTo(512 - (w0 - 3.4) / 2, y0 - 30);
    c.closePath(); c.fillStyle = i % 2 ? '#f7f1e3' : stripe; c.fill();
  }
  rr(c, 494, 122, 36, 20, 3, '#33475c');
  circ(c, 512, 132, 8, '#ffd97a');
  tri(c, 490, 124, 534, 124, 512, 104, '#22303f');
  rr(c, 504, 262, 16, 26, 6, '#33475c');
  // big fishing boat, centre-left (difference: sail colour)
  ell(c, 238, 348, 86, 10, 'rgba(20,60,80,0.25)');
  c.beginPath(); c.moveTo(168, 316); c.lineTo(312, 316); c.lineTo(288, 346); c.lineTo(190, 346);
  c.closePath(); c.fillStyle = '#8a5a36'; c.fill();
  rr(c, 168, 308, 144, 10, 4, '#6b4a2f');
  line(c, 240, 310, 240, 196, '#5b4632', 5);
  tri(c, 246, 204, 246, 300, 304, 300, P(side, '#e4572e', '#7c4dbd'));
  tri(c, 234, 216, 234, 300, 188, 300, '#f7f1e3');
  // flag on the mast (difference: flies left / right)
  const fd = P(side, 1, -1);
  tri(c, 240, 196, 240, 212, 240 + 30 * fd, 204, '#f2b705');
  person(c, 210, 314, 44, '#38618c', '#33475c', '#f2b705');
  person(c, 272, 314, 42, '#b84a39', '#5b4632');
  circ(c, 196, 300, 9, '#d64541'); circ(c, 196, 300, 5, '#f7f1e3'); // life ring
  // small boat, right of centre
  c.beginPath(); c.moveTo(352, 356); c.lineTo(430, 356); c.lineTo(414, 376); c.lineTo(366, 376);
  c.closePath(); c.fillStyle = '#38618c'; c.fill();
  line(c, 392, 356, 392, 292, '#5b4632', 4);
  tri(c, 397, 300, 397, 348, 426, 348, '#f7f1e3');
  person(c, 378, 358, 36, '#2e9e5b', '#33475c', '#f7f1e3');
  // pier along the bottom
  rr(c, 0, 388, 580, 42, 0, '#9a6b42');
  for (let x = 0; x < 580; x += 36) line(c, x, 388, x, 430, '#7d5633', 3);
  line(c, 0, 388, 580, 388, '#6b4a2f', 4);
  for (const px of [40, 180, 320, 460]) rr(c, px, 376, 10, 20, 3, '#6b4a2f');
  // crates and a barrel (difference: barrel colour)
  rr(c, 24, 352, 38, 36, 3, '#b5824e'); line(c, 24, 352, 62, 388, '#8a5f36', 3); line(c, 62, 352, 24, 388, '#8a5f36', 3);
  rr(c, 66, 362, 30, 26, 3, '#c79a63');
  rr(c, 104, 350, 30, 38, 8, P(side, '#d64541', '#38618c'));
  line(c, 104, 362, 134, 362, 'rgba(0,0,0,0.25)', 3); line(c, 104, 376, 134, 376, 'rgba(0,0,0,0.25)', 3);
  // coiled rope + lantern on the pier
  circ(c, 300, 404, 13, '#c9a86a'); circ(c, 300, 404, 8, '#b08d4f'); circ(c, 300, 404, 4, '#c9a86a');
  line(c, 548, 388, 548, 336, '#33475c', 4);
  rr(c, 538, 318, 20, 20, 4, '#33475c'); circ(c, 548, 328, 6, '#ffd97a');
  // pier sign (difference: the number)
  rr(c, 428, 356, 12, 34, 3, '#6b4a2f');
  rr(c, 402, 322, 64, 38, 6, '#f7f1e3');
  c.strokeStyle = '#6b4a2f'; c.lineWidth = 3; c.strokeRect(405, 325, 58, 32);
  txt(c, `PIER ${P(side, 7, 9)}`, 434, 342, 17, '#33475c');
  person(c, 168, 392, 46, '#e4572e', '#38618c', '#f7f1e3');
  cat(c, 492, 402, 0.9, '#4a4a55');
}

// ------------------------------------------------------------- 2. Mountain cabin
function paintCabin(c, side, t) {
  const rng = new Rng(202);
  skyGrad(c, [[0, '#8fc7e8'], [0.55, '#d8ecf7'], [1, '#eef7ee']]);
  circ(c, 84, 66, 26, '#ffd97a'); circ(c, 84, 66, 19, '#ffe9a8');
  cloud(c, 220, 52, 0.9, 'rgba(255,255,255,0.95)');
  cloud(c, 470, 44, 1.05, 'rgba(255,255,255,0.95)');
  cloud(c, 350, 96, 0.6, 'rgba(255,255,255,0.85)');
  gull(c, 420, 110, 0.8, '#5a7186'); gull(c, 470, 92, 0.65, '#5a7186');
  // peaks with snow caps
  const peak = (x, base, h, w, col) => {
    tri(c, x - w / 2, base, x + w / 2, base, x, base - h, col);
    tri(c, x - w * 0.16, base - h * 0.68, x + w * 0.16, base - h * 0.68, x, base - h, '#ffffff');
  };
  peak(90, 262, 190, 230, '#7d97ad');
  peak(300, 262, 150, 260, '#8fa9bd');
  peak(508, 262, 205, 240, '#7490a8');
  // meadow
  const meadow = c.createLinearGradient(0, 252, 0, 430);
  meadow.addColorStop(0, '#7fb069'); meadow.addColorStop(1, '#4e8a4c');
  c.fillStyle = meadow; c.fillRect(0, 252, 580, 178);
  ell(c, 290, 268, 340, 26, '#8fbc72');
  // pine forest edges; one pine is a difference (present / gone)
  pine(c, 36, 322, 120); pine(c, 78, 338, 96, '#35755a'); pine(c, 540, 330, 126);
  pine(c, 500, 344, 92, '#35755a'); pine(c, 128, 300, 74, '#2a5f45');
  if (!side) pine(c, 452, 306, 82, '#2a5f45');
  pine(c, 168, 282, 58, '#3c8264'); pine(c, 412, 280, 54, '#3c8264');
  // cabin body
  rr(c, 208, 232, 168, 104, 4, '#a4713f');
  for (let y = 246; y < 336; y += 15) line(c, 208, y, 376, y, 'rgba(90,58,30,0.45)', 2.5);
  // roof (difference: colour)
  tri(c, 192, 238, 392, 238, 292, 168, P(side, '#b84a39', '#38618c'));
  tri(c, 192, 238, 392, 238, 292, 176, 'rgba(255,255,255,0.14)');
  // chimney + smoke (difference: one puff missing)
  rr(c, 338, 176, 24, 44, 3, '#8a8f98');
  line(c, 338, 190, 362, 190, '#6d727b', 2); line(c, 338, 204, 362, 204, '#6d727b', 2);
  const puff = (x, y, r) => circ(c, x, y, r, 'rgba(255,255,255,0.85)');
  puff(350, 162, 10); puff(360, 144, 13);
  if (!side) puff(376, 122, 16);
  puff(396, 104, 12);
  // round window (difference: lit / dark) + square windows + door
  circ(c, 292, 222, 17, '#5b4632');
  circ(c, 292, 222, 13, P(side, '#ffd97a', '#33475c'));
  line(c, 292, 209, 292, 235, '#5b4632', 2.5); line(c, 279, 222, 305, 222, '#5b4632', 2.5);
  windowLit(c, 226, 258, 30, 34, true);
  windowLit(c, 330, 258, 30, 34, false);
  rr(c, 276, 272, 34, 64, 14, '#6b4a2f');
  circ(c, 302, 306, 3.5, '#f2b705');
  ell(c, 293, 342, 44, 8, '#c9b18a'); // doorstep
  // wood pile (difference: an extra log on top)
  const log = (x, y) => { circ(c, x, y, 10, '#c79a63'); circ(c, x, y, 6, '#e3c491'); circ(c, x, y, 2.4, '#b5824e'); };
  log(398, 326); log(420, 326); log(442, 326); log(409, 308); log(431, 308);
  if (side) log(420, 290);
  // path to the door
  c.beginPath(); c.moveTo(278, 430); c.quadraticCurveTo(286, 384, 293, 344);
  c.quadraticCurveTo(302, 384, 322, 430); c.closePath(); c.fillStyle = '#d9c49a'; c.fill();
  for (let i = 0; i < 7; i++) ell(c, 296 + rng.range(-8, 10), 356 + i * 11, rng.range(7, 12), 4, '#c9b18a');
  // fence
  for (let x = 96; x <= 196; x += 25) { rr(c, x, 330, 7, 34, 3, '#8a5f36'); }
  line(c, 92, 342, 206, 342, '#a4713f', 5); line(c, 92, 356, 206, 356, '#a4713f', 5);
  for (let x = 392; x <= 492; x += 25) { rr(c, x, 356, 7, 32, 3, '#8a5f36'); }
  line(c, 388, 367, 502, 367, '#a4713f', 5); line(c, 388, 380, 502, 380, '#a4713f', 5);
  // signpost (difference: the number)
  rr(c, 352, 368, 8, 40, 3, '#6b4a2f');
  rr(c, 322, 342, 72, 28, 5, '#f7f1e3');
  c.strokeStyle = '#6b4a2f'; c.lineWidth = 2.5; c.strokeRect(325, 345, 66, 22);
  txt(c, `CABIN ${P(side, 3, 5)}`, 358, 357, 15, '#5b4632');
  // deer (difference: faces left / right)
  const df = P(side, 1, -1), dx = 478, dy = 318;
  ell(c, dx, dy, 30, 17, '#b5824e');
  line(c, dx + 22 * df, dy - 8, dx + 36 * df, dy - 34, '#b5824e', 11);
  ell(c, dx + 40 * df, dy - 38, 13, 8, '#c79a63', -0.3 * df);
  circ(c, dx + 51 * df, dy - 35, 3, '#33475c');
  circ(c, dx + 38 * df, dy - 42, 2.4, '#22303f');
  for (const s of [-1, 1]) {
    line(c, dx + 34 * df, dy - 46, dx + (30 + s * 7) * df, dy - 62, '#8a5f36', 3);
    line(c, dx + (32 + s * 5) * df, dy - 56, dx + (26 + s * 9) * df, dy - 64, '#8a5f36', 2.4);
  }
  for (const lx of [-20, -10, 14, 24]) line(c, dx + lx, dy + 12, dx + lx, dy + 42, '#a4713f', 5);
  circ(c, dx - 30 * df, dy - 6, 6, '#f7f1e3');
  // flower patches (difference: patch colour, bottom left)
  const patch = P(side, '#e5638c', '#f2b705');
  for (let i = 0; i < 9; i++) flower(c, 52 + (i % 3) * 26 + rng.range(-4, 4), 392 + Math.floor(i / 3) * 14, patch, 1.15);
  for (let i = 0; i < 10; i++) flower(c, rng.range(400, 560), rng.range(398, 424), rng.pick(['#ffffff', '#e5638c', '#a78bda']), 0.95);
  for (let i = 0; i < 26; i++) { // grass tufts
    const x = rng.range(8, 572), y = rng.range(356, 426);
    line(c, x, y, x - 3, y - 9, '#3d7a44', 2); line(c, x + 3, y, x + 5, y - 8, '#3d7a44', 2);
  }
  // pond corner + rocks
  ell(c, 540, 416, 52, 15, '#7fc4d9'); ell(c, 528, 412, 26, 7, '#a8dcee');
  ell(c, 196, 404, 16, 9, '#9aa5ad'); ell(c, 216, 410, 11, 7, '#7d8891');
  person(c, 238, 352, 48, '#b84a39', '#38618c', '#f2b705');
}

// ------------------------------------------------------------ 3. Market street
function paintMarket(c, side, t) {
  const rng = new Rng(303);
  skyGrad(c, [[0, '#f9d976'], [0.4, '#fbe8b8'], [1, '#fbe8b8']]);
  circ(c, 516, 54, 24, '#ffb84d');
  cloud(c, 96, 46, 0.85, 'rgba(255,255,255,0.9)');
  cloud(c, 392, 38, 0.7, 'rgba(255,255,255,0.85)');
  // clock tower at the end of the street (difference: the time)
  rr(c, 252, 84, 76, 196, 4, '#e8d5b5');
  tri(c, 244, 88, 336, 88, 290, 34, '#b84a39');
  circ(c, 290, 52, 5, '#f2b705');
  circ(c, 290, 128, 30, '#f7f1e3');
  c.beginPath(); c.arc(290, 128, 30, 0, Math.PI * 2);
  c.strokeStyle = '#5b4632'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 290 + Math.cos(a) * 24, 128 + Math.sin(a) * 24, 290 + Math.cos(a) * 28, 128 + Math.sin(a) * 28, '#5b4632', 2.4);
  }
  const hourA = P(side, -Math.PI / 2 + 0.9, -Math.PI / 2 + 2.4); // ~10:10 vs ~4:50
  const minA = P(side, -Math.PI / 2 + 1.05, -Math.PI / 2 - 1.05);
  line(c, 290, 128, 290 + Math.cos(hourA) * 15, 128 + Math.sin(hourA) * 15, '#22303f', 4.5);
  line(c, 290, 128, 290 + Math.cos(minA) * 22, 128 + Math.sin(minA) * 22, '#22303f', 3);
  circ(c, 290, 128, 3.4, '#b84a39');
  windowLit(c, 278, 186, 24, 34, false, '#8a6b4a');
  rr(c, 272, 232, 36, 48, 16, '#6b4a2f');
  // street buildings, both sides
  const building = (x, w, wall, roof) => {
    rr(c, x, 96, w, 214, 3, wall);
    tri(c, x - 4, 100, x + w + 4, 100, x + w / 2, 66, roof);
  };
  building(8, 118, '#f3e3c2', '#b84a39');
  building(132, 104, '#f7dcc0', '#38618c');
  building(348, 104, '#e6efdc', '#7a9e43');
  building(458, 114, '#f6e3e0', '#8a5a8e');
  // upper windows; one flower box is a difference (present / gone)
  windowLit(c, 30, 122, 24, 32, false); windowLit(c, 76, 122, 24, 32, true);
  windowLit(c, 156, 122, 24, 32, true); windowLit(c, 196, 122, 24, 32, false);
  windowLit(c, 372, 122, 24, 32, false); windowLit(c, 412, 122, 24, 32, true);
  windowLit(c, 482, 122, 24, 32, true); windowLit(c, 524, 122, 24, 32, false);
  if (!side) {
    rr(c, 26, 156, 32, 10, 3, '#8a5f36');
    for (let i = 0; i < 4; i++) flower(c, 32 + i * 8, 158, '#e5638c', 0.8);
  }
  rr(c, 478, 156, 32, 10, 3, '#8a5f36');
  for (let i = 0; i < 4; i++) flower(c, 484 + i * 8, 158, '#f2b705', 0.8);
  // lantern strings across the street; one lantern is a difference
  const lantern = (x, y, col) => {
    line(c, x, y - 12, x, y - 6, '#5b4632', 2);
    ell(c, x, y + 4, 9, 11, col);
    line(c, x - 9, y + 4, x + 9, y + 4, 'rgba(0,0,0,0.18)', 2);
    circ(c, x, y + 4, 12, 'rgba(255,190,90,0.14)');
  };
  c.beginPath(); c.moveTo(20, 176); c.quadraticCurveTo(290, 216, 560, 172);
  c.strokeStyle = '#5b4632'; c.lineWidth = 2; c.stroke();
  const lanternCols = ['#d64541', '#f2b705', '#177e89', '#e5638c', '#7a9e43', '#e4572e', '#38618c'];
  for (let i = 0; i < 7; i++) {
    const u = 0.08 + i * 0.14;
    const x = 20 + 540 * u, y = 176 + 40 * 2 * u * (1 - u) - 4 * u + 8;
    if (i === 2 && side) continue; // the missing lantern
    lantern(x, y, lanternCols[i]);
  }
  // cobbled street
  c.fillStyle = '#cbb59a'; c.fillRect(0, 310, 580, 120);
  for (let i = 0; i < 70; i++) {
    ell(c, rng.range(10, 570), rng.range(318, 424), rng.range(9, 16), rng.range(4, 6), rng.pick(['#bfa888', '#d8c4a6', '#b39d7c']));
  }
  // left stall: striped awning (difference: stripe colour) + fruit (difference: fruit colour)
  const stall = (x, stripeA, stripeB) => {
    rr(c, x, 292, 128, 14, 3, '#8a5f36');
    rr(c, x + 6, 306, 10, 52, 3, '#6b4a2f'); rr(c, x + 112, 306, 10, 52, 3, '#6b4a2f');
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.moveTo(x - 6 + i * 17.5, 246); c.lineTo(x + 11.5 + i * 17.5, 246);
      c.lineTo(x + 15 + i * 17.5, 278); c.lineTo(x - 2.5 + i * 17.5, 278);
      c.closePath(); c.fillStyle = i % 2 ? stripeB : stripeA; c.fill();
    }
    line(c, x + 2, 278, x + 2, 306, '#6b4a2f', 4); line(c, x + 126, 278, x + 126, 306, '#6b4a2f', 4);
  };
  stall(30, P(side, '#d64541', '#177e89'), '#f7f1e3');
  const fruit = P(side, '#f28c28', '#c0392b');
  for (let crate = 0; crate < 3; crate++) {
    const cx = 44 + crate * 42;
    rr(c, cx, 322, 38, 26, 3, '#b5824e');
    for (let i = 0; i < 6; i++) circ(c, cx + 8 + (i % 3) * 11, 318 - Math.floor(i / 3) * 9, 6, crate === 1 ? fruit : ['#7a9e43', '#f2b705', '#e5638c'][crate]);
  }
  person(c, 196, 356, 56, '#177e89', '#33475c', '#f2b705');
  // right stall: parasol (difference: pattern) + bread + price sign (difference: price)
  stall(422, '#38618c', '#f7f1e3');
  for (let i = 0; i < 5; i++) ell(c, 446 + i * 22, 318, 13, 8, '#e0aa6e');
  for (let i = 0; i < 4; i++) ell(c, 456 + i * 22, 336, 12, 7, '#c98d4e');
  line(c, 486, 300, 486, 216, '#6b4a2f', 4);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.beginPath(); c.moveTo(486, 216);
    c.arc(486, 216, 62, a0, a1); c.closePath();
    c.fillStyle = i % 2 ? '#f7f1e3' : P(side, '#e5638c', '#7a9e43'); c.fill();
  }
  rr(c, 352, 330, 56, 44, 5, '#33475c');
  txt(c, 'FRESH', 380, 344, 13, '#f7f1e3');
  txt(c, P(side, '5 coins', '8 coins'), 380, 362, 14, '#ffd97a');
  line(c, 362, 374, 356, 396, '#5b4632', 4); line(c, 398, 374, 404, 396, '#5b4632', 4);
  // middle stall with jars, people, cat (difference: cat colour)
  rr(c, 238, 322, 104, 12, 3, '#8a5f36');
  rr(c, 246, 334, 9, 40, 3, '#6b4a2f'); rr(c, 326, 334, 9, 40, 3, '#6b4a2f');
  const jarCols = ['#d64541', '#f2b705', '#177e89', '#e5638c', '#7a9e43'];
  for (let i = 0; i < 5; i++) {
    rr(c, 248 + i * 19, 296, 15, 26, 5, jarCols[i]);
    rr(c, 250 + i * 19, 291, 11, 6, 2, '#5b4632');
  }
  person(c, 224, 384, 60, '#b84a39', '#5b4632');
  person(c, 430, 408, 54, '#38618c', '#33475c', '#f7f1e3');
  person(c, 120, 402, 50, '#7a9e43', '#6b4a2f');
  cat(c, 512, 400, 1.05, P(side, '#e08a3c', '#4a4a55'));
  // bunting + barrels
  rr(c, 172, 368, 28, 36, 8, '#8a5f36');
  line(c, 172, 380, 200, 380, 'rgba(0,0,0,0.25)', 3);
}

// --------------------------------------------------------------- 4. Greenhouse
function paintGreenhouse(c, side, t) {
  const rng = new Rng(404);
  skyGrad(c, [[0, '#bfe6d8'], [0.6, '#e8f6ec'], [1, '#e8f6ec']]);
  circ(c, 500, 58, 30, 'rgba(255,205,90,0.5)');
  circ(c, 500, 58, 21, '#ffd97a');
  cloud(c, 120, 50, 0.8, 'rgba(255,255,255,0.75)');
  // glasshouse frame: arches + panes
  c.strokeStyle = 'rgba(70,110,105,0.55)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.arc(290, 330, 268 - i * 6, Math.PI, Math.PI * 2); c.stroke();
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    line(c, 290 + Math.cos(a) * 262, 330 + Math.sin(a) * 262, 290, 330, 'rgba(70,110,105,0.35)', 2);
  }
  for (const y of [110, 180, 250]) line(c, 30, y, 550, y, 'rgba(70,110,105,0.4)', 2.5);
  // floor tiles
  c.fillStyle = '#d9c8a9'; c.fillRect(0, 356, 580, 74);
  for (let x = 0; x < 580; x += 46) line(c, x, 356, x - 14, 430, '#c2ab84', 2.5);
  line(c, 0, 388, 580, 388, '#c2ab84', 2.5); line(c, 0, 356, 580, 356, '#b39d7c', 3);
  // back shelf with small pots
  rr(c, 36, 238, 508, 10, 3, '#8a5f36');
  const potCols = ['#c96f4a', '#38618c', '#7a9e43', '#e5638c', '#f2b705'];
  for (let i = 0; i < 12; i++) {
    const x = 58 + i * 43;
    tri(c, x - 11, 238, x + 11, 238, x + 7, 218, potCols[i % 5]);
    tri(c, x - 11, 238, x + 11, 238, x - 7, 218, potCols[i % 5]);
    for (let j = 0; j < 4; j++) {
      const a = -Math.PI / 2 + (j - 1.5) * 0.45;
      ell(c, x + Math.cos(a) * 12, 212 + Math.sin(a) * 10, 9, 4.5, j % 2 ? '#3d7a44' : '#57a05a', a);
    }
    if (i % 3 === 0) circ(c, x, 196, 5, ['#e5638c', '#f2b705', '#ffffff'][i % 3]);
  }
  // hanging pots; one is a difference (present / gone)
  const hanging = (x, y, col) => {
    line(c, x, 60, x, y - 14, '#6b4a2f', 2);
    tri(c, x - 17, y, x + 17, y, x + 11, y + 24, col);
    tri(c, x - 17, y, x + 17, y, x - 11, y + 24, col);
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2;
      ell(c, x + Math.cos(a) * 15, y - 6 + Math.sin(a) * 7, 10, 5, j % 2 ? '#2f6b4f' : '#57a05a', a);
    }
    circ(c, x, y - 12, 5, '#e5638c');
  };
  hanging(96, 118, '#c96f4a');
  if (!side) hanging(210, 96, '#38618c');
  hanging(330, 112, '#7a9e43');
  hanging(452, 92, '#c96f4a');
  // big monstera, left (difference: an extra leaf)
  const leaf = (x, y, a, s) => {
    ell(c, x, y, 26 * s, 15 * s, '#2f7a4d', a);
    line(c, x - Math.cos(a) * 22 * s, y - Math.sin(a) * 22 * s, x + Math.cos(a) * 22 * s, y + Math.sin(a) * 22 * s, '#256b40', 2.5);
  };
  tri(c, 52, 356, 116, 356, 104, 300, '#c96f4a');
  tri(c, 52, 356, 116, 356, 64, 300, '#b85f3a');
  rr(c, 48, 292, 72, 14, 4, '#d97f57');
  line(c, 84, 296, 60, 240, '#2f6b4f', 4); line(c, 84, 296, 108, 236, '#2f6b4f', 4);
  line(c, 84, 296, 84, 224, '#2f6b4f', 4);
  leaf(52, 228, -0.7, 1); leaf(118, 224, 0.7, 1); leaf(84, 206, -0.1, 1.1);
  leaf(40, 268, -1.1, 0.85); leaf(128, 264, 1.1, 0.85);
  if (side) leaf(84, 258, 0.15, 0.95);
  // potting bench, centre, with seed packets (difference: the letter)
  rr(c, 196, 322, 188, 12, 3, '#8a5f36');
  rr(c, 206, 334, 10, 40, 3, '#6b4a2f'); rr(c, 364, 334, 10, 40, 3, '#6b4a2f');
  rr(c, 196, 362, 188, 8, 3, '#a4713f');
  for (let i = 0; i < 4; i++) {
    const x = 214 + i * 30;
    rr(c, x, 288, 24, 34, 3, ['#f7f1e3', '#fbe8b8', '#e6efdc', '#f6e3e0'][i]);
    circ(c, x + 12, 300, 6, potCols[i]);
    line(c, x + 5, 312, x + 19, 312, '#9aa5ad', 2);
  }
  rr(c, 336, 284, 34, 38, 4, '#f7f1e3');
  txt(c, P(side, 'A', 'B'), 353, 304, 24, '#b84a39');
  // tools + small pots under bench
  line(c, 238, 362, 228, 392, '#6b4a2f', 4); tri(c, 220, 392, 236, 392, 228, 404, '#9aa5ad');
  tri(c, 300, 392, 332, 392, 324, 366, '#38618c'); tri(c, 300, 392, 332, 392, 308, 366, '#2f5276');
  // watering can (difference: colour), right
  const can = P(side, '#d64541', '#f2b705');
  rr(c, 452, 330, 52, 38, 8, can);
  line(c, 504, 340, 538, 318, can, 9);
  circ(c, 542, 316, 8, can);
  c.beginPath(); c.arc(478, 330, 20, Math.PI, Math.PI * 2);
  c.strokeStyle = can; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 5; i++) circ(c, 540 + rng.range(-4, 10), 332 + i * 7, 2.4, '#7fc4d9');
  // tall sunflower, right (difference: petal colour) + flower bed
  line(c, 532, 368, 532, 252, '#3d7a44', 5);
  ell(c, 516, 316, 16, 7, '#57a05a', -0.6); ell(c, 548, 292, 16, 7, '#57a05a', 0.6);
  const petal = P(side, '#f2b705', '#e5638c');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ell(c, 532 + Math.cos(a) * 22, 238 + Math.sin(a) * 22, 13, 6, petal, a);
  }
  circ(c, 532, 238, 16, '#6b4a2f');
  for (let i = 0; i < 14; i++) circ(c, 532 + rng.range(-11, 11), 238 + rng.range(-11, 11), 2, '#8a5f36');
  // flower bed along the front (difference: cluster colour, bottom centre-left)
  const bed = P(side, '#e5638c', '#a78bda');
  for (let i = 0; i < 8; i++) flower(c, 150 + i * 22, 414 + (i % 2) * 8, bed, 1.2);
  for (let i = 0; i < 7; i++) flower(c, 402 + i * 24, 416 - (i % 2) * 6, ['#ffffff', '#f2b705', '#e5638c'][i % 3], 1.1);
  // butterfly (difference: colour) with a dotted trail
  const bx = 392, by = 168 + Math.sin(t * 1.4) * 4;
  for (let i = 0; i < 5; i++) circ(c, bx - 26 - i * 13, by + 16 + Math.sin(i * 1.2) * 6, 2, 'rgba(90,110,130,0.6)');
  const wing = P(side, '#7c4dbd', '#e4572e');
  ell(c, bx - 11, by - 6, 13, 8, wing, -0.6); ell(c, bx + 11, by - 6, 13, 8, wing, 0.6);
  ell(c, bx - 9, by + 7, 10, 6.5, wing, 0.5); ell(c, bx + 9, by + 7, 10, 6.5, wing, -0.5);
  ell(c, bx, by, 3.4, 11, '#33475c');
  line(c, bx - 2, by - 10, bx - 9, by - 19, '#33475c', 2);
  line(c, bx + 2, by - 10, bx + 9, by - 19, '#33475c', 2);
  // terracotta stack + sprout (difference: a mushroom appears)
  tri(c, 404, 356, 446, 356, 438, 326, '#c96f4a'); tri(c, 404, 356, 446, 356, 412, 326, '#b85f3a');
  if (side) {
    rr(c, 158, 380, 9, 16, 4, '#f7f1e3');
    c.beginPath(); c.arc(162, 382, 16, Math.PI, Math.PI * 2); c.closePath();
    c.fillStyle = '#d64541'; c.fill();
    circ(c, 154, 374, 3, '#ffffff'); circ(c, 168, 370, 2.6, '#ffffff');
  } else {
    flower(c, 162, 398, '#ffffff', 1.1);
  }
}

// ------------------------------------------------------------- 5. Train station
function paintStation(c, side, t) {
  const rng = new Rng(505);
  skyGrad(c, [[0, '#a8c8e0'], [0.5, '#e6eef2'], [1, '#e6eef2']]);
  cloud(c, 110, 44, 0.9, 'rgba(255,255,255,0.95)');
  cloud(c, 452, 36, 0.75, 'rgba(255,255,255,0.9)');
  // hills + signal gantry behind the train
  c.beginPath(); c.moveTo(0, 190);
  c.quadraticCurveTo(140, 120, 290, 176); c.quadraticCurveTo(440, 124, 580, 182);
  c.lineTo(580, 210); c.lineTo(0, 210); c.closePath(); c.fillStyle = '#8aa893'; c.fill();
  pine(c, 52, 196, 66); pine(c, 528, 198, 72); pine(c, 96, 202, 48, '#35755a');
  // station building strip across the top-left with the platform sign (difference: number)
  rr(c, 0, 64, 300, 16, 4, '#5b4632');
  rr(c, 18, 84, 210, 46, 6, '#22303f');
  txt(c, `PLATFORM ${P(side, 2, 3)}`, 123, 108, 27, '#f7f1e3');
  // hanging clock (difference: the time)
  line(c, 392, 64, 392, 88, '#33475c', 4);
  circ(c, 392, 116, 29, '#f7f1e3');
  c.beginPath(); c.arc(392, 116, 29, 0, Math.PI * 2);
  c.strokeStyle = '#22303f'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 392 + Math.cos(a) * 22, 116 + Math.sin(a) * 22, 392 + Math.cos(a) * 26, 116 + Math.sin(a) * 26, '#22303f', 2.2);
  }
  const hA = P(side, -Math.PI / 2 + 1.57, -Math.PI / 2 + 4.2);
  const mA = P(side, -Math.PI / 2, -Math.PI / 2 + 2.6);
  line(c, 392, 116, 392 + Math.cos(hA) * 14, 116 + Math.sin(hA) * 14, '#22303f', 4.5);
  line(c, 392, 116, 392 + Math.cos(mA) * 20, 116 + Math.sin(mA) * 20, '#22303f', 3);
  circ(c, 392, 116, 3.2, '#d64541');
  // lamp posts; one lamp is a difference (lit / dark)
  const lamp = (x, lit) => {
    line(c, x, 330, x, 196, '#33475c', 5);
    circ(c, x, 186, 13, '#33475c');
    circ(c, x, 186, 8.5, lit ? '#ffd97a' : '#7d8891');
    if (lit) circ(c, x, 186, 22, 'rgba(255,214,110,0.2)');
  };
  lamp(44, P(side, true, false));
  lamp(544, true);
  // the train: three carriages, stripe is a difference
  const stripe = P(side, '#d64541', '#177e89');
  rr(c, 66, 196, 452, 96, 14, '#e8e2d4');
  rr(c, 66, 196, 452, 26, 12, '#38618c');
  rr(c, 66, 262, 452, 16, 4, stripe);
  rr(c, 66, 278, 452, 14, 4, '#33475c');
  for (const wx of [120, 272, 424]) { circ(c, wx, 300, 15, '#22303f'); circ(c, wx, 300, 6, '#7d8891'); }
  for (const wx of [180, 332, 484]) { circ(c, wx, 300, 15, '#22303f'); circ(c, wx, 300, 6, '#7d8891'); }
  // carriage doors + windows; one passenger is a difference (present / gone)
  for (let car = 0; car < 3; car++) {
    const x0 = 82 + car * 152;
    rr(c, x0 + 108, 228, 34, 64, 5, '#c9d4dc');
    windowLit(c, x0 + 114, 234, 22, 26, false, '#7d8891');
    for (let wI = 0; wI < 3; wI++) {
      const x = x0 + wI * 36;
      rr(c, x, 230, 30, 34, 5, '#a8c8dc');
      c.beginPath(); c.moveTo(x + 4, 260); c.lineTo(x + 18, 234); c.lineTo(x + 26, 234); c.lineTo(x + 12, 260);
      c.closePath(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    }
  }
  if (!side) { // passenger silhouette in the middle carriage
    circ(c, 285, 246, 8, '#5b4632');
    ell(c, 285, 264, 11, 8, '#b84a39');
  }
  circ(c, 133, 246, 8, '#33475c'); ell(c, 133, 264, 11, 8, '#38618c');
  circ(c, 437, 246, 8, '#6b4a2f'); ell(c, 437, 264, 11, 8, '#7a9e43');
  txt(c, 'VALLEY LINE', 292, 210, 15, '#f7f1e3');
  // track + platform
  rr(c, 0, 312, 580, 12, 0, '#6d727b');
  for (let x = 8; x < 580; x += 34) rr(c, x, 310, 18, 16, 2, '#5b4632');
  c.fillStyle = '#b8a88f'; c.fillRect(0, 326, 580, 104);
  line(c, 0, 326, 580, 326, '#8a7a5f', 3);
  for (let x = 0; x < 580; x += 58) line(c, x, 326, x, 430, 'rgba(120,100,70,0.4)', 2);
  rr(c, 0, 340, 580, 8, 0, '#f2b705'); // safety line
  // bench + suitcases (difference: suitcase colour)
  rr(c, 196, 372, 120, 10, 4, '#8a5f36');
  rr(c, 196, 348, 120, 9, 4, '#a4713f');
  rr(c, 204, 382, 9, 26, 3, '#5b4632'); rr(c, 300, 382, 9, 26, 3, '#5b4632');
  person(c, 236, 372, 52, '#8a5a8e', '#33475c');
  const caseCol = P(side, '#b84a39', '#38618c');
  rr(c, 336, 368, 40, 42, 7, caseCol);
  line(c, 348, 368, 348, 410, 'rgba(0,0,0,0.25)', 4); line(c, 364, 368, 364, 410, 'rgba(0,0,0,0.25)', 4);
  c.beginPath(); c.arc(356, 368, 11, Math.PI, Math.PI * 2);
  c.strokeStyle = '#5b4632'; c.lineWidth = 4; c.stroke();
  rr(c, 386, 382, 34, 28, 6, '#7a9e43');
  // timetable board (difference: destination word)
  rr(c, 452, 330, 12, 62, 3, '#33475c');
  rr(c, 420, 282, 86, 56, 6, '#f7f1e3');
  c.strokeStyle = '#33475c'; c.lineWidth = 3; c.strokeRect(423, 285, 80, 50);
  txt(c, P(side, 'NORTH', 'SOUTH'), 463, 300, 16, '#22303f');
  for (let i = 0; i < 3; i++) line(c, 432, 314 + i * 9, 494 - i * 14, 314 + i * 9, '#9aa5ad', 3);
  // poster on the left
  rr(c, 24, 330, 64, 84, 5, '#177e89');
  circ(c, 56, 356, 14, '#ffd97a');
  tri(c, 32, 392, 56, 366, 80, 392, '#22303f');
  txt(c, 'SEA', 56, 404, 15, '#f7f1e3');
  // people waiting + pigeons; one pigeon is a difference
  person(c, 140, 410, 62, '#d64541', '#33475c', '#f2b705');
  person(c, 176, 414, 44, '#38618c', '#5b4632');
  const pigeon = (x, y, flip) => {
    ell(c, x, y, 11, 7.5, '#8a97a5');
    circ(c, x + 10 * flip, y - 6, 5, '#5a7186');
    tri(c, x - 10 * flip, y - 2, x - 20 * flip, y + 3, x - 9 * flip, y + 4, '#6d7f8c');
    circ(c, x + 11 * flip, y - 7, 1.4, '#22303f');
  };
  pigeon(452, 416, 1); pigeon(492, 424, -1);
  if (!side) pigeon(512, 404, 1);
  cat(c, 96, 424, 0.8, '#e08a3c');
  for (let i = 0; i < 18; i++) ell(c, rng.range(8, 572), rng.range(356, 426), rng.range(6, 12), 3.4, 'rgba(120,100,70,0.25)');
}

// ---------------------------------------------------------------- 6. Bakery
function paintBakery(c, side, t) {
  const rng = new Rng(606);
  skyGrad(c, [[0, '#f7c8a0'], [0.45, '#fbe3c2'], [1, '#fbe3c2']]);
  circ(c, 64, 56, 23, '#ffb84d');
  cloud(c, 250, 42, 0.85, 'rgba(255,255,255,0.9)');
  cloud(c, 500, 60, 0.7, 'rgba(255,255,255,0.85)');
  gull(c, 380, 84, 0.8, '#8a6b4a');
  // neighbouring buildings
  rr(c, 0, 130, 92, 210, 3, '#e8d5b5');
  tri(c, -4, 134, 96, 134, 46, 96, '#38618c');
  windowLit(c, 16, 160, 22, 30, true); windowLit(c, 52, 160, 22, 30, false);
  windowLit(c, 16, 214, 22, 30, false); windowLit(c, 52, 214, 22, 30, true);
  rr(c, 488, 118, 92, 222, 3, '#f0dcc8');
  tri(c, 484, 122, 584, 122, 534, 82, '#7a9e43');
  windowLit(c, 506, 148, 22, 30, false); windowLit(c, 542, 148, 22, 30, true);
  windowLit(c, 506, 202, 22, 30, true); windowLit(c, 542, 202, 22, 30, false);
  // the bakery building
  rr(c, 104, 108, 372, 232, 4, '#fdf3e0');
  for (let y = 124; y < 340; y += 22) line(c, 104, y, 476, y, 'rgba(190,150,100,0.25)', 2);
  tri(c, 94, 112, 486, 112, 290, 52, '#b84a39');
  for (let i = 0; i < 9; i++) line(c, 128 + i * 40, 108 - Math.abs(i - 4) * -2, 290, 56, 'rgba(120,50,35,0.35)', 2);
  rr(c, 404, 66, 22, 36, 3, '#9a6b42'); // chimney
  circ(c, 415, 54, 8, 'rgba(255,255,255,0.8)'); circ(c, 426, 40, 10, 'rgba(255,255,255,0.7)');
  // round attic window in the gable (difference: lit / dark)
  circ(c, 290, 88, 15, '#5b4632');
  circ(c, 290, 88, 11.5, P(side, '#ffd97a', '#33475c'));
  line(c, 290, 77, 290, 99, '#5b4632', 2.5); line(c, 279, 88, 301, 88, '#5b4632', 2.5);
  // sign board (difference: the word)
  rr(c, 176, 122, 228, 48, 10, '#5b3a24');
  rr(c, 182, 128, 216, 36, 8, '#f7e8c8');
  txt(c, P(side, 'THE BAKE HOUSE', 'THE CAKE HOUSE'), 290, 147, 24, '#7a3b1e');
  // croissant emblems flanking the sign
  const croissant = (x, y, s) => {
    ell(c, x, y, 16 * s, 9 * s, '#e0aa6e');
    ell(c, x - 12 * s, y + 3 * s, 8 * s, 6 * s, '#c98d4e', 0.6);
    ell(c, x + 12 * s, y + 3 * s, 8 * s, 6 * s, '#c98d4e', -0.6);
    line(c, x - 6 * s, y - 7 * s, x - 6 * s, y + 7 * s, '#b57a3e', 2);
    line(c, x + 6 * s, y - 7 * s, x + 6 * s, y + 7 * s, '#b57a3e', 2);
  };
  croissant(146, 146, 1); croissant(434, 146, 1);
  // striped awning (difference: stripe colour)
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    c.moveTo(116 + i * 29, 188); c.lineTo(145 + i * 29, 188);
    c.lineTo(149 + i * 29, 216); c.lineTo(112 + i * 29, 216);
    c.closePath(); c.fillStyle = i % 2 ? '#f7f1e3' : P(side, '#d64541', '#177e89'); c.fill();
    circ(c, 126 + i * 29, 216, 8, i % 2 ? '#f7f1e3' : P(side, '#d64541', '#177e89'));
  }
  // display window with cakes (difference: the tall cake's colour)
  rr(c, 122, 226, 196, 104, 6, '#5b4632');
  rr(c, 128, 232, 184, 92, 4, '#fdeed3');
  line(c, 128, 282, 312, 282, '#c9a86a', 4);
  const cake = (x, y, w, cols) => {
    cols.forEach((col, i) => rr(c, x - w / 2 + i * 5, y - (i + 1) * 15, w - i * 10, 15, 4, col));
    circ(c, x, y - cols.length * 15 - 4, 4.5, '#d64541');
  };
  cake(162, 282, 52, ['#f6e3e0', '#e5638c', '#f7f1e3']);
  cake(220, 282, 56, P(side, ['#8a5a36', '#c98d4e', '#f2b705'], ['#38618c', '#7fb2d9', '#f7f1e3']));
  cake(278, 282, 48, ['#e6efdc', '#7a9e43']);
  for (let i = 0; i < 4; i++) { // bread loaves on the lower shelf
    ell(c, 152 + i * 44, 306, 19, 11, '#e0aa6e');
    line(c, 142 + i * 44, 300, 150 + i * 44, 306, '#b57a3e', 2.4);
    line(c, 154 + i * 44, 299, 162 + i * 44, 305, '#b57a3e', 2.4);
  }
  // cat in the window corner (difference: present / gone) — drawn over the glass
  if (!side) cat(c, 288, 316, 0.72, '#4a4a55');
  c.beginPath(); c.moveTo(140, 324); c.lineTo(196, 232); c.lineTo(224, 232); c.lineTo(168, 324);
  c.closePath(); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
  // door (difference: colour) with a round window + bell
  rr(c, 348, 226, 74, 114, 8, P(side, '#177e89', '#b84a39'));
  circ(c, 385, 258, 17, '#fdeed3');
  c.beginPath(); c.arc(385, 258, 17, 0, Math.PI * 2);
  c.strokeStyle = '#5b4632'; c.lineWidth = 3.5; c.stroke();
  line(c, 385, 241, 385, 275, '#5b4632', 2.5); line(c, 368, 258, 402, 258, '#5b4632', 2.5);
  circ(c, 412, 292, 4, '#f2b705');
  rr(c, 362, 300, 46, 26, 4, 'rgba(255,255,255,0.22)');
  txt(c, 'OPEN', 385, 314, 14, '#f7f1e3');
  // pavement + street
  c.fillStyle = '#cbb59a'; c.fillRect(0, 340, 580, 90);
  for (let x = 0; x < 580; x += 52) line(c, x, 340, x, 430, 'rgba(120,100,70,0.4)', 2);
  line(c, 0, 340, 580, 340, '#8a7a5f', 3);
  // menu board (difference: the price)
  rr(c, 446, 316, 62, 76, 6, '#33475c');
  txt(c, 'TODAY', 477, 332, 14, '#ffd97a');
  txt(c, 'sourdough', 477, 352, 12.5, '#f7f1e3');
  txt(c, P(side, '4 coins', '6 coins'), 477, 372, 15, '#f7f1e3');
  line(c, 456, 392, 450, 414, '#5b4632', 4); line(c, 498, 392, 504, 414, '#5b4632', 4);
  // bicycle with a basket (difference: flowers in the basket / none)
  const bike = (x, y) => {
    for (const wx of [x - 34, x + 36]) {
      c.beginPath(); c.arc(wx, y, 21, 0, Math.PI * 2);
      c.strokeStyle = '#33475c'; c.lineWidth = 3.5; c.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        line(c, wx - Math.cos(a) * 19, y - Math.sin(a) * 19, wx + Math.cos(a) * 19, y + Math.sin(a) * 19, 'rgba(90,110,130,0.6)', 1.6);
      }
    }
    line(c, x - 34, y, x - 6, y - 26, '#b84a39', 4);
    line(c, x - 6, y - 26, x + 28, y - 30, '#b84a39', 4);
    line(c, x + 28, y - 30, x + 36, y, '#b84a39', 4);
    line(c, x - 6, y - 26, x + 2, y, '#b84a39', 4);
    line(c, x + 2, y, x - 34, y, '#b84a39', 4);
    line(c, x + 28, y - 30, x + 34, y - 42, '#33475c', 4);
    line(c, x - 14, y - 34, x + 2, y - 34, '#5b4632', 5);
  };
  bike(150, 398);
  rr(c, 172, 348, 34, 24, 4, '#b5824e');
  for (let i = 0; i < 3; i++) line(c, 176 + i * 11, 348, 176 + i * 11, 372, '#8a5f36', 2);
  if (!side) {
    flower(c, 182, 350, '#e5638c', 1); flower(c, 194, 348, '#f2b705', 1); flower(c, 188, 344, '#ffffff', 0.9);
  } else {
    croissant(189, 356, 0.8);
  }
  // flower pots by the door + a customer with a bag
  for (const px of [330, 434]) {
    tri(c, px - 14, 372, px + 14, 372, px + 9, 344, '#c96f4a');
    tri(c, px - 14, 372, px + 14, 372, px - 9, 344, '#b85f3a');
    for (let i = 0; i < 4; i++) flower(c, px - 9 + i * 6, 346, ['#e5638c', '#f2b705'][i % 2], 0.85);
  }
  person(c, 262, 408, 62, '#38618c', '#5b4632', '#f2b705');
  rr(c, 282, 380, 20, 26, 3, '#f7e8c8');
  croissant(292, 378, 0.55);
  person(c, 70, 404, 56, '#7a9e43', '#33475c');
  for (let i = 0; i < 12; i++) ell(c, rng.range(8, 572), rng.range(384, 426), rng.range(6, 12), 3.2, 'rgba(120,100,70,0.25)');
}

// -------------------------------------------------------------- 7. Summer beach
function paintBeach(c, side, t) {
  const rng = new Rng(707);
  skyGrad(c, [[0, '#6fc3e7'], [0.42, '#cdeef7'], [1, '#cdeef7']]);
  circ(c, 82, 62, 34, 'rgba(255,205,90,0.4)');
  circ(c, 82, 62, 25, '#ffd97a');
  cloud(c, 250, 48, 0.95, 'rgba(255,255,255,0.95)');
  cloud(c, 470, 70, 0.8, 'rgba(255,255,255,0.9)');
  gull(c, 360, 96, 0.9, '#41586e'); gull(c, 410, 78, 0.7, '#41586e'); gull(c, 170, 110, 0.75, '#5a7186');
  // sea with wave lines
  const sea = c.createLinearGradient(0, 168, 0, 300);
  sea.addColorStop(0, '#2e9db8'); sea.addColorStop(1, '#5cc4d4');
  c.fillStyle = sea; c.fillRect(0, 168, 580, 132);
  c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2.5; c.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = rng.range(8, 540), y = rng.range(178, 282), w = rng.range(14, 36);
    const drift = Math.sin(t * 0.9 + i * 1.7) * 4;
    c.beginPath(); c.arc(x + drift, y, w / 2, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  // sailboat (difference: sail stripe)
  c.beginPath(); c.moveTo(428, 218); c.lineTo(496, 218); c.lineTo(482, 234); c.lineTo(440, 234);
  c.closePath(); c.fillStyle = '#b84a39'; c.fill();
  line(c, 462, 218, 462, 146, '#5b4632', 4);
  tri(c, 468, 152, 468, 212, 494, 212, '#f7f1e3');
  tri(c, 456, 160, 456, 212, 432, 212, P(side, '#f2b705', '#e5638c'));
  tri(c, 462, 146, 462, 158, 480, 152, '#d64541');
  // swimmers' heads + a ring
  circ(c, 150, 238, 8, '#f2c49b'); ell(c, 150, 250, 15, 6, 'rgba(255,255,255,0.7)');
  circ(c, 300, 258, 8, '#c98d64'); ell(c, 300, 270, 15, 6, 'rgba(255,255,255,0.7)');
  circ(c, 212, 272, 13, '#d64541'); circ(c, 212, 272, 7, '#5cc4d4');
  // sand
  const sand = c.createLinearGradient(0, 292, 0, 430);
  sand.addColorStop(0, '#f7e3ae'); sand.addColorStop(1, '#eecf8f');
  c.fillStyle = sand; c.fillRect(0, 292, 580, 138);
  c.beginPath(); c.moveTo(0, 296);
  for (let x = 0; x <= 580; x += 40) c.quadraticCurveTo(x + 20, 288 + Math.sin(x) * 3, x + 40, 296);
  c.lineTo(580, 306); c.lineTo(0, 306); c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
  for (let i = 0; i < 40; i++) circ(c, rng.range(6, 574), rng.range(316, 424), rng.range(1.2, 2.6), 'rgba(190,150,80,0.5)');
  // palm tree (difference: coconut count)
  c.beginPath(); c.moveTo(66, 392); c.quadraticCurveTo(74, 300, 104, 238);
  c.strokeStyle = '#8a5f36'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.95 + i * 0.19);
    c.beginPath(); c.moveTo(106, 234);
    c.quadraticCurveTo(106 + Math.cos(a) * 52, 234 + Math.sin(a) * 40 - 14, 106 + Math.cos(a) * 84, 234 + Math.sin(a) * 58 + 16);
    c.strokeStyle = i % 2 ? '#2f7a4d' : '#3d995f'; c.lineWidth = 7; c.stroke();
  }
  circ(c, 98, 242, 8, '#6b4a2f'); circ(c, 114, 244, 8, '#7d5633');
  if (!side) circ(c, 106, 254, 7.5, '#6b4a2f');
  // big striped umbrella (difference: stripe colour) + towel + beach ball (difference: pattern)
  line(c, 238, 392, 252, 292, '#8a5f36', 5);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.beginPath(); c.moveTo(254, 292); c.arc(254, 292, 86, a0, a1); c.closePath();
    c.fillStyle = i % 2 ? '#f7f1e3' : P(side, '#d64541', '#177e89'); c.fill();
  }
  circ(c, 254, 204, 5, '#f2b705');
  rr(c, 196, 392, 96, 30, 5, '#38618c');
  for (let i = 0; i < 4; i++) rr(c, 196, 396 + i * 7, 96, 3.4, 2, '#f7f1e3');
  person(c, 330, 404, 54, '#e5638c', '#f2b705', '#f7f1e3');
  const ballCols = P(side, ['#d64541', '#f7f1e3', '#38618c'], ['#7a9e43', '#f7f1e3', '#f2b705']);
  circ(c, 150, 398, 19, ballCols[1]);
  c.beginPath(); c.arc(150, 398, 19, Math.PI * 0.7, Math.PI * 1.45); c.lineTo(150, 398); c.closePath();
  c.fillStyle = ballCols[0]; c.fill();
  c.beginPath(); c.arc(150, 398, 19, -Math.PI * 0.25, Math.PI * 0.55); c.lineTo(150, 398); c.closePath();
  c.fillStyle = ballCols[2]; c.fill();
  circ(c, 150, 398, 4, '#f7f1e3');
  // sandcastle with a flag (difference: flag colour) + bucket
  rr(c, 420, 368, 74, 44, 4, '#e8c98a');
  rr(c, 412, 340, 26, 72, 4, '#e8c98a'); rr(c, 476, 340, 26, 72, 4, '#e8c98a');
  for (const bx of [412, 476]) for (let i = 0; i < 3; i++) rr(c, bx + i * 9, 332, 6, 10, 2, '#e8c98a');
  rr(c, 444, 384, 26, 28, 12, '#c9a86a');
  line(c, 457, 368, 457, 322, '#8a5f36', 3.5);
  tri(c, 457, 322, 457, 338, 483, 330, P(side, '#e4572e', '#38618c'));
  tri(c, 404, 412, 436, 412, 430, 384, '#38618c'); tri(c, 404, 412, 436, 412, 410, 384, '#2f5276');
  // lifeguard tower, right
  for (const lx of [522, 556]) line(c, lx, 404, lx + (lx < 540 ? 6 : -6), 322, '#8a5f36', 6);
  line(c, 524, 372, 556, 348, '#a4713f', 4); line(c, 556, 372, 524, 348, '#a4713f', 4);
  rr(c, 512, 286, 62, 40, 5, '#f7f1e3');
  tri(c, 506, 290, 580, 290, 543, 262, '#d64541');
  windowLit(c, 530, 296, 26, 22, false, '#8a5f36');
  // ice-cream cart, left (difference: scoop flavour)
  rr(c, 18, 356, 74, 40, 6, '#f7f1e3');
  rr(c, 18, 356, 74, 12, 6, '#e5638c');
  circ(c, 36, 404, 11, '#33475c'); circ(c, 76, 404, 11, '#33475c');
  line(c, 55, 356, 55, 316, '#8a5f36', 4);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.beginPath(); c.moveTo(55, 316); c.arc(55, 316, 44, a0, a1); c.closePath();
    c.fillStyle = i % 2 ? '#f7f1e3' : '#e5638c'; c.fill();
  }
  tri(c, 108, 372, 124, 372, 116, 396, '#e0aa6e');
  circ(c, 116, 364, 11, P(side, '#f6c6d8', '#8a5a36'));
  circ(c, 116, 352, 4, '#d64541');
  // crab (difference: present / gone) + starfish (difference: colour) + shells
  if (!side) {
    ell(c, 368, 416, 17, 11, '#d64541');
    circ(c, 362, 406, 3.4, '#22303f'); circ(c, 374, 406, 3.4, '#22303f');
    circ(c, 346, 404, 8, '#e4572e'); circ(c, 390, 404, 8, '#e4572e');
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
      line(c, 368 + s * 14, 418 + i * 3, 368 + s * (26 + i * 3), 424 + i * 2, '#b83a17', 3);
  }
  star(c, 96, 330, 13, P(side, '#e4572e', '#7c4dbd'));
  star(c, 520, 424, 10, '#f2b705');
  for (let i = 0; i < 8; i++) {
    const x = rng.range(20, 560), y = rng.range(330, 420);
    c.beginPath(); c.arc(x, y, rng.range(5, 8), Math.PI, Math.PI * 2); c.closePath();
    c.fillStyle = rng.pick(['#f6c6d8', '#ffffff', '#f2d5a0']); c.fill();
  }
  person(c, 392, 376, 48, '#177e89', '#d64541', '#f2b705');
}

// -------------------------------------------------------------- 8. Old library
function paintLibrary(c, side, t) {
  const rng = new Rng(808);
  skyGrad(c, [[0, '#3a2f42'], [1, '#57455c']]);
  // arched window with the moon, centre back
  rr(c, 238, 34, 104, 168, 52, '#5b4632');
  rr(c, 246, 42, 88, 152, 44, '#1d2b45');
  for (let i = 0; i < 26; i++) circ(c, 252 + rng.range(0, 76), 50 + rng.range(0, 130), rng.range(0.9, 1.9), '#f7f1e3');
  circ(c, 306, 84, 17, '#f7e8b8'); circ(c, 298, 78, 14, '#1d2b45');
  line(c, 290, 42, 290, 194, '#5b4632', 4); line(c, 246, 118, 334, 118, '#5b4632', 4);
  // bookcases left and right; one fat book is a difference (spine colour)
  const bookcase = (x, w, fatBook) => {
    rr(c, x, 30, w, 316, 4, '#4a3220');
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = 104 + shelf * 76;
      rr(c, x + 6, y, w - 12, 8, 2, '#6b4a2f');
      let bx = x + 12;
      while (bx < x + w - 24) {
        const bw = rng.range(10, 17), bh = rng.range(46, 62);
        const isFat = fatBook && shelf === 1 && bx > x + w * 0.55 && bx < x + w * 0.55 + 20;
        rr(c, bx, y - bh, isFat ? 20 : bw, bh, 2,
          isFat ? P(side, '#d64541', '#177e89')
            : rng.pick(['#8a4a3a', '#38618c', '#7a9e43', '#c9a86a', '#7c4dbd', '#b85f3a', '#2f6b4f', '#e0d5b8']));
        line(c, bx + 3, y - bh + 8, bx + (isFat ? 17 : bw - 3), y - bh + 8, 'rgba(247,241,227,0.65)', 2);
        bx += (isFat ? 20 : bw) + 2.5;
        if (rng.chance(0.08)) bx += 12; // a gap on the shelf
      }
    }
  };
  bookcase(14, 196, true);
  bookcase(370, 196, false);
  // framed picture between window and right case (difference: sun / moon)
  rr(c, 238, 216, 104, 74, 5, '#8a6b2f');
  rr(c, 246, 224, 88, 58, 3, P(side, '#bfe3f2', '#2b3a5c'));
  if (!side) { circ(c, 308, 244, 12, '#ffd97a'); }
  else { circ(c, 308, 244, 11, '#f7e8b8'); circ(c, 302, 240, 9, '#2b3a5c'); star(c, 268, 240, 5, '#f7f1e3'); }
  tri(c, 246, 282, 282, 252, 312, 282, '#4e8a4c');
  tri(c, 282, 282, 312, 258, 334, 282, '#3d7a44');
  // wall clock, left of window (difference: the time) — over the left case edge
  circ(c, 228, 66, 24, '#f7f1e3');
  c.beginPath(); c.arc(228, 66, 24, 0, Math.PI * 2);
  c.strokeStyle = '#8a6b2f'; c.lineWidth = 4; c.stroke();
  const hA = P(side, -Math.PI / 2 + 2.6, -Math.PI / 2 + 0.5);
  const mA = P(side, -Math.PI / 2 + 3.6, -Math.PI / 2 - 0.8);
  line(c, 228, 66, 228 + Math.cos(hA) * 12, 66 + Math.sin(hA) * 12, '#22303f', 4);
  line(c, 228, 66, 228 + Math.cos(mA) * 17, 66 + Math.sin(mA) * 17, '#22303f', 2.8);
  circ(c, 228, 66, 2.8, '#b84a39');
  // floor + rug
  c.fillStyle = '#5b4230'; c.fillRect(0, 346, 580, 84);
  for (let x = 0; x < 580; x += 72) line(c, x, 346, x - 20, 430, 'rgba(40,26,16,0.5)', 2.5);
  ell(c, 290, 398, 196, 30, '#7a3b4a');
  ell(c, 290, 398, 168, 23, '#c9a86a');
  ell(c, 290, 398, 140, 17, '#8a4a5a');
  // reading table with lamp (difference: shade colour), open book (difference: page number)
  rr(c, 196, 330, 188, 12, 4, '#6b4a2f');
  rr(c, 208, 342, 11, 52, 3, '#4a3220'); rr(c, 361, 342, 11, 52, 3, '#4a3220');
  circ(c, 222, 292, 30, 'rgba(255,214,110,0.16)');
  line(c, 222, 330, 222, 288, '#8a6b2f', 5);
  ell(c, 222, 332, 14, 4, '#8a6b2f');
  c.beginPath();
  c.moveTo(196, 288); c.lineTo(248, 288); c.lineTo(236, 254); c.lineTo(208, 254);
  c.closePath(); c.fillStyle = P(side, '#2e9e5b', '#d64541'); c.fill();
  line(c, 196, 288, 248, 288, '#f7e8b8', 3.5);
  // open book
  c.beginPath(); c.moveTo(292, 318); c.quadraticCurveTo(316, 308, 340, 316);
  c.lineTo(340, 332); c.quadraticCurveTo(316, 324, 292, 332); c.closePath();
  c.fillStyle = '#f7f1e3'; c.fill();
  c.beginPath(); c.moveTo(292, 318); c.quadraticCurveTo(268, 308, 244, 316);
  c.lineTo(244, 332); c.quadraticCurveTo(268, 324, 292, 332); c.closePath();
  c.fillStyle = '#efe4c8'; c.fill();
  for (let i = 0; i < 3; i++) {
    line(c, 254, 318 + i * 5, 282, 316 + i * 5, '#9aa5ad', 1.8);
    line(c, 302, 316 + i * 5, 330, 318 + i * 5, '#9aa5ad', 1.8);
  }
  txt(c, P(side, '42', '43'), 320, 328, 12.5, '#5b4632');
  // stack of books + teacup on the table
  rr(c, 348, 316, 38, 9, 2, '#38618c'); rr(c, 352, 307, 32, 9, 2, '#b84a39'); rr(c, 356, 298, 26, 9, 2, '#7a9e43');
  ell(c, 202, 326, 11, 4.5, '#f7f1e3'); rr(c, 195, 315, 15, 10, 4, '#f7f1e3');
  // globe on a stand, right (difference: continent colour)
  line(c, 482, 394, 482, 356, '#6b4a2f', 6);
  ell(c, 482, 398, 26, 7, '#4a3220');
  circ(c, 482, 318, 37, '#7fb2d9');
  const land = P(side, '#7a9e43', '#e0aa6e');
  ell(c, 466, 302, 17, 12, land, -0.4); ell(c, 496, 330, 14, 10, land, 0.5);
  ell(c, 474, 338, 10, 7, land, 0.2); ell(c, 500, 298, 9, 6, land, -0.3);
  c.beginPath(); c.arc(482, 318, 41, Math.PI * 0.65, Math.PI * 1.75);
  c.strokeStyle = '#c9a86a'; c.lineWidth = 4; c.stroke();
  // ladder against the left case (difference: shifted sideways)
  const lx = P(side, 150, 176);
  line(c, lx, 396, lx + 34, 120, '#8a5f36', 6);
  line(c, lx + 34, 396, lx + 68, 120, '#8a5f36', 6);
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    line(c, lx + 34 * u, 396 - 276 * u, lx + 34 + 34 * u, 396 - 276 * u, '#a4713f', 4.5);
  }
  // armchair + sleeping cat (difference: cat colour), left
  rr(c, 52, 316, 84, 66, 16, '#7a3b4a');
  rr(c, 40, 342, 26, 48, 12, '#8a4a5a'); rr(c, 122, 342, 26, 48, 12, '#8a4a5a');
  rr(c, 62, 356, 64, 26, 10, '#96606e');
  cat(c, 94, 362, 0.95, P(side, '#e08a3c', '#4a4a55'));
  circ(c, 130, 336, 3, '#f7f1e3'); circ(c, 138, 326, 4, '#f7f1e3'); circ(c, 148, 314, 5, '#f7f1e3');
  txt(c, 'z', 148, 314, 13, '#f7f1e3');
  // candles + plant on the right case top edge
  for (const cx of [404, 540]) {
    rr(c, cx, 316, 9, 22, 3, '#f7f1e3');
    ell(c, cx + 4.5, 310, 4, 7, '#ffb84d');
    circ(c, cx + 4.5, 312, 13, 'rgba(255,190,90,0.18)');
  }
}

// ------------------------------------------------------------------- levels
// diffs: centre of each planted difference in scene coordinates, with a label
// used for hints and the level-complete recap.
export const LEVELS = [
  {
    name: 'Harbor Dawn', sub: 'Boats, gulls and a lighthouse at first light',
    paint: paintHarbor,
    diffs: [
      { x: 452, y: 82, label: 'the sun shrank' },
      { x: 512, y: 212, label: 'lighthouse stripes changed colour' },
      { x: 262, y: 262, label: 'the big sail changed colour' },
      { x: 262, y: 132, label: 'a gull flew away' },
      { x: 119, y: 369, label: 'the barrel changed colour' },
      { x: 101, y: 211, label: 'a cottage window went dark' },
      { x: 242, y: 204, label: 'the mast flag flipped' },
      { x: 434, y: 341, label: 'the pier number changed' },
    ],
  },
  {
    name: 'Mountain Cabin', sub: 'Pines, peaks and one very patient deer',
    paint: paintCabin,
    diffs: [
      { x: 292, y: 196, label: 'the cabin roof changed colour' },
      { x: 376, y: 122, label: 'a smoke puff vanished' },
      { x: 292, y: 222, label: 'the round window went dark' },
      { x: 452, y: 268, label: 'a pine tree vanished' },
      { x: 478, y: 300, label: 'the deer turned around' },
      { x: 78, y: 404, label: 'the flower patch changed colour' },
      { x: 358, y: 356, label: 'the cabin number changed' },
      { x: 420, y: 292, label: 'an extra log appeared' },
    ],
  },
  {
    name: 'Market Street', sub: 'Lanterns, stalls and the clock tower',
    paint: paintMarket,
    diffs: [
      { x: 290, y: 128, label: 'the tower clock tells a new time' },
      { x: 95, y: 262, label: 'the left awning changed colour' },
      { x: 486, y: 196, label: 'the parasol changed colour' },
      { x: 214, y: 201, label: 'a lantern went missing' },
      { x: 105, y: 312, label: 'the fruit changed colour' },
      { x: 380, y: 354, label: 'the price went up' },
      { x: 512, y: 396, label: 'the cat changed colour' },
      { x: 42, y: 150, label: 'the flower box vanished' },
    ],
  },
  {
    name: 'The Greenhouse', sub: 'Glass, leaves and one bold butterfly',
    paint: paintGreenhouse,
    diffs: [
      { x: 210, y: 104, label: 'a hanging pot vanished' },
      { x: 84, y: 252, label: 'the monstera grew a leaf' },
      { x: 353, y: 303, label: 'the seed packet letter changed' },
      { x: 478, y: 348, label: 'the watering can changed colour' },
      { x: 532, y: 238, label: 'the sunflower changed colour' },
      { x: 227, y: 414, label: 'the flower bed changed colour' },
      { x: 392, y: 168, label: 'the butterfly changed colour' },
      { x: 162, y: 382, label: 'a mushroom popped up' },
    ],
  },
  {
    name: 'Train Station', sub: 'The Valley Line is about to leave',
    paint: paintStation,
    diffs: [
      { x: 123, y: 107, label: 'the platform number changed' },
      { x: 392, y: 116, label: 'the station clock tells a new time' },
      { x: 44, y: 186, label: 'a platform lamp went out' },
      { x: 292, y: 270, label: 'the train stripe changed colour' },
      { x: 285, y: 252, label: 'a passenger vanished' },
      { x: 356, y: 389, label: 'the suitcase changed colour' },
      { x: 463, y: 308, label: 'the train changed direction' },
      { x: 512, y: 404, label: 'a pigeon flew away' },
    ],
  },
  {
    name: 'Bakery Corner', sub: 'Warm bread and a cat in the window',
    paint: paintBakery,
    diffs: [
      { x: 290, y: 146, label: 'the shop sign changed its word' },
      { x: 290, y: 202, label: 'the awning changed colour' },
      { x: 220, y: 258, label: 'the tall cake changed colour' },
      { x: 288, y: 312, label: 'the window cat slipped away' },
      { x: 385, y: 282, label: 'the door changed colour' },
      { x: 477, y: 360, label: 'the sourdough price changed' },
      { x: 189, y: 356, label: 'the bicycle basket swapped its load' },
      { x: 290, y: 88, label: 'the attic window went dark' },
    ],
  },
  {
    name: 'Summer Beach', sub: 'Umbrellas, castles and one brave crab',
    paint: paintBeach,
    diffs: [
      { x: 254, y: 248, label: 'the umbrella changed colour' },
      { x: 150, y: 398, label: 'the beach ball changed colours' },
      { x: 470, y: 330, label: 'the castle flag changed colour' },
      { x: 368, y: 412, label: 'the crab scuttled away' },
      { x: 96, y: 330, label: 'the starfish changed colour' },
      { x: 106, y: 250, label: 'a coconut fell' },
      { x: 116, y: 362, label: 'the ice cream changed flavour' },
      { x: 448, y: 194, label: 'the little sail changed colour' },
    ],
  },
  {
    name: 'The Old Library', sub: 'Moonlight, lamplight and a sleeping cat',
    paint: paintLibrary,
    diffs: [
      { x: 130, y: 152, label: 'one fat book changed colour' },
      { x: 482, y: 318, label: 'the globe changed colour' },
      { x: 222, y: 271, label: 'the lamp shade changed colour' },
      { x: 94, y: 358, label: 'the cat changed colour' },
      { x: 296, y: 250, label: 'the picture turned to night' },
      { x: 228, y: 66, label: 'the wall clock tells a new time' },
      { x: 190, y: 270, label: 'the ladder slid sideways' },
      { x: 322, y: 324, label: 'the page number changed' },
    ],
  },
];
