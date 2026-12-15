// WebAudio-synthesized sound effects. No audio files, no network: every blip is
// a couple of oscillators with an envelope, created on first user gesture.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.16, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  get muted() {
    return muted;
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  unlock() {
    ensure();
  },
  click() {
    tone(660, { type: 'triangle', dur: 0.07, gain: 0.08 });
  },
  found(n) {
    // A rising ding-dong that climbs a step with each find in the level.
    const base = 523.25 * Math.pow(2, (n - 1) / 12);
    tone(base, { type: 'sine', dur: 0.22, gain: 0.18 });
    tone(base * 1.5, { type: 'sine', dur: 0.3, gain: 0.14, delay: 0.07 });
  },
  mistake() {
    tone(160, { type: 'sawtooth', dur: 0.22, gain: 0.07, slide: -60 });
  },
  hint() {
    tone(880, { type: 'sine', dur: 0.16, gain: 0.1 });
    tone(1174.66, { type: 'sine', dur: 0.24, gain: 0.1, delay: 0.1 });
  },
  levelClear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.32, gain: 0.15, delay: i * 0.11 }),
    );
  },
  allClear() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.4, gain: 0.15, delay: i * 0.13 }),
    );
  },
};
