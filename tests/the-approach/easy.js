// Flying should be easy (Matthew, 10 December 2026: "I accidentally get sucked into other blocks and have to undock. And I can't get to
// the pages. This is a navigation experience, so it should be fun to navigate."). Played offline on the same nonsense house as house.js.
//   node tests/the-approach/easy.js --url http://127.0.0.1:8770/the-approach/ [--size phone|desktop] [--shots DIR]
'use strict';
let chromium; try { chromium = require('playwright-core').chromium; } catch (e) { chromium = require('playwright').chromium; }
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), o = { url: 'http://127.0.0.1:8770/the-approach/', size: 'phone', shots: null };
for (let i = 0; i < a.length; i++) { if (a[i] === '--url') o.url = a[++i]; else if (a[i] === '--size') o.size = a[++i]; else if (a[i] === '--shots') o.shots = a[++i]; }
if (o.shots) fs.mkdirSync(o.shots, { recursive: true });
const SIZES = { phone: { width: 390, height: 844, touch: true }, desktop: { width: 1440, height: 900, touch: false } }, sz = SIZES[o.size];

const words = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'tools', 'nonsense.json'), 'utf8'));
const t = n => { while (n && typeof n === 'object') n = n._; return n || ''; };
const names = [1, 2, 3, 4, 5].map(i => t(words['3'][i]));
const nine = t(words['3']['5']['9']); if (nine && nine.split(' ').length <= 3) names[4] = nine;
words['7'] = words['7'] || {}; words['7']['1'] = { _: 'The pages', 1: names[4] + ', /within: 3', 2: 'Lorem Ipsum, /: 1', 3: names[0] + ', /home: 1', 4: names[1] + ', /work: 3', 5: names[2] + ', /community: 3', 6: names[3] + ', /cyberspace: 3', 7: 'Dolor, /book: 4', 8: 'Sit amet, /hello: 6' };
const kinds = ['pool', 'spine', 'function', 'passport', 'shell', 'now', 'archive', 'grain', 'liquid'], nowIso = new Date().toISOString();
const blocks = ['spine:life-work', 'film:the-approach', 'spine:the-approach', 'pool:giant'];
for (let i = 0; i < 300; i++) blocks.push(kinds[i % 9] + ':lorem' + (i % 37) + (i > 150 ? '-' + i : ''));
const bytes = {}, touched = {}, born = {};
blocks.forEach((b, i) => { bytes[b] = b === 'spine:life-work' ? 42000 : b === 'pool:giant' ? 200000 : 400 + (i * 97) % 9000; touched[b] = new Date(Date.now() - i * 3600e3).toISOString(); born[b] = new Date(Date.now() - (i + 5) * 86400e3).toISOString(); });
const INDEX = { _: 'index', origin: 'https://beach.happyseaurchin.com', blocks, bytes, touched, born, now: { iso: nowIso, address: '2026432348' } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, hasTouch: sz.touch, isMobile: sz.touch, deviceScaleFactor: Number(process.env.DPR || 1) });
  const results = [], errors = [];
  const ok = (name, cond, detail) => { results.push(!!cond); console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? '   [' + detail + ']' : '')); };
  await ctx.route(/gc\.zgo\.at|goatcounter|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.route(/beach\.happyseaurchin\.com/, r => {
    const u = new URL(r.request().url()), b = u.searchParams.get('block');
    if (r.request().method() !== 'GET') return r.fulfill({ json: { ok: true } });
    if (!b) return r.fulfill({ json: INDEX });
    if (b === 'spine:life-work') return r.fulfill({ json: words });
    return r.fulfill({ json: { _: 'Lorem ipsum dolor sit amet.' } });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });
  // the house already met on an earlier flight: its lamps must still be there, and every room still open
  await page.addInitScript(() => { window.open = function (u) { (window.__opened = window.__opened || []).push(String(u)); return null; }; try { localStorage.setItem('approach.house', JSON.stringify({ at: 5, done: Date.now(), declined: 0 })); } catch (e) {} });
  await page.goto(o.url, { waitUntil: 'load' });
  const shot = async n => { if (o.shots) await page.screenshot({ path: path.join(o.shots, o.size + '-' + n + '.png') }); };
  const until = async (fn, ms) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn); if (v) return v; if (Date.now() - t0 > ms) return null; await page.waitForTimeout(150); } };
  const S = () => page.evaluate(() => window.theSignal);
  await until(() => window.theUniverse && window.theUniverse.has && window.theUniverse.has('spine:life-work'), 15000);
  await page.click('#gstart'); await page.fill('#gname', 'Lorem'); await page.locator('#groles button').first().click(); await page.click('#gbegin');
  await page.waitForTimeout(600);
  if (await page.locator('#gflyb').isVisible()) await page.click('#gflyb');
  const ready = await until(() => window.theSignal && window.theSignal.house().ready, 12000);
  ok('after the house is met, its five lamps are still placed in the sky', ready && (await page.evaluate(() => window.theSignal.house().places.length)) === 5);
  await page.evaluate(() => { const c = document.getElementById('gcall'); if (c) c.hidden = true; });

  // 1. stopping beside a star no longer docks by itself
  const star = await page.evaluate(() => { const n = window.theUniverse.sky().stars.map(s => s.name).find(n => /^shell:lorem/.test(n)); window.theSignal.placeNear(n, 0.012); return n; });
  await page.keyboard.press('Space'); await page.waitForTimeout(1500);
  let b = await page.evaluate(() => window.theSignal.beside());
  const pill = await page.evaluate(() => ({ shown: !document.getElementById('gdock').hidden, label: document.getElementById('gdocks').textContent, dock: !document.getElementById('gdockhere').hidden, h: document.getElementById('gdockhere').getBoundingClientRect().height }));
  ok('stopping beside a star does not dock: it waits for you', b.near === star && !b.dock, JSON.stringify(b));
  ok('the pill says BESIDE and offers Dock, at least 44 pixels', pill.shown && pill.label === 'BESIDE' && pill.dock && pill.h >= 44, JSON.stringify(pill));
  await shot('1-beside');
  // 2. Dock docks, and the screen comes up on the star
  await page.click('#gdockhere'); await page.waitForTimeout(500);
  b = await page.evaluate(() => window.theSignal.beside());
  const scr = await page.evaluate(() => window.theSignal.scr());
  ok('tapping Dock docks, and the screen opens on the star', b.dock === star && scr.open && scr.tab === 'star', JSON.stringify({ b, tab: scr.tab }));
  await shot('2-docked');
  await page.click('#gscrx'); await page.click('#gdockout'); await page.waitForTimeout(600);
  ok('Undock leaves', !(await page.evaluate(() => window.theSignal.beside())).dock);
  await page.keyboard.press('Space');

  // 3. a big star does not pull you in while you slow or stop beside it
  const p0 = await page.evaluate(() => { const g = window.theUniverse.sky().stars.find(s => s.name === 'pool:giant'); window.theSignal.placeNear('pool:giant', 0.07); return window.theSignal.pos ? window.theSignal.pos() : null; });
  await page.keyboard.press('Space'); await page.waitForTimeout(2500);
  b = await page.evaluate(() => window.theSignal.beside());
  const drift = await page.evaluate(() => window.theSignal.drift('pool:giant'));
  ok('stopped beside a big star, nothing pulls you in or docks you', !b.dock && drift > 0.08, 'distance ' + drift.toFixed(3));

  // 4. the screen opens on the house: every page to open, the places to fly to
  await page.click('#gscrbtn'); await page.waitForTimeout(400);
  const rows = await until(() => { const r = document.querySelectorAll('#gscrb .ghouse'); return r.length ? Array.from(r).map(x => x.textContent) : null; }, 5000);
  const tab = await page.evaluate(() => window.theSignal.scr().tab);
  ok('the screen opens on HOUSE when you are not docked', tab === 'house', tab);
  ok('HOUSE lists every page of the page map, in its order', rows && rows.length === 8 && rows[0].indexOf(names[4]) === 0 && rows[1].indexOf('Lorem Ipsum') === 0, rows && rows.map(r => r.slice(0, 14)).join(' | '));
  const flyBtns = await page.evaluate(() => Array.from(document.querySelectorAll('#gscrb .ghouse')).map(r => Array.from(r.querySelectorAll('button')).map(x => x.textContent).join('+')));
  ok('the five places can be flown to, and every page opened', flyBtns.filter(x => x === 'Fly there+Open').length === 5 && flyBtns.filter(x => x === 'Open').length === 3, flyBtns.join(' '));
  await shot('3-house-tab');
  await page.locator('#gscrb .ghouse').nth(6).locator('button', { hasText: 'Open' }).click();
  ok('Open opens that page', (await page.evaluate(() => window.__opened.slice(-1)[0])) === '/book', await page.evaluate(() => window.__opened.slice(-1)[0]));
  // 5. Fly there: the autopilot brings you to the lamp, and the place speaks with its room
  await page.locator('#gscrb .ghouse').nth(3).locator('button', { hasText: 'Fly there' }).click();
  const ap = await page.evaluate(() => window.theSignal.ap());
  ok('Fly there sets the autopilot for that place', ap === names[1], ap);
  await page.waitForTimeout(1200); await shot('4-autopilot');
  const card = await until(() => !document.getElementById('gcall').hidden && /The house/.test(document.getElementById('gcall').textContent) ? document.getElementById('gcall').textContent : null, 40000);
  ok('the autopilot arrives, and the place speaks', !!card && card.indexOf(names[1]) >= 0 && !(await page.evaluate(() => window.theSignal.ap())), card && card.slice(0, 80));
  await shot('5-arrived');
  await page.click('#gcall-room');
  const rm = await until(() => window.theSignal.room(), 4000);
  ok('its room opens, inside the game', rm && /\/work$/.test(rm.src), JSON.stringify(rm));
  await page.click('#groomback'); await page.waitForTimeout(300);
  // 6. steering takes the controls back
  await page.click('#gscrbtn'); await until(() => document.querySelectorAll('#gscrb .ghouse').length, 4000);
  await page.locator('#gscrb .ghouse').nth(0).locator('button', { hasText: 'Fly there' }).click(); await page.waitForTimeout(300);
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(300); await page.keyboard.up('ArrowLeft');
  ok('steering hands the controls back', !(await page.evaluate(() => window.theSignal.ap())));
  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' // '));
  await browser.close();
  const f = results.filter(r => !r).length; console.log('\n' + o.size + ': ' + (results.length - f) + ' of ' + results.length + ' passed'); process.exitCode = f ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
