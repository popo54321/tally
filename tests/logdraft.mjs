// The workout form comes back after a restart: a tapped timer alert used to restart the Android app and drop the
// sets still waiting. Also checks the set-by-set aims on screen.   node tests/logdraft.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, chromium, openApp, fixture } from './harness.mjs';
import { start } from './serve.mjs';

const { server, url } = await start();
const browser = await chromium.launch();
let fails = 0;
const ok = (c, w) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) fails++; };
const B = 'cx_barbellbenchpress';
/** Bench today (Tuesday 10 November), 3-6 reps, last done 5, 5, 5 then 6, 6, 3 at 40 kg. */
function store() {
  const st = { ...fixture('full-male'), 'tally:aboutSeen:v1': '1', 'tally:tourSeen:v1': '1' };
  const ents = JSON.parse(st['tally:entries:v1']).filter(e => e.date < '2026-11-10');
  ents.forEach(e => { if (e.lifts) delete e.lifts[B]; });
  [['2026-11-03', [5, 5, 5]], ['2026-11-06', [6, 6, 3]]].forEach(([d, r]) => {
    let e = ents.find(x => x.date === d); if (!e) { e = { date: d }; ents.push(e); }
    e.lifts = { ...(e.lifts || {}), [B]: r.map(reps => ({ kg: 40, reps })) };
  });
  st['tally:entries:v1'] = JSON.stringify(ents.sort((a, b) => a.date.localeCompare(b.date)));
  st['tally:exercises:v1'] = JSON.stringify(JSON.parse(st['tally:exercises:v1']).map(x => x.key === B ? { ...x, repMin: 3, repMax: 6, step: 2.5 } : x));
  const plan = JSON.parse(st['tally:plan:v1']); plan.tue = [B, 'cx_backsquat']; st['tally:plan:v1'] = JSON.stringify(plan);
  if (st['tally:plansets:v1']) delete st['tally:plansets:v1'];
  return st;
}
const rows = (p, k = B) => p.evaluate(k => [...document.querySelectorAll(`#sets-${k} .setrow`)].map(r => { const x = r.querySelector('.rp'); return r.querySelector('.kg').value + 'x' + (x.value || '(' + x.placeholder + ')'); }).join(' '), k);
const line = p => p.evaluate(k => { const c = document.getElementById('sets-' + k).parentNode.querySelector('.coachline'); return c ? c.textContent : ''; }, B);
const go = async p => { await p.click('#tabs button[data-pg="workout"]'); await p.waitForTimeout(150); };
const restart = async p => { await p.reload(); await p.waitForTimeout(500); await go(p); };
const rep = (p, i, v, k = B) => p.locator(`#sets-${k} .setrow .rp`).nth(i).fill(v);
const open = async () => { const o = await openApp(browser, url, 'new', { store: store() }); await go(o.page); return o; };

try {
  {
    const o = await open(), p = o.page;
    ok(await rows(p) === '40x(6) 40x(6) 40x(4)', 'last time 6, 6, 3: the boxes ask for 6, 6, 4 (' + await rows(p) + ')');
    ok(/at least 6, 6, 4 \(last time 6, 6, 3\)/.test(await line(p)), 'and so does the line: ' + await line(p));
    const other = await rows(p, 'cx_backsquat');
    // the reported case: log one set, save, the app restarts
    await rep(p, 0, '6'); await p.click('#saveBtn2'); await p.waitForTimeout(300);
    ok(await rows(p) === '40x6 40x(6) 40x(4)', 'one set saved, two waiting');
    await restart(p);
    ok(await rows(p) === '40x6 40x(6) 40x(4)', 'after a restart the two waiting sets are still there (' + await rows(p) + ')');
    ok(/6, 6, 4/.test(await line(p)), 'with the advice line');
    ok(await rows(p, 'cx_backsquat') === other, 'a movement not started yet is unchanged');
    // typed, not saved
    await rep(p, 1, '5'); await restart(p);
    ok(await rows(p) === '40x6 40x5 40x(4)', 'reps typed but not saved come back too (' + await rows(p) + ')');
    // another day and back
    await p.click('#dayPrev'); await p.waitForTimeout(150); await p.click('#dayNext'); await p.waitForTimeout(150);
    ok(await rows(p) === '40x6 40x5 40x(4)', 'and after a look at the day before');
    // a removed set stays removed, a dropped movement stays dropped
    await p.locator(`#sets-${B} .rmset`).nth(2).click();
    await p.click('.exdrop[data-ex="cx_backsquat"]'); await restart(p);
    ok(await rows(p) === '40x6 40x5' && !(await p.$('#sets-cx_backsquat')), 'a removed set and a dropped movement stay away');
    await p.click('#saveBtn2'); await p.waitForTimeout(300);
    const saved = await p.evaluate(k => JSON.parse(localStorage.getItem('tally:entries:v1')).find(e => e.date === '2026-11-10').lifts[k], B);
    ok(JSON.stringify(saved) === JSON.stringify([{ kg: 40, reps: 6 }, { kg: 40, reps: 5 }]), 'saving records only sets with reps');
    ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')');
    await o.ctx.close();
  }
  {
    const o = await open(), p = o.page;
    // 13 hours later the form starts fresh
    await rep(p, 0, '6');
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('tally:draft:v1')); d.at -= 13 * 3600e3; localStorage.setItem('tally:draft:v1', JSON.stringify(d)); });
    await restart(p);
    ok(await rows(p) === '40x(6) 40x(6) 40x(4)', 'after more than 12 hours the form starts fresh');
    // saved sets changed by something else (an import): the saved sets win
    await rep(p, 0, '6');
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('tally:draft:v1')); d.saved = '[["x",[]]]'; localStorage.setItem('tally:draft:v1', JSON.stringify(d)); });
    await restart(p);
    ok(await rows(p) === '40x(6) 40x(6) 40x(4)', 'if the saved sets changed since, they win');
    for (const bad of ['{', '[]', '{"at":1}', JSON.stringify({ at: 4e12, date: '2026-11-10', day: 'tue', saved: '[]', moves: { [B]: [{ kg: '"><img src=x onerror=alert(1)>', reps: 'x', aim: 7 }, null] }, added: 3, dropped: null })]) {
      await p.evaluate(b => localStorage.setItem('tally:draft:v1', b), bad); await restart(p);
      ok(!(await p.$('.initfail')) && !(await p.$(`#sets-${B} img`)), 'a damaged kept form does not stop the app: ' + bad.slice(0, 20));
    }
    ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')');
    await o.ctx.close();
  }
  {
    // back to the page and the spot you left
    const o = await open(), p = o.page;
    const at = () => p.evaluate(() => [document.querySelector('#tabs button.on').dataset.pg, Math.round(window.scrollY)]);
    const again = async () => { await p.reload(); await p.waitForTimeout(500); return at(); };
    await p.locator(`#sets-${B}`).evaluate(x => window.scrollTo(0, x.getBoundingClientRect().top + window.scrollY - 100)); await p.waitForTimeout(400);
    const was = await at(), now = await again();
    ok(was[1] > 0 && now[0] === 'workout' && Math.abs(now[1] - was[1]) <= 2, `after a restart: the Workout page, same spot (${was} -> ${now})`);
    await p.waitForTimeout(300);
    
    // leaving the page keeps the place, so the test's own value goes in as the next page starts
    await p.addInitScript(() => { const v = sessionStorage.getItem('__place'); if (v) localStorage.setItem('tally:place:v1', v); });
    const setPlace = v => p.evaluate(v => sessionStorage.setItem('__place', v), v), t = await p.evaluate(() => Date.now());
    await setPlace(JSON.stringify({ page: 'workout', y: 0, at: t - 3 * 3600e3 }));
    ok((await again())[0] === 'body', 'after 3 hours away: the Body page as usual');
    for (const bad of ['{', JSON.stringify({ page: 'nope', at: t })]) { await setPlace(bad); ok((await again())[0] === 'body' && !(await p.$('.initfail')), 'an unreadable place opens Body: ' + bad.slice(0, 14)); }
    ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')');
    await o.ctx.close();
  }
  const rec = fs.readFileSync(path.join(ROOT, 'android/app/java/com/bodyandiron/traininglog/AlarmReceiver.java'), 'utf8');
  ok(/setFlags\([^)]*FLAG_ACTIVITY_SINGLE_TOP/.test(rec), 'Android: the timer alert returns to the open screen instead of restarting it');
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} kept-form check(s) FAILED` : 'all kept-form checks passed');
if (fails) process.exitCode = 1;
