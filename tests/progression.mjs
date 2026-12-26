// Routine progression methods and the deload cycle.   node tests/progression.mjs
import path from 'node:path';
import * as esbuild from 'esbuild';
import { ROOT } from './harness.mjs';

const out = await esbuild.build({ stdin: { contents: "export * from './core/index'; export * from './store/routines';", resolveDir: path.join(ROOT, 'src'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node' });
const C = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

let fails = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) fails++; };
const S = (date, kg, ...reps) => ({ date, sets: reps.map(r => ({ kg, reps: r })) });
const ex = { key: 'bench', repMin: 6, repMax: 8, step: 2.5, def: 40 };

// ---- weeks of the cycle ----
const cyc = { weeks: 3, start: '2026-11-30' };   // a Monday: weeks 1-3 hard, week 4 deload
ok(C.mondayOf('2026-12-13') === '2026-12-07', 'Monday on or before a Sunday');
ok(C.mondayOf('2026-12-07') === '2026-12-07', 'a Monday is its own Monday');
let w = C.cycleWeek(cyc, '2026-11-30'); ok(w.week === 1 && w.of === 4 && !w.deload, 'start date is week 1');
w = C.cycleWeek(cyc, '2026-12-13'); ok(w.week === 2, 'Sunday of the second week is week 2');
w = C.cycleWeek(cyc, '2026-12-21'); ok(w.week === 4 && w.deload, 'week 4 of 3+1 is the deload');
w = C.cycleWeek(cyc, '2026-12-28'); ok(w.week === 1 && !w.deload, 'then it starts again at week 1');
w = C.cycleWeek(cyc, '2026-11-23'); ok(w.week === 4, 'a date before the start counts backwards round the cycle');
ok(C.cycleWeek({}, '2026-12-13') === null && C.cycleWeek(null, '2026-12-13') === null, 'no cycle, no week');
const st = C.startFor('2026-12-17', 3);
ok(C.cycleWeek({ weeks: 4, start: st }, '2026-12-17').week === 3, 'setting "this is week 3" makes it week 3');
ok(C.cycleWeek({ weeks: 4, start: st }, '2026-12-24').week === 4 && C.cycleWeek({ weeks: 4, start: st }, '2026-12-31').deload, 'and the following weeks follow on, ending in the deload');

// ---- cleaning what was saved ----
let n = C.normCycle({ prog: 'wave', weeks: '4', start: '2026-12-10' });
ok(n.prog === 'wave' && n.weeks === 4 && n.start === '2026-12-07', 'cycle kept, start moved to its Monday');
n = C.normCycle({ prog: 'double', weeks: 0, start: 'x' }); ok(!('prog' in n) && !('weeks' in n) && !('start' in n), 'the standard method and no deload store nothing');
n = C.normCycle({ prog: 'magic', weeks: 40 }); ok(!n.prog && !n.weeks, 'unknown method and out-of-range weeks dropped');
const R = C.normRoutines({ lift: [{ id: 'r_a', name: 'Push', items: [{ k: 'bench' }], prog: 'linear', weeks: 5, start: '2026-12-07' }],
  sx: [{ id: 'r_b', name: 'Mob', items: [{ k: 'hip' }], prog: 'linear', weeks: 5 }] }, { lift: () => true, sx: () => true, cd: () => true });
ok(R.lift[0].prog === 'linear' && R.lift[0].weeks === 5 && R.lift[0].start === '2026-12-07', 'movement routines keep their method and cycle');
ok(!('prog' in R.sx[0]) && !('weeks' in R.sx[0]), 'stretch routines never carry one');
const R0 = C.normRoutines({ lift: [{ id: 'r_a', name: 'Push', items: [{ k: 'bench' }] }] }, { lift: () => true, sx: () => true, cd: () => true });
ok(JSON.stringify(R0.lift[0]) === JSON.stringify({ id: 'r_a', name: 'Push', items: [{ k: 'bench' }] }), 'existing routines are saved exactly as before');

// ---- standard method: same as the existing coach ----
const hist = [S('2026-12-01', 60, 8, 8, 8), S('2026-12-03', 60, 8, 8, 8)];
let p = C.progNext(ex, hist, null, '2026-12-05');
let q = C.coachNext(ex, hist.map(s => s.sets));
ok(JSON.stringify(p) === JSON.stringify(q), 'no routine settings: exactly the existing coach');
p = C.progNext(ex, hist, { weeks: 3, start: '2026-11-30' }, '2026-12-05');
ok(p.kind === 'up' && p.load === 62.5 && p.wk === 1 && p.of === 4, 'standard method in a cycle: same advice, tagged with its week');

// ---- deload week ----
p = C.progNext(ex, [S('2026-12-15', 70, 7, 7, 6)], cyc, '2026-12-22');
ok(p.kind === 'deload' && p.load === 62.5 && p.targets[0] === 6 && p.half, 'deload: about 10% lighter (rounded down to the step), bottom of the range, half the sets');
p = C.progNext({ ...ex, step: 0 }, [S('2026-12-15', 70, 7, 7, 6)], cyc, '2026-12-22');
ok(p.kind === 'deload' && p.load === 70, 'no weight step: deload keeps the weight and cuts the sets and reps');
// a deload session does not count as a step back
const withDl = [S('2026-12-08', 60, 8, 8, 8), S('2026-12-15', 60, 8, 8, 8), S('2026-12-22', 52.5, 6, 6)];
p = C.progNext(ex, withDl, cyc, '2026-12-29');
ok(p.kind === 'up' && p.load === 62.5 && p.wk === 1, 'after the deload, progress carries on from the last hard week');
p = C.progNext(ex, withDl, null, '2026-12-29');
ok(p.load === 52.5, '(without the cycle the light session would have set the weight)');

// ---- linear ----
const lin = { prog: 'linear' };
p = C.progNext(ex, [S('2026-12-01', 60, 8, 8, 8)], lin, '2026-12-03');
ok(p.kind === 'lin.up' && p.load === 62.5 && p.targets.every(r => r === 8), 'linear: every set made it, weight up at once');
p = C.progNext(ex, [S('2026-12-01', 60, 8, 8, 8), S('2026-12-03', 62.5, 8, 7, 7)], lin, '2026-12-05');
ok(p.kind === 'lin.same' && p.load === 62.5 && p.fail === 1, 'linear: one miss, same weight');
p = C.progNext(ex, [S('2026-12-01', 60, 8, 8, 8), S('2026-12-03', 62.5, 8, 7, 7), S('2026-12-05', 62.5, 7, 7, 6)], lin, '2026-12-07');
ok(p.kind === 'lin.reset' && p.load === 55, 'linear: two misses running, about 10% lighter');
p = C.progNext({ ...ex, step: 0 }, [S('2026-12-01', 60, 8, 8, 8)], lin, '2026-12-03');
ok(p.kind === 'lin.top' && p.targets[0] === 9, 'linear without a weight step: more reps');

// ---- wave ----
const wave = { prog: 'wave', weeks: 3, start: '2026-11-30' };
const base = [S('2026-11-17', 60, 8, 8, 8)];   // e1RM about 76 (week 3 of the cycle before)
const w1 = C.progNext(ex, base, wave, '2026-12-01'), w2 = C.progNext(ex, base, wave, '2026-12-08'), w3 = C.progNext(ex, base, wave, '2026-12-15');
ok(w1.kind === 'wave' && w1.targets[0] === 8 && w2.targets[0] === 7 && w3.targets[0] === 6, 'wave: reps 8, 7, 6 across the three hard weeks');
ok(w1.load < w2.load && w2.load < w3.load, `wave: weight rises as reps fall (${w1.load}, ${w2.load}, ${w3.load})`);
ok(w1.load <= 60 && w1.load % 2.5 === 0, 'wave: week 1 leaves reps in hand and is a whole weight step');
ok(C.progNext(ex, base, wave, '2026-12-22').kind === 'deload', 'wave: week 4 is the deload');
const better = C.progNext(ex, [...base, S('2026-12-01', 57.5, 11, 10, 10)], wave, '2026-12-08');
ok(better.load > w2.load, 'wave: beating the target raises next week’s weight');
ok(C.progNext(ex, base, { prog: 'wave' }, '2026-12-08').kind === 'up' || C.progNext(ex, base, { prog: 'wave' }, '2026-12-08').kind === 'confirm', 'wave without a deload cycle: standard coach');
ok(C.progNext({ ...ex, unit: 'sec', repMin: 20, repMax: 40, step: 0 }, [S('2026-11-24', 0, 40, 40)], wave, '2026-12-01').kind !== 'wave', 'holds stay on the standard coach');
ok(C.progNext({ ...ex, added: true }, [S('2026-11-24', 10, 8, 8)], wave, '2026-12-01').kind !== 'wave', 'bodyweight movements stay on the standard coach');

// ---- undulating ----
const dup = { prog: 'undulating' };
let h = [S('2026-11-24', 60, 8, 8, 8), S('2026-11-26', 60, 8, 8, 8), S('2026-11-28', 60, 8, 8, 8)];
const d0 = C.progNext(ex, h, dup, '2026-12-01'); h = [...h, S('2026-12-01', d0.load, 6, 6, 6)];
const d1 = C.progNext(ex, h, dup, '2026-12-03'); h = [...h, S('2026-12-03', d1.load, 7, 7, 7)];
const d2 = C.progNext(ex, h, dup, '2026-12-05');
ok(d0.kind === 'dup.heavy' && d1.kind === 'dup.medium' && d2.kind === 'dup.light', 'undulating: heavy, medium, light in turn');
ok(d0.targets[0] === 6 && d1.targets[0] === 7 && d2.targets[0] === 8, 'undulating: bottom, middle and top of the range');
ok(d0.load > d1.load && d1.load > d2.load, `undulating: heavier on the heavy day (${d0.load}, ${d1.load}, ${d2.load})`);

// ---- first session, no range ----
ok(C.progNext(ex, [], { prog: 'linear' }, '2026-12-01').kind === 'first', 'nothing logged yet: first session');
ok(C.progNext({ key: 'x' }, hist, { prog: 'linear' }, '2026-12-01') === null, 'no rep range: no advice, as before');

// ---- 10.2.2: setting the week never wipes earlier training (the "back to 0 kg / does not go up" bug) ----
{
  const today = '2026-12-15', setNow = { prog: 'double', weeks: 3, start: C.startFor(today, 1) };   // "this is week 1"
  const ex2 = { repMin: 6, repMax: 8, step: 2.5, def: 0 };
  let q = C.progNext(ex2, [S('2026-12-09', 40, 8, 8)], setNow, today);
  ok(q.kind !== 'first' && q.load === 40, 'a movement last done the week before "week 1" keeps its weight (was: first session, 0 kg)');
  q = C.progNext(ex2, [S('2026-11-25', 40, 7, 7), S('2026-12-02', 40, 8, 8), S('2026-12-09', 40, 8, 8)], setNow, today);
  ok(q.kind === 'up' && q.load === 42.5, 'two clean weeks before the cycle began still move it up (was: stuck at 40)');
  // a session marked by the routine it was done in wins over this routine's calendar
  const later = { prog: 'double', weeks: 3, start: '2026-11-30' };   // 21-27 Dec is its deload week
  q = C.progNext(ex2, [S('2026-12-02', 40, 8, 8), Object.assign(S('2026-12-23', 40, 8, 8), { deload: false })], later, '2026-12-30');
  ok(q.kind === 'up', 'a session done in another routine without a deload counts, whatever this routine’s calendar says');
  q = C.progNext(ex2, [S('2026-12-02', 40, 7, 7), Object.assign(S('2026-12-23', 36, 6, 6), { deload: true })], later, '2026-12-30');
  ok(q.load === 40, 'a session marked as a deload is still left out');
  q = C.progNext(ex2, [Object.assign(S('2026-12-23', 36, 6, 6), { deload: true })], later, '2026-12-30');
  ok(q.kind !== 'first' && q.load === 36, 'if the only sessions were deload weeks, they are used rather than starting from 0 kg');
}
// ---- guard: random histories and cycles never make a logged movement start from scratch ----
{
  let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const day = n => new Date(Date.parse('2026-06-01T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  let bad = 0, lost = 0, runs = 0;
  for (let i = 0; i < 4000; i++) {
    const exr = { repMin: pick([3, 6, 8]), repMax: pick([6, 8, 12]), step: pick([0, 2.5, 5]), def: 0, unit: null, added: rnd() < 0.2 };
    if (exr.repMax < exr.repMin) exr.repMax = exr.repMin;
    const n = 1 + Math.floor(rnd() * 8), sess = []; let d = Math.floor(rnd() * 60);
    for (let k = 0; k < n; k++) { d += 1 + Math.floor(rnd() * 9); sess.push(S(day(d), pick([20, 40, 60.5]), ...Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => 1 + Math.floor(rnd() * 12)))); if (rnd() < 0.2) sess[sess.length - 1].deload = rnd() < 0.5; }
    const date = day(d + 1 + Math.floor(rnd() * 14));
    const cycle = rnd() < 0.3 ? null : { prog: pick(['double', 'linear', 'wave', 'undulating']), weeks: 1 + Math.floor(rnd() * 6), start: C.startFor(day(Math.floor(rnd() * 140)), 1) };
    const q = C.progNext(exr, sess, cycle, date); runs++;
    if (!q || q.kind === 'first') bad++;
    // no hard (non-deload) session before the cycle began may be left out: same advice as without any cycle
    if (cycle && cycle.prog === 'double' && sess.every(s => s.deload !== true && s.date < cycle.start) && !C.cycleWeek(cycle, date).deload) {
      const plain = C.progNext(exr, sess, { prog: 'double' }, date);
      if (JSON.stringify({ ...q, wk: 0, of: 0 }) !== JSON.stringify({ ...plain, wk: 0, of: 0 })) lost++;
    }
  }
  ok(bad === 0, `guard: in ${runs} random histories, a movement with logged sets never comes back as "first session" (${bad} did)`);
  ok(lost === 0, `guard: training from before a cycle began is never left out (${lost} cases differed)`);
}

// ---- 10.3.2: aims go set by set (was: the weakest set plus one, on every set, so 6, 6, 3 asked for 4, 4, 4) ----
{
  const aims = (x, ...sessions) => C.coachNext(x, sessions.map(([kg, ...reps]) => S('', kg, ...reps).sets));
  const p36 = { repMin: 3, repMax: 6, step: 2.5, def: 0 }, is = (q, kind, ...t) => q.kind === kind && JSON.stringify(q.targets) === JSON.stringify(t);
  ok(is(aims(p36, [40, 5, 5, 5], [40, 6, 6, 3]), 'reps', 6, 6, 4), '6, 6, 3 after 5, 5, 5: next is 6, 6, 4');
  ok(is(aims(p36, [92.5, 6, 4, 4]), 'reps', 6, 5, 5), '6, 4, 4: next is 6, 5, 5');
  ok(is(aims(p36, [40, 5, 5, 5]), 'reps', 6, 6, 6), '5, 5, 5: next is 6, 6, 6');
  ok(is(aims(p36, [47.5, 3, 3]), 'reps', 4, 4), '3, 3: next is 4, 4');
  ok(is(aims({ ...p36, repMin: 6, repMax: 12 }, [40, 10, 9, 4]), 'floor', 10, 9, 6), 'a set under the range: only that set is asked for the bottom');
  ok(is(aims(p36, [40, 8, 6, 5]), 'reps', 6, 6, 6), 'past the top of the range: the top is enough');
  ok(is(aims(p36, [30, 8, 6, 6], [32.5, 2, 1, 1]), 'back', 8, 7, 7), 'building back up after a step too far works the same way');
  ok(is(aims({ repMin: 20, repMax: 40, step: 0, unit: 'sec' }, [0, 32, 30, 20]), 'reps', 32, 30, 25), 'holds too, five seconds at a time');
  ok(JSON.stringify(C.aimsFor({ targets: [6, 6, 4] }, 4)) === '[6,6,4,4]' && JSON.stringify(C.aimsFor({ targets: [6, 6, 4] }, 2)) === '[6,6]' && JSON.stringify(C.aimsFor({ targets: [6, 6, 4] })) === '[6,6,4]',
    'more sets planned than last time take the lowest aim; fewer use the first ones');
  let seed = 11, less = 0, stuck = 0, n = 0; const rnd = m => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % m; };
  for (let i = 0; i < 5000; i++) {
    const x = { repMin: 3 + rnd(6), step: [0, 2.5][rnd(2)], def: 0 }; x.repMax = x.repMin + 1 + rnd(6);
    const reps = Array.from({ length: 1 + rnd(5) }, () => 1 + rnd(16)), q = aims(x, [40, ...reps]);
    if (q.kind !== 'reps' && q.kind !== 'floor') continue;
    n++;
    if (q.targets.some((a, j) => a < Math.min(reps[j], x.repMax))) less++;
    if (Math.min(...q.targets) <= Math.min(...reps)) stuck++;
  }
  ok(n > 1000 && !less && !stuck, `guard: in ${n} random sessions no set is asked for less than it did, and the weakest always for more (${less}, ${stuck})`);
}

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
