// The five places (spine:life-work 3.1 to 3.5), flown: the house as the radio's first call. Played offline: the beach is answered here
// with the repository's own nonsense words in the block's exact shape (tools/nonsense.json), so no real words are read or written.
//   node tests/the-approach/house.js --url http://127.0.0.1:8770/the-approach/ [--size phone|desktop] [--shots DIR]
'use strict';
let chromium; try { chromium = require('playwright-core').chromium; } catch (e) { chromium = require('playwright').chromium; }
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), o = { url: 'http://127.0.0.1:8770/the-approach/', size: 'phone', shots: null };
for (let i = 0; i < a.length; i++) { if (a[i] === '--url') o.url = a[++i]; else if (a[i] === '--size') o.size = a[++i]; else if (a[i] === '--shots') o.shots = a[++i]; }
if (o.shots) fs.mkdirSync(o.shots, { recursive: true });
const SIZES = { phone: { width: 390, height: 844, touch: true }, desktop: { width: 1440, height: 900, touch: false } }, sz = SIZES[o.size];

// the house, in nonsense words, with a page map at 7.1 so each place names its room
const words = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'tools', 'nonsense.json'), 'utf8'));
const t = n => { while (n && typeof n === 'object') n = n._; return n || ''; };
const names = [1, 2, 3, 4, 5].map(i => t(words['3'][i]));
const nine = t(words['3']['5']['9']); if (nine && nine.split(' ').length <= 3) names[4] = nine;   // the fifth place goes by the word at its 9 (Within, on the beach)
words['7'] = words['7'] || {}; words['7']['1'] = { _: 'The pages', 1: names[0] + ', /home: 1', 2: names[1] + ', /work: 3', 3: names[2] + ', /community: 3', 4: names[3] + ', /cyberspace: 3', 5: names[4] + ', /within: 3' };
// a sky: the house among a few hundred other stars
const kinds = ['pool', 'spine', 'function', 'passport', 'shell', 'now', 'archive', 'grain', 'liquid'], nowIso = new Date().toISOString();
const blocks = ['spine:life-work', 'film:the-approach', 'spine:the-approach'];
for (let i = 0; i < 300; i++) blocks.push(kinds[i % 9] + ':lorem' + (i % 37) + (i > 150 ? '-' + i : ''));
const bytes = {}, touched = {}, born = {};
blocks.forEach((b, i) => { bytes[b] = b === 'spine:life-work' ? 42000 : 400 + (i * 97) % 9000; touched[b] = new Date(Date.now() - i * 3600e3).toISOString(); born[b] = new Date(Date.now() - (i + 5) * 86400e3).toISOString(); });
const INDEX = { _: 'index', origin: 'https://beach.happyseaurchin.com', blocks, bytes, touched, born, now: { iso: nowIso, address: '2026432348' } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, hasTouch: sz.touch, isMobile: sz.touch, deviceScaleFactor: Number(process.env.DPR || 1) });
  const results = [], errors = [], opened = [];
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
  await page.addInitScript(() => { window.open = function (u) { (window.__opened = window.__opened || []).push(String(u)); return null; }; });
  await page.goto(o.url, { waitUntil: 'load' });
  const shot = async n => { if (o.shots) await page.screenshot({ path: path.join(o.shots, o.size + '-' + n + '.png') }); };
  const until = async (fn, ms) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn); if (v) return v; if (Date.now() - t0 > ms) return null; await page.waitForTimeout(150); } };
  await until(() => window.theUniverse && window.theUniverse.has && window.theUniverse.has('spine:life-work'), 15000);
  // into the craft: Begin, a listener, and Fly
  await page.click('#gstart'); await page.fill('#gname', 'Lorem'); await page.locator('#groles button').first().click(); await page.click('#gbegin');
  await page.waitForTimeout(600); await shot('1-before-fly');
  if (await page.locator('#gflyb').isVisible()) await page.click('#gflyb');
  const ready = await until(() => window.theSignal && window.theSignal.house().ready, 12000);
  ok('the house is read and placed, five places', ready && (await page.evaluate(() => window.theSignal.house().places.length)) === 5);
  const call = await until(() => document.querySelector('#gcall-house'), 9000);
  ok('the radio\'s first call is the house', !!call, await page.evaluate(() => document.getElementById('gcall').textContent.slice(0, 90)));
  await shot('2-call');
  await page.click('#gcall-house');
  let h = await page.evaluate(() => window.theSignal.house());
  ok('it starts from the outside: the fourth place first', h.next === names[3], h.next);
  await page.waitForTimeout(800); await shot('3-arrow');
  if (o.shots) { await page.evaluate(() => { window.theSignal.placeNear('spine:life-work', 0.24); window.theSignal.aimAt('spine:life-work'); }); await page.keyboard.press('Space'); await page.waitForTimeout(900); await shot('3b-the-house'); }
  // each place in turn: put the craft beside it, stopped, and it docks
  const order = [3, 2, 1, 0, 4];
  for (let k = 0; k < 5; k++) {
    await page.evaluate(() => { window.theSignal.houseNear(); }); await page.keyboard.press('Space');
    const card = await until(() => !document.getElementById('gcall').hidden && /The house/.test(document.getElementById('gcall').textContent), 6000);
    const txt = await page.evaluate(() => document.getElementById('gcall').textContent);
    ok('docks at ' + names[order[k]] + ' and reads its line from the beach', card && txt.indexOf(names[order[k]]) >= 0 && txt.indexOf(t(words['3'][order[k] + 1]['2'])) >= 0, txt.slice(0, 120));
    if (k === 0) await shot('4-first-place');
    if (k < 4) { await page.click('#gcall-room'); const r = await until(() => window.theSignal.room(), 4000); opened.push(r ? r.src : '?'); await page.click('#groomback'); await page.waitForTimeout(300); }
  }
  await shot('5-within');
  ok('each place\u2019s Go in opens its page from the page map, inside the game', opened.join(' ') === '/cyberspace /community /work /home', opened.join(' '));
  await page.click('#gcall-hello');
  const hr = await until(() => window.theSignal.room(), 4000);
  ok('the last place offers Say hello, and it opens inside the game', hr && /\/hello$/.test(hr.src), JSON.stringify(hr));
  await page.click('#groomback');
  h = await page.evaluate(() => window.theSignal.house());
  ok('the house is met and kept as met', h.done && h.at === 5 && !h.next);
  const next = await until(() => document.querySelector('#gcall-mara'), 9000);
  ok('then the radio turns to Mara', !!next);
  await shot('6-then-mara');
  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' // '));
  await browser.close();
  const f = results.filter(r => !r).length; console.log('\n' + o.size + ': ' + (results.length - f) + ' of ' + results.length + ' passed'); process.exitCode = f ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
