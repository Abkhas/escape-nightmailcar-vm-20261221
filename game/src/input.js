// input.js — mouse and keyboard, both priced the same: inspect free,
// commit and ride burn stations only through state.js, never here.

import { ZONES } from './render.js';
import { inspect, commit, rideOneMore, typeDigit, backspace, turnDial, hint } from './state.js';
import { sfx } from './audio.js';

export function bindInput(canvas, game, view, restart) {
  const toRoom = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * 1024 / r.width, y: (ev.clientY - r.top) * 640 / r.height };
  };
  const act = (fn, sound) => { const before = game.s.phase; fn(); if (sound) sound(); return before; };

  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toRoom(ev);
    const s = game.s;
    // Digit strip (mouse entry for code locks).
    if (s.phase === 'play' && s.lock < 3 && y >= 464 && y <= 494 && x >= 332 && x < 712) {
      const d = Math.floor((x - 332) / 38);
      if (d >= 0 && d <= 9) { typeDigit(s, d); sfx.digit(); return; }
    }
    const zone = ZONES.find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
    if (!zone) return;
    switch (zone.id) {
      case 'commit': {
        const openedBefore = s.opened.filter(Boolean).length;
        commit(s, view.calm);
        if (s.phase === 'escaped') sfx.win();
        else if (s.phase === 'missed') sfx.lose();
        else if (s.opened.filter(Boolean).length > openedBefore) sfx.open();
        else sfx.wrong();
        break;
      }
      case 'ride': rideOneMore(s); sfx.ride(); break;
      case 'hint': hint(s); sfx.inspect(); break;
      case 'dialMinus': turnDial(s, -1); sfx.dial(); break;
      case 'dialPlus': turnDial(s, 1); sfx.dial(); break;
      case 'dial': inspect(s, 'dial'); sfx.inspect(); break;
      case 'cage': inspect(s, 'cage'); sfx.inspect(); break;
      case 'strongbox': inspect(s, s.opened[0] && !s.opened[1] ? 'timetable' : 'strongbox'); sfx.inspect(); break;
      default: inspect(s, zone.id); sfx.inspect();
    }
  });

  window.addEventListener('keydown', (ev) => {
    const s = game.s;
    if (ev.key >= '0' && ev.key <= '9') { typeDigit(s, ev.key); sfx.digit(); }
    else if (ev.key === 'Backspace') backspace(s);
    else if (ev.key === 'Enter') {
      const openedBefore = s.opened.filter(Boolean).length;
      commit(s, view.calm);
      if (s.phase === 'escaped') sfx.win();
      else if (s.phase === 'missed') sfx.lose();
      else if (s.opened.filter(Boolean).length > openedBefore) sfx.open();
      else sfx.wrong();
    }
    else if (ev.key === 'ArrowLeft') { turnDial(s, -1); sfx.dial(); }
    else if (ev.key === 'ArrowRight') { turnDial(s, 1); sfx.dial(); }
    else if (ev.key === 'h' || ev.key === 'H') { hint(s); sfx.inspect(); }
    else if (ev.key === 'r' || ev.key === 'R') restart();
  });
}
