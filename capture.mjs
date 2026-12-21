// capture.mjs — maker's screenshots + a real-click playtest, headless.
// Serves game/ locally, stages each shot state, and drives one full win
// and one wrong commit through actual mouse/keyboard events.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = join(gameDir, u === '/' ? 'index.html' : u);
  if (!existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(p)] || 'text/plain' });
  createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const shots = ['cover', 'play', 'alarm', 'escape'];
for (let i = 0; i < shots.length; i++) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/?shot=${shots[i]}`);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(here, 'screenshots', `0${i + 1}-${shots[i]}.jpg`), type: 'jpeg', quality: 85 });
  console.log('shot', shots[i], 'errors', errs.length, errs);
  await page.close();
}

// Real-input playtest: inspect board, wrong commit, then the full chain.
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForTimeout(500);
await page.mouse.click(146, 220);            // route board
await page.keyboard.type('123');
await page.keyboard.press('Enter');          // wrong: burn a station
let st = await page.evaluate(() => ({ stations: window.__mailcar.game.s.stations, lock: window.__mailcar.game.s.lock }));
console.log('after wrong commit', st);
await page.keyboard.type('397');
await page.keyboard.press('Enter');
await page.keyboard.type('184');
await page.keyboard.press('Enter');
for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
// Wait for the calm beat, then commit the brake.
await page.waitForFunction(() => window.__mailcar.view.calm, null, { timeout: 9000 });
await page.mouse.click(378, 568);            // COMMIT BRAKE card
st = await page.evaluate(() => ({ phase: window.__mailcar.game.s.phase, stations: window.__mailcar.game.s.stations }));
console.log('playtest end', st, 'errors', errs);
await browser.close();
server.close();
if (st.phase !== 'escaped' || errs.length) process.exit(1);
console.log('PLAYTEST PASS');
