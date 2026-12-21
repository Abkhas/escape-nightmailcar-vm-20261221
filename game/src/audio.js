// audio.js — small synthesized answers: clicks with weight, no files.
// Every verb the room answers gets a sound; silence is also an answer.

let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const ac = ensure(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + dur);
}
export const sfx = {
  inspect: () => tone(660, 0.09, 'triangle', 0.07),
  digit: () => tone(880, 0.06, 'square', 0.045),
  dial: () => tone(240, 0.08, 'triangle', 0.1, 180),
  open: () => { tone(523, 0.16, 'triangle', 0.12); setTimeout(() => tone(784, 0.22, 'triangle', 0.12), 110); },
  wrong: () => tone(150, 0.34, 'sawtooth', 0.1, 90),
  ride: () => tone(196, 0.4, 'triangle', 0.09, 147),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 130)),
  lose: () => tone(220, 0.9, 'sawtooth', 0.08, 73),
};
