// Arriving should be fun (Matthew, 10 December 2026: "I flew to the location and couldn't seem to dock. And then a swarm pushed me
// back. Games are supposed to be fun. Why can't I fly manually or auto pilot to my pages and then have something exciting happen to
// take me in."). Played offline on the same nonsense house as easy.js.
//   node tests/the-approach/way-in.js --url http://127.0.0.1:8770/the-approach/ [--size phone|desktop] [--shots DIR]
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
const blocks = ['spine:life-work', 'film:the-approach', 'spine:the-approach', 'pool:giant', 'passport:Phenomemental'];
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
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::|404/.test(m.text())) errors.push(m.text()); });
  // the house met on an earlier flight, and Matthew flying as himself
  await page.addInitScript(() => { window.open = function (u) { (window.__opened = window.__opened || []).push(String(u)); return null; }; try { localStorage.setItem('approach.house', JSON.stringify({ at: 5, done: Date.now(), declined: 0 })); localStorage.setItem('approach.handle', JSON.stringify('Phenomemental')); } catch (e) {} });
  await page.goto(o.url, { waitUntil: 'load' });
  const shot = async n => { if (o.shots) await page.screenshot({ path: path.join(o.shots, o.size + '-' + n + '.png') }); };
  const until = async (fn, ms, arg) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn, arg); if (v) return v; if (Date.now() - t0 > ms) return null; await page.waitForTimeout(150); } };
  const panelText = () => page.evaluate(() => document.getElementById('gcall').hidden ? '' : document.getElementById('gcall').textContent);
  await until(() => window.theUniverse && window.theUniverse.has && window.theUniverse.has('spine:life-work'), 15000);
  await page.click('#gstart'); await page.fill('#gname', 'Lorem'); await page.locator('#groles button').first().click(); await page.click('#gbegin');
  await page.waitForTimeout(600);
  if (await page.locator('#gflyb').isVisible()) await page.click('#gflyb');
  await until(() => window.theSignal && window.theSignal.house().ready, 12000);
  await page.evaluate(() => { const c = document.getElementById('gcall'); if (c) c.hidden = true; });

  // 1. home is the house, for the one whose house it is
  const home = await until(() => window.theSignal.home(), 4000);
  ok('flying as Phenomemental, HOME is the house, not the passport', home === 'spine:life-work', home);

  // 2. the house button: always there in flight; it flies you to the house, and the hall's beam takes you
  const hb = await page.evaluate(() => { const b = document.getElementById('ghome'), r = b.getBoundingClientRect(); return { shown: !b.hidden, text: b.textContent, h: r.height, top: r.top, left: r.left }; });
  ok('The house button shows in flight, at least 44 pixels high', hb.shown && hb.text === 'The house' && hb.h >= 44, JSON.stringify(hb));
  await shot('1-house-button');
  await page.click('#ghome');
  ok('tapping it sets the autopilot for the house', (await page.evaluate(() => window.theSignal.ap())) === 'Lorem Ipsum', await page.evaluate(() => window.theSignal.ap()));
  const caughtHall = await until(() => { const b = window.theSignal.beam(); return b && b.hall ? b : null; }, 45000);
  ok('the autopilot arrives and the hall’s beam catches the craft', !!caughtHall, JSON.stringify(caughtHall));
  await page.waitForTimeout(500); await shot('2-beam');
  const hallCard = await until(() => !document.getElementById('gcall').hidden ? document.getElementById('gcall').textContent : null, 4000);
  ok('the hall speaks: Go in, and the five places to be carried to', !!hallCard && hallCard.indexOf('Go in') >= 0 && names.every(n => hallCard.indexOf(n) >= 0) && hallCard.indexOf('Fly on') >= 0, hallCard && hallCard.slice(0, 120));
  await shot('3-hall');

  // 3. carried on to a place: the craft flies there, its beam catches, Go in dives into the room inside the game
  await page.locator('#gcall button', { hasText: names[1] }).click();
  ok('a place in the hall sets the autopilot for it', (await page.evaluate(() => window.theSignal.ap())) === names[1]);
  const caught = await until(n => { const b = window.theSignal.beam(); return b && b.lamp === n && b.met ? b : null; }, 45000, names[1]);
  ok('arriving at the lamp, its beam catches the craft', !!caught, JSON.stringify(caught));
  const held = await page.evaluate(() => window.theSignal.state().speed);
  ok('the beam holds the craft still', held < 0.03, held);
  await page.click('#gcall-room'); await page.waitForTimeout(500); await shot('4-going-in');
  const room = await until(() => window.theSignal.room(), 3000);
  ok('Go in dives through, and the room opens inside the game', room && room.name === names[1] && /\/work$/.test(room.src), JSON.stringify(room));
  ok('nothing opened in another tab', !(await page.evaluate(() => window.__opened && window.__opened.length)));
  const rm = await page.evaluate(() => { const b = document.getElementById('groomback').getBoundingClientRect(), r = document.getElementById('groom').getBoundingClientRect(); return { bh: b.height, w: r.width, h: r.height, focus: document.activeElement && document.activeElement.id }; });
  ok('the room fills the screen, with Back to the sky in reach and focused', rm.bh >= 44 && rm.w >= sz.width - 1 && rm.h >= sz.height - 1 && rm.focus === 'groomback', JSON.stringify(rm));
  await page.waitForTimeout(600); await shot('5-room');
  await page.click('#groomback'); await page.waitForTimeout(400);
  const back = await page.evaluate(() => ({ room: window.theSignal.room(), beam: window.theSignal.beam(), lamp: window.theSignal.beside().lamp }));
  ok('Back to the sky: the room closes, and you are beside the lamp, free', !back.room && !back.beam && back.lamp === names[1], JSON.stringify(back));
  await page.waitForTimeout(1200);
  ok('beside the lamp you just left, its beam does not catch you again', !(await page.evaluate(() => window.theSignal.beam())));
  const pill = await page.evaluate(() => ({ shown: !document.getElementById('gdock').hidden, label: document.getElementById('gdocks').textContent, name: document.getElementById('gdockn').textContent, btn: document.getElementById('gdockhere').textContent }));
  ok('the pill says THE HOUSE and offers Go in', pill.shown && pill.label === 'THE HOUSE' && pill.name === names[1] && pill.btn === 'Go in', JSON.stringify(pill));
  await shot('6-back');
  await page.click('#gdockhere');
  const room2 = await until(() => window.theSignal.room(), 4000);
  ok('Go in on the pill takes you straight in', room2 && room2.name === names[1], JSON.stringify(room2));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok('Escape comes back to the sky, still flying', !(await page.evaluate(() => window.theSignal.room())) && (await page.evaluate(() => window.theSignal.state().flying)));

  // 4. by hand: fly straight at a lamp and its beam catches you; pass one by sideways and nothing happens
  await page.evaluate(() => window.theSignal.manualApproach(2, 0.16));
  await page.keyboard.press('3');
  const c2 = await until(() => window.theSignal.beam(), 15000);
  const want2 = await page.evaluate(() => window.theSignal.house().places[2].split(' /')[0]);
  ok('flying straight at a lamp by hand, its beam catches you', !!c2 && c2.lamp === want2, JSON.stringify(c2) + ' wanted ' + want2);
  await until(() => !document.getElementById('gcall').hidden, 3000);
  await page.click('#gcall-on'); await page.waitForTimeout(300);
  await page.evaluate(() => window.theSignal.manualApproach(3, 0.05, true)); await page.waitForTimeout(2500);
  ok('passing a lamp by sideways, nothing catches you', !(await page.evaluate(() => window.theSignal.beam())), JSON.stringify(await page.evaluate(() => window.theSignal.beside())));

  // 5. outside a rescue, the Archive never hunts you or pushes you
  await page.keyboard.press('Space'); await page.waitForTimeout(400);
  await page.evaluate(() => window.theSignal.arcOnMe());
  const a0 = await page.evaluate(() => window.theSignal.arc());
  await page.waitForTimeout(2500);
  const a1 = await page.evaluate(() => window.theSignal.arc()), sp = await page.evaluate(() => window.theSignal.state().speed);
  const said = await page.evaluate(() => document.getElementById('gsay').textContent);
  ok('outside a rescue the Archive drifts away from you instead of hunting you', a1 > a0 + 0.05, a0 + ' then ' + a1);
  ok('and it never shoves the craft, nor speaks to you', sp < 0.05 && !/keep it all|Something dark/.test(said), 'speed ' + sp + ' · ' + said);

  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' // '));
  await browser.close();
  const f = results.filter(r => !r).length; console.log('\n' + o.size + ': ' + (results.length - f) + ' of ' + results.length + ' passed'); process.exitCode = f ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
