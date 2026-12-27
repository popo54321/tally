// Missed days fill themselves, every ≈ number keeps up with the logs around it, and a day that looks wrong is
// asked about the next day.   node tests/gapfill.mjs [folder for pictures]
import { chromium, openApp, fixture } from './harness.mjs';
import { start } from './serve.mjs';

const { server, url } = await start();
const browser = await chromium.launch();
let fails = 0;
const ok = (c, w) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) fails++; };
const day = n => new Date(Date.parse('2026-11-10T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);   // 0 = today
/** Every day from 45 days ago to yesterday logged, then changed by edit: a day set to null is missing. */
function store(edit = {}, theme) {
  const st = { ...fixture('full-male'), 'tally:aboutSeen:v1': '1', 'tally:tourSeen:v1': '1' }, es = [];
  for (let i = -45; i < 0; i++) {
    const e = { date: day(i), day: 'mon', weight: 80 + (i % 3) / 10, kcal: 2200 + (i % 5) * 40, prot: 130, lifts: {} };
    if (edit[i] !== null) es.push(i in edit ? { date: e.date, day: 'mon', lifts: {}, ...edit[i] } : e);
  }
  st['tally:entries:v1'] = JSON.stringify(es);
  if (theme) st['tally:theme:v1'] = JSON.stringify(theme);
  return st;
}
const entries = p => p.evaluate(() => Object.fromEntries(JSON.parse(localStorage.getItem('tally:entries:v1')).map(e => [e.date, e])));
const val = (p, id) => p.inputValue('#' + id), popup = p => p.evaluate(() => document.getElementById('oddWrap').classList.contains('show'));
const back = async (p, n) => { for (let i = 0; i < n; i++) await p.click('#dayPrev'); await p.waitForTimeout(100); };
const pic = async (p, sel, name) => { if (process.argv[2]) await (sel ? p.locator(sel) : p).screenshot({ path: `${process.argv[2]}/${name}.png` }); };
const open = async (st, viewport = 'phone') => { const o = await openApp(browser, url, 'new', { store: st, viewport }); await o.page.waitForTimeout(300); return o; };
const done = async o => { ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')'); await o.ctx.close(); };

try {
  for (const viewport of ['phone', 'desktop']) {
    const lift = { cx_backsquat: [{ kg: 60, reps: 5 }] };
    const o = await open(store({ '-1': null, '-2': { lifts: lift }, '-3': { prot: 99 }, '-20': null, '-40': { kcal: 1111, prot: 11, est: { kcal: true, prot: true } }, '-10': { kcal: 1111, prot: 130, weight: 80 } }), viewport), p = o.page;
    const a = await entries(p), full = d => a[d] && a[d].kcal > 1800 && a[d].prot > 90 && a[d].weight > 79 && a[d].est;
    ok([-1, -2, -3, -20].every(i => full(day(i))), viewport + ': opening the app fills the missed days: ' + [-1, -2, -3, -20].map(i => a[day(i)].kcal));
    ok(a[day(-40)].kcal > 1800 && a[day(-40)].prot > 90, 'an estimate saved 40 days back is brought up to date');
    ok(a[day(-2)].lifts.cx_backsquat.length === 1 && a[day(-3)].prot === 99 && !a[day(-3)].est.prot && a[day(-10)].kcal === 1111 && !a[day(0)], 'workouts and typed numbers are kept, today is left alone');
    ok(!(await popup(p)), 'nothing looks wrong, so nothing is asked');
    await back(p, 1); const was = await val(p, 'fKcal');
    ok(was === String(a[day(-1)].kcal) && await p.isVisible('#gapNote'), 'yesterday shows its estimate and says so');
    const look = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('fKcal')), h = getComputedStyle(document.getElementById('fHeight')); return [c.color, h.color, c.fontStyle]; });
    ok(look[0] !== look[1] && look[2] === 'normal', 'in its own colour, not slanted: ' + look);
    await pic(p, '#cardBody', 'est-body-' + viewport);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'no sideways scrolling');
    // deleting it and tapping ≈ gives the number already there
    await p.fill('#fKcal', ''); await p.click('#fKcalEst'); ok(await val(p, 'fKcal') === was, 'deleting it and tapping ≈ gives the same number');
    // + starts from the first real meal, not from the estimate
    await p.click('#fKcalAdd'); ok(await val(p, 'fKcal') === '', '+ on an estimate starts afresh');
    await p.fill('#fKcal', '2500'); await p.click('#saveBtn'); await p.waitForTimeout(300);
    const b = await entries(p); ok(b[day(-1)].kcal === 2500 && !b[day(-1)].est.kcal && b[day(-1)].est.prot, 'typing your own number replaces it');
    ok(b[day(-2)].kcal !== a[day(-2)].kcal && /≈ days? updated/.test(await p.textContent('#savedMsg')), 'the days beside it follow at once: ' + await p.textContent('#savedMsg'));
    // window
    await p.click('#segPeriod button[data-p="14"]'); await p.waitForTimeout(300);
    const c = await entries(p); ok(c[day(-20)].kcal !== b[day(-20)].kcal, `another window moves an old one: ${b[day(-20)].kcal} to ${c[day(-20)].kcal}`);
    // fasting on a filled day, and back
    await back(p, 1); await p.click('#fastBtn'); await p.waitForTimeout(200);
    let e = (await entries(p))[day(-2)]; ok(e.fast && e.kcal == null && e.est && !e.est.kcal && await val(p, 'fKcal') === '', 'marking it as fasting takes the food estimate away');
    await p.click('#fastBtn'); await p.waitForTimeout(200); e = (await entries(p))[day(-2)]; ok(!e.fast && e.est.kcal && await val(p, 'fKcal') === String(e.kcal), 'and back');
    // coming back to the app leaves typing alone
    await p.fill('#fWeight', '77.7'); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(200);
    ok(await val(p, 'fWeight') === '77.7', 'coming back does not disturb what is being typed');
    await done(o);
  }
  for (const viewport of ['phone', 'desktop']) {
    const st = store({ '-1': { kcal: 20 }, '-4': { kcal: 200, prot: 130, weight: 80 }, '-5': { kcal: 2200, prot: 130, weight: 8 }, '-6': { kcal: 22, prot: 130, weight: 80 }, '-30': { kcal: 30, prot: 130, weight: 80 } });
    const o = await open(st, viewport), p = o.page, txt = () => p.textContent('#oddWrap');
    ok(await popup(p) && /Check yesterday/.test(await txt()) && /20 kcal logged/.test(await txt()), viewport + ': 20 kcal yesterday is asked about');
    await pic(p, null, 'odd-' + viewport);
    ok(await p.evaluate(() => [...document.querySelectorAll('.oddfoot button')].every(b => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth && r.bottom <= innerHeight; })), 'its buttons fit and are big enough to tap');
    await p.click('#oddEst'); await p.waitForTimeout(300);
    let e = await entries(p); ok(e[day(-1)].kcal > 1800 && e[day(-1)].est.kcal, 'turned into an estimate: ' + e[day(-1)].kcal);
    ok(await popup(p) && /200 kcal logged/.test(await txt()), 'then the next one');
    await p.click('#oddFast'); await p.waitForTimeout(300);
    e = await entries(p); ok(e[day(-4)].fast && e[day(-4)].kcal === 200, 'marked as fasting, its number kept');
    ok(/8 kg logged/.test(await txt()) && !(await p.isVisible('#oddFast')), 'a wrong weight, without the fasting button');
    await p.click('#oddOk'); await p.waitForTimeout(300);
    e = await entries(p); ok(e[day(-5)].ok && e[day(-5)].weight === 8, 'kept as it is');
    await p.click('#oddOpen'); await p.waitForTimeout(300);
    ok(await val(p, 'fDate') === day(-6) && !(await popup(p)) && await val(p, 'fKcal') === '22', 'Go and check opens that day; a day 30 days back is not asked about');
    await done(o);
    const o2 = await open({ ...st, 'tally:entries:v1': JSON.stringify(Object.values(e)) }, viewport);
    ok(await popup(o2.page) && /22 kcal logged/.test(await o2.page.textContent('#oddWrap')), 'next time only the one not settled is asked about');
    await o2.page.keyboard.press('Escape'); ok(!(await popup(o2.page)), 'Escape closes it');
    await done(o2);
  }
  {
    // a month away with nothing logged, then home: first opened with nothing weighed, then weighed 1.5 kg up
    const st = { ...store(), 'tally:entries:v1': JSON.stringify(Array.from({ length: 40 }, (_, i) => ({ date: day(-70 + i), day: 'mon', weight: 80 + (i % 3) / 10, kcal: 2200 + (i % 5) * 40, prot: 130, lifts: {} }))) };
    const o = await open(st), p = o.page, a = await entries(p), away = Array.from({ length: 30 }, (_, i) => day(-30 + i));
    const maint = () => p.evaluate(() => +document.querySelectorAll('#calibOut .cs-val')[1].firstChild.textContent), m0 = await maint();
    ok(away.every(d => a[d] && a[d].kcal > 1800 && a[d].prot === 130 && a[d].weight > 79), 'a month away: all 30 days filled, ' + a[day(-15)].kcal + ' kcal');
    await p.fill('#fWeight', '81.6'); await p.fill('#fKcal', '2300'); await p.fill('#fProt', '130'); await p.click('#saveBtn'); await p.waitForTimeout(400);
    const b = await entries(p), m1 = await maint();
    ok(away.every(d => b[d].kcal > a[d].kcal + 200) && b[day(-1)].weight > b[day(-29)].weight + 1, `1.5 kg up on the first weigh-in home: all 30 go up at once, to ${b[day(-15)].kcal} kcal, and the weight climbs across the trip`);
    ok(m1 > 1800 && Math.abs(m1 - m0) < 150, `the maintenance estimate holds: ${m0} before, ${m1} after`);
    await done(o);
  }
  {
    // the colour can be chosen, and stays readable
    const o = await open(store({ '-1': null }, { font: 'min', colors: { '--est': '#00aaff' }, scale: 1 })), p = o.page;
    await back(p, 1);
    const own = await p.evaluate(() => getComputedStyle(document.getElementById('fKcal')).color);
    const [r, g, b] = own.match(/\d+/g).map(Number); ok(b > g && g > r && b > 120, 'your own colour is used: ' + own);
    await p.click('#tabs button[data-pg="history"]'); await p.waitForTimeout(200);
    ok(await p.locator('#histBody .est').first().evaluate(x => getComputedStyle(x).color) === own && !(await p.locator('#histBody tr').first().locator('.del').count()), 'the same in History; a day of estimates only has no ✕');
    await done(o);
  }
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} estimate check(s) FAILED` : 'all estimate checks passed');
if (fails) process.exitCode = 1;
