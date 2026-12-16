// audio.js — WebAudio-synthesised garden sounds. No audio files: every
// chime is a few oscillators, so the game plays offline from its own
// folder and muting is a single gain node.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  if (!ensureContext() || muted) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.02);
}

export function playFind(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16, 'sine', 0.22);
  tone(base * 1.5, 0.07, 0.2, 'sine', 0.16);
}

export function playMistake() {
  tone(180, 0, 0.22, 'triangle', 0.2);
  tone(140, 0.05, 0.26, 'triangle', 0.14);
}

export function playHint() {
  tone(880, 0, 0.12, 'sine', 0.12);
  tone(1174, 0.09, 0.16, 'sine', 0.1);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'sine', 0.18));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.3, 'triangle', 0.16));
}

export function playClick() {
  tone(520, 0, 0.06, 'sine', 0.08);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}
