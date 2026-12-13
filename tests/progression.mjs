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

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
