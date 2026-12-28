// Checks travel plans: between two dates their routines replace the usual week (log, week strip, session),
// the usual week is never touched and comes back afterwards, editing inside a trip edits the trip,
// overlapping trips are refused.   node tests/travel.mjs
import { chromium, openApp, openTabOf, fixture } from './harness.mjs';
import { start } from './serve.mjs';

const { server, url } = await start();
const browser = await chromium.launch();
let fails = 0;
const ok = (c, w) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) fails++; };
const R = p => p.evaluate(() => JSON.parse(localStorage.getItem('tally:routines:v1')));
const plan = p => p.evaluate(() => localStorage.getItem('tally:plan:v1'));
const logKeys = p => p.evaluate(() => [...document.querySelectorAll('#exWrap [id^="sets-"]')].map(b => b.id.slice(5)));
const visible = (p, id) => p.evaluate(i => { const e = document.getElementById(i); return !!e && e.offsetParent !== null; }, id);

try {
  const o = await openApp(browser, url, 'new', { store: { ...fixture('full-male'), 'tally:aboutSeen:v1': '1', 'tally:tourSeen:v1': '1' } });
  const p = o.page;   // the test clock is Tuesday 10 November 2026
  await p.click('#tabs button[data-pg="workout"]'); await p.waitForTimeout(200);
  const usualPlan = await plan(p), usualWeek = JSON.stringify((await R(p)).week);
  const wed = (await R(p)).lift.find(r => r.name === 'Wednesday'), monSx = (await R(p)).sx.find(r => r.name === 'Monday');
  ok(!(await visible(p, 'awayNote')) && (await logKeys(p)).length === 0, 'before: an ordinary Tuesday (rest day for lifting)');

  // plan a trip around today
  await p.click('#rtKind button[data-k="away"]');
  ok(await visible(p, 'awNew') && /replaces your usual routines between two dates/.test(await p.textContent('#awList')), 'the Travel tab explains itself');
  await p.click('#awNew');
  await p.fill('#awName', 'Bali trip'); await p.fill('#awFrom', '2026-11-09'); await p.fill('#awTo', '2026-11-22');
  await p.click(`#awPool [data-id="${wed.id}"]`); await p.click(`#awPool [data-id="${monSx.id}"]`);
  ok(await p.$$eval('#awItems .awitem', x => x.length) === 2 && await p.$$eval('#awItems .awitem:nth-child(1) .awdays .on', x => x.length) === 7, 'added routines run every day by default');
  await p.click('#awItems .awitem:nth-child(2) .awdays button[data-d="sun"]');   // no stretching on Sundays
  await p.click('#awSave'); await p.waitForTimeout(300);
  let rr = await R(p), trip = rr.away[0];
  ok(rr.away.length === 1 && trip.name === 'Bali trip' && trip.from === '2026-11-09' && trip.to === '2026-11-22', 'saved: Bali trip, 9 to 22 November');
  ok(trip.week.lift.tue.includes(wed.id) && !(trip.week.sx.sun || []).includes(monSx.id) && trip.week.sx.mon.includes(monSx.id), 'with its own week (stretching every day but Sunday)');
  ok(JSON.stringify(rr.week) === usualWeek && await plan(p) === usualPlan, 'the usual week, and the plan older versions read, are untouched');

  // today is inside the trip
  await openTabOf(p, '#awayNote');
  ok(await visible(p, 'awayNote') && /Travel plan “Bali trip” until 22 November\. Your usual routines come back on 23 November\./.test(await p.textContent('#awayNoteText')), 'the Workout card says a travel plan runs, and when the usual routines come back');
  ok((await logKeys(p)).join(',') === 'cx_backsquat,cx_legpress,cx_plank', 'Tuesday’s log now has the trip’s workout');
  ok(/Travel routines/.test(await p.textContent('#dayRt')) && /Wednesday/.test(await p.textContent('#dayRtList')), 'the routines row shows the trip’s routines');
  ok(/back squat/i.test(await p.textContent('#sched')), 'the week strip shows the trip too');
  ok(await p.evaluate(() => [...document.querySelectorAll('#mobWrap .mobrow')].map(r => r.dataset.k).join(',')) === 'sx_couchstretch,sx_pigeonpose', 'and the trip’s stretches');
  // editing inside the trip edits the trip
  await p.click(`#dayRtList button[data-rid="${monSx.id}"]`); await p.waitForTimeout(250);
  rr = await R(p);
  ok(!(rr.away[0].week.sx.tue || []).includes(monSx.id) && JSON.stringify(rr.week) === usualWeek, '✕ on a routine inside the trip takes it off the trip’s Tuesday only; the usual week is unchanged');
  await p.reload(); await p.waitForTimeout(600); await p.click('#tabs button[data-pg="workout"]'); await p.waitForTimeout(200);
  ok((await logKeys(p)).join(',') === 'cx_backsquat,cx_legpress,cx_plank' && await visible(p, 'awayNote'), 'still a trip day after a restart');

  // after the trip: the usual week, by itself
  for (let i = 0; i < 13; i++) await p.click('#dayNext');   // Monday 23 November
  await p.waitForTimeout(300);
  ok(!(await visible(p, 'awayNote')) && (await logKeys(p)).join(',') === 'cx_barbellbenchpress,cx_overheadpress,cx_dumbbelllateralraise', 'the day after the trip: the usual Monday, with nothing to set back');
  for (let i = 0; i < 14; i++) await p.click('#dayPrev');   // Monday 9 November, the first day
  await p.waitForTimeout(300);
  ok(await visible(p, 'awayNote') && (await logKeys(p)).join(',').startsWith('cx_backsquat,cx_legpress,cx_plank'), 'the first day of the trip counts as a trip day (its logged workout shows too)');
  await p.click('#dayPrev'); await p.waitForTimeout(300);
  ok(!(await visible(p, 'awayNote')), 'the day before it does not');
  await p.click('#dayNext'); await p.click('#dayNext'); await p.waitForTimeout(200);   // back to Tuesday 10th

  // routines list mentions the trip; overlapping trips are refused
  await p.click('#rtKind button[data-k="lift"]');
  ok(/in Bali trip/.test(await p.textContent('#rtRows')), 'the routines list says which routines a trip uses');
  await p.click('#rtKind button[data-k="away"]'); await p.click('#awNew');
  await p.fill('#awName', 'Work trip'); await p.fill('#awFrom', '2026-11-20'); await p.fill('#awTo', '2026-11-30'); await p.click('#awSave');
  ok(/overlap “Bali trip”/.test(await p.textContent('#awMsg')), 'a trip overlapping another is refused');
  await p.fill('#awFrom', '2026-11-30'); await p.fill('#awTo', '2026-11-25'); await p.click('#awSave');
  ok(/last day comes after the first/.test(await p.textContent('#awMsg')), 'the last day must come after the first');
  await p.fill('#awFrom', '2026-11-25'); await p.fill('#awTo', '2026-12-03'); await p.click('#awSave'); await p.waitForTimeout(300);
  ok((await R(p)).away.length === 2 && (await R(p)).away[1].name === 'Work trip', 'a later trip with no routines (no training) is fine');

  // a backup carries the trips
  await p.click('#tabs button[data-pg="settings"]'); await p.click('#exportBtn'); await p.waitForTimeout(300);
  const bk = JSON.parse(await p.inputValue('#exportBox'));
  ok(bk.routines && bk.routines.away && bk.routines.away.length === 2, 'backups include travel plans');

  // removing the trip: the usual week again, nothing to restore
  await p.click('#tabs button[data-pg="workout"]'); await p.click('#rtKind button[data-k="away"]');
  await p.click(`#awRows [data-awedit="${trip.id}"]`); await p.click('#awDelete'); await p.click('#awDelete'); await p.waitForTimeout(300);
  rr = await R(p);
  ok(rr.away.length === 1 && !(await visible(p, 'awayNote')) && (await logKeys(p)).length === 0, 'removing the trip brings the usual Tuesday straight back');
  ok(JSON.stringify(rr.week) === usualWeek && await plan(p) === usualPlan, 'and the usual week was never changed');
  ok(o.errors.length === 0, 'no page errors (' + o.errors.join(' | ') + ')');
  await o.ctx.close();
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} travel check(s) FAILED` : 'all travel checks passed');
if (fails) process.exitCode = 1;
