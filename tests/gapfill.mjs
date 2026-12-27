// Several missed days on the Body page: fill the whole gap with one tap, Undo, and saved estimates that follow
// new weigh-ins for 14 days.   node tests/gapfill.mjs [folder for pictures]
import { chromium, openApp, fixture } from './harness.mjs';
import { start } from './serve.mjs';

const { server, url } = await start();
const browser = await chromium.launch();
let fails = 0;
const ok = (c, w) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) fails++; };
const day = n => new Date(Date.parse('2026-11-10T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);   // 0 = today
/** Logged every day but the `gap` days up to yesterday. The gap's third day has a workout, its fourth typed protein. */
function store(gap) {
  const st = { ...fixture('full-male'), 'tally:aboutSeen:v1': '1', 'tally:tourSeen:v1': '1' }, es = [];
  for (let i = -45; i < -gap; i++) es.push({ date: day(i), day: 'mon', weight: 80 + (i % 3) / 10, kcal: 2200 + (i % 5) * 40, prot: 130, lifts: {} });
  es.push({ date: day(-gap + 2), day: 'mon', lifts: { cx_backsquat: [{ kg: 60, reps: 5 }] } }, { date: day(-gap + 3), day: 'mon', prot: 99, lifts: {} });
  st['tally:entries:v1'] = JSON.stringify(es); return st;
}
const entries = p => p.evaluate(() => Object.fromEntries(JSON.parse(localStorage.getItem('tally:entries:v1')).map(e => [e.date, e])));
const shown = (p, id) => p.isVisible('#' + id), val = (p, id) => p.inputValue('#' + id);
const back = async (p, n) => { for (let i = 0; i < n; i++) await p.click('#dayPrev'); await p.waitForTimeout(100); };

try {
  for (const viewport of ['phone', 'desktop']) {
    const o = await openApp(browser, url, 'new', { store: store(10), viewport }), p = o.page;
    ok(!(await shown(p, 'gapFill')), viewport + ': nothing offered on today');
    await back(p, 2);
    ok(/Fill all 10 missed days/.test(await p.textContent('#gapBtn')) && await shown(p, 'gapBtn'), 'on a missed day: ' + await p.textContent('#gapBtn'));
    if (process.argv[2]) await p.locator('#cardBody').screenshot({ path: `${process.argv[2]}/gap-${viewport}-1.png` });
    const was = await entries(p);
    await p.fill('#fWeight', '81.5');   // typed, not saved: must stay
    await p.click('#gapBtn'); await p.waitForTimeout(300);
    let e = await entries(p); const gap = Array.from({ length: 10 }, (_, i) => day(i - 10));
    ok(gap.every(d => e[d] && e[d].kcal > 1000 && e[d].est.kcal && e[d].weight == null) && new Set(gap.map(d => e[d].kcal)).size === 1, `all ten days filled with ${e[gap[0]].kcal} kcal, no weights`);
    ok(e[gap[3]].prot === 99 && !e[gap[3]].est.prot && e[gap[2]].lifts.cx_backsquat.length === 1, 'typed protein and the workout inside the gap are kept');
    ok(await val(p, 'fKcal') === String(e[gap[8]].kcal) && await val(p, 'fWeight') === '81.5', 'the box shows it, and a weight being typed stays');
    ok(/Filled 10 days/.test(await p.textContent('#gapNote')) && await shown(p, 'gapUndo') && !(await shown(p, 'gapBtn')), 'the message with Undo: ' + await p.textContent('#gapNote'));
    if (process.argv[2]) await p.locator('#cardBody').screenshot({ path: `${process.argv[2]}/gap-${viewport}-2.png` });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'no sideways scrolling');
    await p.click('#gapUndo'); await p.waitForTimeout(300);
    ok(JSON.stringify(await entries(p)) === JSON.stringify(was) && await val(p, 'fKcal') === '' && await shown(p, 'gapBtn'), 'Undo puts every day back exactly');
    // fill again, then a weigh-in and food today: the estimates follow, a typed number does not
    await p.fill('#fWeight', ''); await p.click('#gapBtn'); await p.waitForTimeout(200);
    await p.click('#dayPrev'); await p.fill('#fKcal', '3333'); await p.click('#saveBtn'); await p.waitForTimeout(300);
    e = await entries(p); ok(e[day(-3)].kcal === 3333 && !(e[day(-3)].est || {}).kcal, 'an estimate can be replaced by typing');
    await o.ctx.close();
    ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')');
  }
  {
    const o = await openApp(browser, url, 'new', { store: store(10) }), p = o.page;
    await back(p, 1); await p.click('#gapBtn'); await p.waitForTimeout(200);
    const a = await entries(p);
    await p.click('#dayNext'); await p.fill('#fWeight', '82'); await p.fill('#fKcal', '2200'); await p.click('#saveBtn'); await p.waitForTimeout(300);
    const b = await entries(p), msg = await p.textContent('#savedMsg');
    ok(b[day(-5)].kcal > a[day(-5)].kcal, `2 kg heavier after the gap: the ≈ days go from ${a[day(-5)].kcal} to ${b[day(-5)].kcal} kcal`);
    ok(/10 ≈ days updated/.test(msg), 'and the save message says so: ' + msg);
    await back(p, 1);
    ok(/until 23/.test(await p.textContent('#gapNote')), 'a filled day says until when it moves: ' + await p.textContent('#gapNote'));
    ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')');
    await o.ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} gap check(s) FAILED` : 'all gap checks passed');
if (fails) process.exitCode = 1;
