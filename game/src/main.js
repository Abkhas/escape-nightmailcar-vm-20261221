// main.js — the sway clock and the frame loop. The car swings on a slow
// pendulum; the calm beat at each end of the swing is the brake window,
// and riding one more station widens it. ?shot= stages screenshot states.

import { newGame, stagedState } from './state.js';
import { draw } from './render.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = { s: shot ? stagedState(shot) : newGame() };
const view = { t: 0, sway: 0, calm: false };

function restart() { game.s = newGame(); }
bindInput(canvas, game, view, restart);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  view.t += dt;
  const period = game.s.calmBonus ? 7.5 : 5.6;
  const phase = (view.t / period) * Math.PI * 2;
  view.sway = Math.sin(phase);
  // Calm: the pendulum near its turning point, green lamp holds.
  view.calm = Math.abs(Math.cos(phase)) < (game.s.calmBonus ? 0.42 : 0.3);
  if (shot === 'cover' || shot === 'escape') { view.sway = 0.92; view.calm = true; view.t = 12.4; }
  if (shot === 'alarm') { view.sway = -0.4; view.calm = false; view.t = 9.1; }
  if (shot === 'play') { view.sway = 0.35; view.calm = false; view.t = 4.2; }
  if (game.s.phase === 'play') {
    game.s.stall += dt;
    if (game.s.alarm > 0) game.s.alarm = Math.max(0, game.s.alarm - dt);
  }
  draw(ctx, game.s, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless playtest hook: lets the maker's test drive the real verbs.
window.__mailcar = { game, view, restart };
