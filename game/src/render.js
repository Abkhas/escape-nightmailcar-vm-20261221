// render.js — one room in a single frame: the night mail car, drawn live.
// Perspective walls, a swaying conductor, three colour-chipped locks, the
// route board clue in plain sight, and the priced verbs along the bottom.

import { grade } from './state.js';

export const W = 1024, H = 640;

// Click zones, shared with input.js so what you see is what you can touch.
export const ZONES = [
  { id: 'board', x: 30, y: 108, w: 232, h: 226 },
  { id: 'cage', x: 44, y: 342, w: 228, h: 158 },
  { id: 'conductor', x: 428, y: 138, w: 172, h: 362 },
  { id: 'strongbox', x: 738, y: 128, w: 230, h: 196 },
  { id: 'lamps', x: 738, y: 330, w: 230, h: 52 },
  { id: 'dialMinus', x: 738, y: 388, w: 62, h: 112 },
  { id: 'dial', x: 800, y: 388, w: 106, h: 112 },
  { id: 'dialPlus', x: 906, y: 388, w: 62, h: 112 },
  { id: 'window', x: 300, y: 118, w: 150, h: 150 },
  { id: 'parcels', x: 286, y: 356, w: 140, h: 144 },
  { id: 'commit', x: 252, y: 540, w: 252, h: 56 },
  { id: 'ride', x: 516, y: 540, w: 220, h: 56 },
  { id: 'hint', x: 30, y: 540, w: 210, h: 56 },
];

const INK = '#f3e9d2', DIM = '#c9b98f', AMBER = '#ffb02e', RED = '#ff5a4e', WHITE = '#f7f3e8', GREEN = '#57e389';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, s, x, y, size, color, align = 'left', weight = 'bold', font = 'Georgia,serif') {
  c.fillStyle = color; c.font = weight + ' ' + size + 'px ' + font;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}

function room(c, t, sway) {
  // Back wall, side walls, floor, ceiling — the car in perspective.
  const g = c.createLinearGradient(0, 60, 0, 640);
  g.addColorStop(0, '#2a3358'); g.addColorStop(0.55, '#1d2440'); g.addColorStop(1, '#12172c');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  poly(c, [[286, 104], [738, 104], [738, 432], [286, 432]], '#333d66');           // back wall
  poly(c, [[0, 64], [286, 104], [286, 432], [0, 512]], '#262f52');                 // left wall
  poly(c, [[1024, 64], [738, 104], [738, 432], [1024, 512]], '#232c4c');           // right wall
  poly(c, [[0, 512], [286, 432], [738, 432], [1024, 512], [1024, 640], [0, 640]], '#3a2c22'); // floor
  poly(c, [[0, 64], [1024, 64], [738, 104], [286, 104]], '#1a2140');               // ceiling
  // Floor boards converging.
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const x = 286 + i * 56.5;
    c.beginPath(); c.moveTo(x, 432); c.lineTo(x + (x - 512) * 0.85, 640); c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const y = 452 + i * 44, s = i * 46;
    c.beginPath(); c.moveTo(286 - s, y); c.lineTo(738 + s, y); c.stroke();
  }
  // Wall panels + rivets.
  c.strokeStyle = 'rgba(243,233,210,.14)';
  for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(286 + i * 75, 104); c.lineTo(286 + i * 75, 432); c.stroke(); }
  c.fillStyle = 'rgba(243,233,210,.35)';
  for (let x = 306; x < 730; x += 42) for (const y of [118, 418]) { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); }
  // Windows with night fields and poles rushing past.
  for (const wx of [306, 596]) {
    rr(c, wx, 122, 128, 138, 10); c.fillStyle = '#0d1730'; c.fill();
    c.save(); rr(c, wx, 122, 128, 138, 10); c.clip();
    c.fillStyle = '#e8e4c8'; c.beginPath(); c.arc(wx + 96, 152, 15, 0, 7); c.fill();
    c.fillStyle = '#16244a'; c.fillRect(wx, 216, 128, 44);
    c.strokeStyle = '#05080f'; c.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const px = wx + 128 - ((t * 260 + i * 64) % 192);
      c.beginPath(); c.moveTo(px, 150); c.lineTo(px - 8, 260); c.stroke();
      c.beginPath(); c.moveTo(px - 16, 168); c.lineTo(px + 14, 164); c.stroke();
    }
    c.restore();
    c.strokeStyle = '#8a6b3a'; c.lineWidth = 5; rr(c, wx, 122, 128, 138, 10); c.stroke();
    c.beginPath(); c.moveTo(wx + 64, 122); c.lineTo(wx + 64, 260); c.stroke();
  }
  // Hanging lamps + straps, swinging with the sway.
  for (const lx of [392, 512, 632]) {
    const dx = sway * 26;
    c.strokeStyle = '#0c0f1e'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(lx, 78); c.lineTo(lx + dx, 140); c.stroke();
    const lg = c.createRadialGradient(lx + dx, 152, 4, lx + dx, 152, 86);
    lg.addColorStop(0, 'rgba(255,196,92,.85)'); lg.addColorStop(1, 'rgba(255,196,92,0)');
    c.fillStyle = lg; c.beginPath(); c.arc(lx + dx, 152, 86, 0, 7); c.fill();
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(lx + dx, 150, 11, 0, 7); c.fill();
    c.fillStyle = '#6b4d22'; poly(c, [[lx + dx - 20, 142], [lx + dx + 20, 142], [lx + dx + 12, 128], [lx + dx - 12, 128]], '#6b4d22');
  }
  for (const sx of [210, 814]) {
    const dx = sway * 34;
    c.strokeStyle = '#141a30'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(sx, 70); c.quadraticCurveTo(sx + dx, 150, sx + dx * 1.4, 196); c.stroke();
    c.strokeStyle = '#c9a35c'; c.lineWidth = 5;
    c.beginPath(); c.arc(sx + dx * 1.4, 212, 15, 0, 7); c.stroke();
  }
}

function routeBoard(c, s) {
  // The clue hidden in plain sight: biggest object after the conductor.
  rr(c, 30, 108, 232, 226, 8); c.fillStyle = '#14213d'; c.fill();
  c.strokeStyle = '#c9a35c'; c.lineWidth = 5; rr(c, 30, 108, 232, 226, 8); c.stroke();
  text(c, 'ROUTE BOARD', 146, 132, 21, INK, 'center');
  text(c, 'lit stops, in order', 146, 154, 14, DIM, 'center', 'normal');
  const stops = [['VEY', '3'], ['ORR', '9'], ['HALT', '7']];
  stops.forEach(([name, n], i) => {
    const y = 192 + i * 48;
    const lit = s.inspected.board || s.opened[0];
    c.fillStyle = lit ? 'rgba(255,176,46,.18)' : 'rgba(255,255,255,.05)';
    rr(c, 48, y - 20, 196, 40, 6); c.fill();
    c.fillStyle = lit ? AMBER : '#5a6488'; c.beginPath(); c.arc(70, y, 8, 0, 7); c.fill();
    text(c, name, 92, y, 24, INK);
    text(c, n, 222, y, 34, lit ? AMBER : '#8b94b5', 'center');
  });
}

function cage(c, s) {
  rr(c, 44, 342, 228, 158, 8); c.fillStyle = '#1c2442'; c.fill();
  // Parcels behind bars.
  const cols = ['#a97c46', '#8f6535', '#bd8f52', '#7d5830'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = cols[i % 4];
    c.fillRect(58 + (i % 3) * 68, 404 - Math.floor(i / 3) * 44, 60, 40);
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(58 + (i % 3) * 68, 404 - Math.floor(i / 3) * 44, 60, 40);
  }
  if (!s.opened[0]) text(c, 'VEY · ORR · HALT', 158, 486, 15, DIM, 'center');
  if (!s.opened[0]) {
    c.strokeStyle = '#0d1122'; c.lineWidth = 7;
    for (let x = 66; x < 268; x += 28) { c.beginPath(); c.moveTo(x, 342); c.lineTo(x, 500); c.stroke(); }
    c.beginPath(); c.moveTo(44, 366); c.lineTo(272, 366); c.stroke();
  } else {
    c.strokeStyle = 'rgba(13,17,34,.55)'; c.lineWidth = 7;
    for (let x = 66; x < 150; x += 28) { c.beginPath(); c.moveTo(x, 342); c.lineTo(x, 500); c.stroke(); }
    text(c, 'CAGE OPEN ✓', 196, 486, 18, GREEN, 'center');
  }
  // Padlock, amber chip.
  const lx = 158, ly = 404;
  c.strokeStyle = '#d8d2c2'; c.lineWidth = 7;
  c.beginPath(); c.arc(lx, ly - 14, 17, Math.PI, 0); c.stroke();
  rr(c, lx - 26, ly - 14, 52, 44, 7); c.fillStyle = s.opened[0] ? '#4c7a55' : AMBER; c.fill();
  c.fillStyle = '#1c1608'; c.beginPath(); c.arc(lx, ly + 4, 6, 0, 7); c.fill(); c.fillRect(lx - 3, ly + 4, 6, 13);
  chip(c, 44, 342, '1', AMBER, s.lock === 1 && s.phase === 'play');
  text(c, 'LOCK 1 · CAGE', 158, 356, 16, INK, 'center');
  if (s.lock === 1 && s.phase === 'play') entryDisplay(c, s.entry, 158, 486, AMBER);
}

function chip(c, x, y, n, color, active) {
  c.fillStyle = color; c.beginPath(); c.arc(x + 16, y + 16, active ? 17 : 14, 0, 7); c.fill();
  if (active) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x + 16, y + 16, 20, 0, 7); c.stroke(); }
  text(c, n, x + 16, y + 17, 19, '#161006', 'center');
}
function entryDisplay(c, entry, x, y, color) {
  for (let i = 0; i < 3; i++) {
    rr(c, x - 54 + i * 38, y - 17, 32, 34, 5);
    c.fillStyle = 'rgba(8,10,20,.88)'; c.fill();
    c.strokeStyle = color; c.lineWidth = 2; rr(c, x - 54 + i * 38, y - 17, 32, 34, 5); c.stroke();
    text(c, entry[i] || '·', x - 38 + i * 38, y + 1, 24, INK, 'center');
  }
}

function conductor(c, s, t, sway) {
  // Wren, big and acting: lantern in one hand, the other on the brake story.
  const lean = sway * 10, bob = Math.sin(t * 2.2) * 3;
  const cx = 512 + lean, top = 168 + bob;
  c.save(); c.translate(cx, 0); c.rotate(sway * 0.045);
  // Coat skirt + body.
  poly(c, [[-58, 500], [-40, 300], [40, 300], [58, 500]], '#26355e');
  poly(c, [[-40, 300], [-34, 212], [34, 212], [40, 300]], '#2e406e');
  c.fillStyle = '#c9a35c'; c.fillRect(-40, 292, 80, 9);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(0, 232 + i * 18, 4, 0, 7); c.fill(); }
  // Scarf.
  poly(c, [[-30, 216], [30, 216], [12, 262], [-16, 258]], '#a63a32');
  // Head + cap.
  c.fillStyle = '#e8b98d'; c.beginPath(); c.arc(0, top + 22, 34, 0, 7); c.fill();
  c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(-31, top + 34, 11, 0, 7); c.arc(31, top + 34, 11, 0, 7); c.fill();
  poly(c, [[-38, top + 2], [38, top + 2], [30, top - 26], [-30, top - 26]], '#1d2a4d');
  c.fillRect(-44, top, 88, 8);
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(0, top - 12, 7, 0, 7); c.fill();
  // Face: eyes toward the active lock, mouth set.
  const look = s.lock === 1 ? -5 : 5;
  c.fillStyle = '#241a10';
  c.beginPath(); c.arc(-12 + look, top + 22, 3.6, 0, 7); c.arc(12 + look, top + 22, 3.6, 0, 7); c.fill();
  c.strokeStyle = '#241a10'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-13, top + 12); c.lineTo(-4, top + 15); c.moveTo(13, top + 12); c.lineTo(4, top + 15); c.stroke();
  c.beginPath(); c.arc(0, top + 42, 9, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  // Left arm holds the lantern out toward the cage.
  c.strokeStyle = '#2e406e'; c.lineWidth = 24; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-34, 236); c.quadraticCurveTo(-92, 272, -108, 330); c.stroke();
  const lg = c.createRadialGradient(-112, 362, 4, -112, 362, 92);
  lg.addColorStop(0, 'rgba(255,196,92,.9)'); lg.addColorStop(1, 'rgba(255,196,92,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(-112, 362, 92, 0, 7); c.fill();
  rr(c, -130, 334, 36, 50, 6); c.fillStyle = '#57431f'; c.fill();
  rr(c, -124, 342, 24, 34, 4); c.fillStyle = '#ffcf7a'; c.fill();
  c.strokeStyle = '#2c2110'; c.lineWidth = 4; c.beginPath(); c.arc(-112, 332, 12, Math.PI, 0); c.stroke();
  // Right arm reaches for the brake handle.
  c.strokeStyle = '#2e406e'; c.lineWidth = 24;
  c.beginPath(); c.moveTo(34, 236); c.quadraticCurveTo(96, 262, 132, 318); c.stroke();
  c.fillStyle = '#e8b98d'; c.beginPath(); c.arc(136, 324, 13, 0, 7); c.fill();
  // Boots.
  c.fillStyle = '#17110b'; c.fillRect(-52, 492, 38, 14); c.fillRect(16, 492, 38, 14);
  c.restore();
  
}

function strongbox(c, s) {
  rr(c, 738, 128, 230, 196, 10); c.fillStyle = '#3d2c20'; c.fill();
  c.strokeStyle = '#8a6b3a'; c.lineWidth = 5; rr(c, 738, 128, 230, 196, 10); c.stroke();
  rr(c, 756, 146, 194, 160, 8); c.fillStyle = '#2c2016'; c.fill();
  chip(c, 738, 128, '2', RED, s.lock === 2 && s.phase === 'play');
  text(c, 'LOCK 2 · STRONGBOX', 853, 152, 16, INK, 'center');
  if (s.opened[1]) {
    text(c, 'OPEN ✓', 853, 196, 30, GREEN, 'center');
    text(c, 'tag: SIXTH TICK,', 853, 238, 19, INK, 'center');
    text(c, 'WHEN SHE SETTLES', 853, 264, 19, AMBER, 'center');
  } else {
    // Keypad grid.
    for (let i = 0; i < 9; i++) {
      const x = 792 + (i % 3) * 44, y = 196 + Math.floor(i / 3) * 36;
      rr(c, x, y, 36, 30, 5); c.fillStyle = '#171310'; c.fill();
      c.strokeStyle = 'rgba(255,90,78,.6)'; c.lineWidth = 1.5; rr(c, x, y, 36, 30, 5); c.stroke();
      text(c, String(i + 1), x + 18, y + 16, 17, INK, 'center');
    }
    if (s.lock === 2 && s.phase === 'play') entryDisplay(c, s.entry, 853, 182, RED);
    else text(c, '01:84 ?', 853, 182, 20, DIM, 'center');
  }
}

function lampsAndDial(c, s, sway, calm) {
  // Signal lamps, labelled: the sway readout.
  rr(c, 738, 330, 230, 52, 8); c.fillStyle = 'rgba(10,13,26,.85)'; c.fill();
  text(c, 'SWAY', 762, 356, 16, DIM);
  const greenOn = calm, redOn = !calm;
  c.fillStyle = greenOn ? GREEN : '#23402e'; c.beginPath(); c.arc(828, 356, 14, 0, 7); c.fill();
  c.fillStyle = redOn ? RED : '#40231f'; c.beginPath(); c.arc(864, 356, 14, 0, 7); c.fill();
  text(c, calm ? 'CALM — COMMIT' : 'SWINGING', 924, 356, 13, calm ? GREEN : RED, 'center');
  // Pendulum thump meter.
  c.strokeStyle = '#c9b98f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(853, 332); c.lineTo(853 + sway * 30, 368); c.stroke();
  c.fillStyle = AMBER; c.beginPath(); c.arc(853 + sway * 30, 370, 5, 0, 7); c.fill();
  // Brake dial, white chip, fully unoccluded.
  rr(c, 738, 388, 230, 112, 10); c.fillStyle = '#20294a'; c.fill();
  c.strokeStyle = WHITE; c.lineWidth = 3; rr(c, 738, 388, 230, 112, 10); c.stroke();
  chip(c, 738, 388, '3', WHITE, s.lock === 3 && s.phase === 'play');
  text(c, 'LOCK 3 · BRAKE', 853, 404, 16, INK, 'center');
  const cx = 853, cy = 450, r = 30;
  c.fillStyle = '#10162c'; c.beginPath(); c.arc(cx, cy, r + 8, 0, 7); c.fill();
  c.strokeStyle = '#c9b98f'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r + 8, 0, 7); c.stroke();
  for (let n = 0; n <= 9; n++) {
    const a = Math.PI * 0.85 + (n / 9) * Math.PI * 1.3;
    const x1 = cx + Math.cos(a) * (r - 4), y1 = cy + Math.sin(a) * (r - 4);
    const x2 = cx + Math.cos(a) * (r + 5), y2 = cy + Math.sin(a) * (r + 5);
    c.strokeStyle = n === 6 ? GREEN : '#8b94b5'; c.lineWidth = n === 6 ? 4 : 2;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    text(c, String(n), cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16), 13, n === 6 ? GREEN : DIM, 'center');
  }
  const na = Math.PI * 0.85 + (s.notch / 9) * Math.PI * 1.3;
  c.strokeStyle = WHITE; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (r - 2), cy + Math.sin(na) * (r - 2)); c.stroke();
  c.fillStyle = AMBER; c.beginPath(); c.arc(cx, cy, 7, 0, 7); c.fill();
  text(c, '−', 769, 444, 34, INK, 'center');
  text(c, '+', 937, 444, 30, INK, 'center');
  text(c, 'NOTCH ' + s.notch, 853, 490, 15, s.notch === 6 ? GREEN : DIM, 'center');
}

function parcels(c, s) {
  const cols = ['#a97c46', '#8f6535', '#bd8f52'];
  const boxes = [[292, 430, 86, 62], [356, 452, 74, 48], [306, 380, 70, 52], [368, 402, 60, 44]];
  boxes.forEach(([x, y, w, h], i) => {
    c.fillStyle = cols[i % 3]; c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
    c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  });
  text(c, 'PARCELS', 338, 366, 14, DIM, 'center');
  // Mail sacks right of conductor.
  for (const [x, y] of [[622, 456], [658, 468]]) {
    c.fillStyle = '#5d5138'; c.beginPath(); c.ellipse(x, y, 34, 42, 0, 0, 7); c.fill();
    c.fillStyle = '#4a402c'; c.fillRect(x - 14, y - 52, 28, 14);
    text(c, 'MAIL', x, y, 13, '#d8c9a0', 'center');
  }
}

function hud(c, s, calm) {
  // Headline + giant loss counter.
  c.fillStyle = 'rgba(8,10,20,.92)'; c.fillRect(0, 0, W, 64);
  text(c, 'BRAKE ON THE SWAY, OR MISS THE LAST STATION.', 26, 33, 30, INK);
  text(c, 'FOUR STATIONS TO THE BRIDGE · CONDUCTOR WREN', 26, 56, 13, AMBER);
  text(c, String(Math.max(0, s.stations)), 906, 30, 52, s.stations <= 1 ? RED : AMBER, 'center');
  text(c, 'STATIONS', 906, 56, 14, DIM, 'center');
  // Message line.
  rr(c, 24, 502, 976, 32, 6); c.fillStyle = 'rgba(8,10,20,.88)'; c.fill();
  text(c, s.message, 512, 519, 16.5, INK, 'center', 'normal');
  // Priced verb cards.
  const cards = [
    { x: 30, w: 210, title: 'INSPECT · HINT', price: 'FREE', sub: 'clues answer at once', col: GREEN },
    { x: 252, w: 252, title: s.lock === 3 ? 'COMMIT BRAKE' : 'COMMIT LOCK ' + s.lock, price: 'WRONG = −1 STATION', sub: s.lock === 3 ? (calm ? 'calm beat — now' : 'wait for the calm') : 'digits, then Enter', col: AMBER },
    { x: 516, w: 220, title: 'RIDE ONE MORE', price: '−1 STATION', sub: 'slower sway, fresh look', col: RED },
  ];
  for (const card of cards) {
    rr(c, card.x, 540, card.w, 56, 8); c.fillStyle = 'rgba(16,20,38,.95)'; c.fill();
    c.strokeStyle = card.col; c.lineWidth = 2.5; rr(c, card.x, 540, card.w, 56, 8); c.stroke();
    text(c, card.title, card.x + card.w / 2, 556, 17, INK, 'center');
    text(c, card.price, card.x + card.w / 2, 576, 15, card.col, 'center');
    text(c, card.sub, card.x + card.w / 2, 590, 12, DIM, 'center', 'normal');
  }
  // Inventory: fixed slots, filled with what you have found.
  text(c, 'INVENTORY', 748, 548, 13, DIM);
  const slots = ['lantern', 'brass key', 'timetable', 'brake handle'];
  slots.forEach((item, i) => {
    const x = 748 + i * 64, held = s.items.includes(item);
    rr(c, x, 556, 58, 40, 6);
    c.fillStyle = held ? 'rgba(255,176,46,.16)' : 'rgba(255,255,255,.04)'; c.fill();
    c.strokeStyle = held ? AMBER : '#3c4668'; c.lineWidth = 2; rr(c, x, 556, 58, 40, 6); c.stroke();
    text(c, held ? '●' : '○', x + 29, 570, 16, held ? AMBER : '#3c4668', 'center');
    text(c, item.split(' ')[0], x + 29, 588, 11.5, held ? INK : '#5a6488', 'center');
  });
  text(c, 'click clues & locks · digits + Enter commit · ←/→ dial · H hint · R restart', 512, 622, 13, DIM, 'center', 'normal');
  // Digit strip while a code lock is live (mouse entry).
  if (s.phase === 'play' && s.lock < 3) {
    for (let d = 0; d <= 9; d++) {
      const x = 332 + d * 38;
      rr(c, x, 464, 34, 30, 5); c.fillStyle = 'rgba(8,10,20,.9)'; c.fill();
      c.strokeStyle = s.lock === 1 ? AMBER : RED; c.lineWidth = 1.5; rr(c, x, 464, 34, 30, 5); c.stroke();
      text(c, String(d), x + 17, 480, 17, INK, 'center');
    }
  }
}

function endCard(c, s) {
  c.fillStyle = 'rgba(8,10,20,.55)'; c.fillRect(0, 64, W, 436);
  rr(c, 312, 150, 400, 280, 14);
  c.fillStyle = 'rgba(18,23,44,.94)'; c.fill();
  c.strokeStyle = s.phase === 'escaped' ? GREEN : RED; c.lineWidth = 4; rr(c, 312, 150, 400, 280, 14); c.stroke();
  if (s.phase === 'escaped') {
    text(c, 'DELIVERED', 512, 196, 44, GREEN, 'center');
    text(c, grade(s), 512, 282, 110, AMBER, 'center');
    text(c, 'grade · ' + s.stations + ' stations to spare', 512, 348, 19, INK, 'center');
    text(c, '3 locks · 1 room · 0 stations burned wrong', 512, 378, 15, DIM, 'center', 'normal');
  } else {
    text(c, 'MISSED', 512, 210, 52, RED, 'center');
    text(c, 'the bridge took the car', 512, 272, 22, INK, 'center');
    text(c, 'past the last station', 512, 304, 22, INK, 'center');
  }
  text(c, 'press R to ride again', 512, 408, 16, DIM, 'center', 'normal');
}

export function draw(c, s, view) {
  const { t, sway, calm } = view;
  room(c, t, sway);
  routeBoard(c, s);
  parcels(c, s);
  cage(c, s);
  strongbox(c, s);
  lampsAndDial(c, s, sway, calm);
  conductor(c, s, t, sway);
  if (s.alarm > 0) {
    c.fillStyle = 'rgba(255,40,30,' + Math.min(0.32, s.alarm * 0.16) + ')';
    c.fillRect(0, 64, W, 436);
    text(c, '−1 STATION', 512, 120, 40, RED, 'center');
  }
  hud(c, s, calm);
  if (s.phase !== 'play') endCard(c, s);
}
