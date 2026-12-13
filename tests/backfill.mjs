// Missed days (backward average fill): simulated people with a stretch of unlogged days whose real intake is
// known, checked against what the fill estimates.   node tests/backfill.mjs
import path from 'node:path';
import * as esbuild from 'esbuild';
import { ROOT } from './harness.mjs';

const out = await esbuild.build({ stdin: { contents: "export * from './core/index';", resolveDir: path.join(ROOT, 'src'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node' });
const C = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

let fails = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) fails++; };

let seed = 777; const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const date = i => new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10);
const SET = { calPeriod: 28, sex: 'male', calRate: 0, age: 34, ageSet: null, activity: 'mod' };

/**
 * A simulated person: 'pre' logged days, then a stretch of 'gap' days eating 'extra' kcal a day over their usual
 * (nothing logged), then 'post' logged days. Each big day adds water that leaves over the next three days.
 */
function person({ pre = 35, gap = 14, post = 14, extra = 500, weighEvery = 1 }) {
  const tdee = 1900 + rnd() * 1200, usual = tdee - 200 + rnd() * 300, days = [];
  let mass = 60 + rnd() * 40, water = 0, gapTrue = 0;
  for (let i = 0; i < pre + gap + post; i++) {
    const inGap = i >= pre && i < pre + gap;
    const kcal = Math.max(0, Math.round((inGap ? usual + extra : usual) + gauss() * 350));
    if (inGap) gapTrue += kcal;
    const e = { date: date(i) };
    if (!inGap && rnd() < 0.9) { e.kcal = kcal; e.prot = Math.round(kcal * 0.07 + gauss() * 10); }
    if (!inGap && rnd() < 1 / weighEvery) e.weight = Math.round((mass + water + gauss() * 0.35) * 10) / 10;
    water = water * 0.55 + (kcal > usual + 900 ? 0.0004 * (kcal - usual) : 0);
    mass += (kcal - tdee) / 7700;
    if (e.weight != null || e.kcal != null) days.push(e);
  }
  return { days, tdee, usual, gapFrom: date(pre), gapTo: date(pre + gap - 1), gapMean: gapTrue / gap, today: date(pre + gap + post - 1) };
}

// 1. A fortnight of travel, eating 500 kcal a day more than usual, weighed most mornings either side.
{
  const errFill = [], errUsual = [];
  for (let k = 0; k < 200; k++) {
    const p = person({ gap: 14, extra: 500, weighEvery: 1.3 });
    const r = C.fillEstimate(p.days, { from: p.gapFrom, to: p.gapTo }, p.today, SET);
    errFill.push(Math.abs(r.kcal - p.gapMean)); errUsual.push(Math.abs(p.usual - p.gapMean));
  }
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  console.log(`     two weeks away: typical miss ${Math.round(med(errFill))} kcal a day (your usual intake alone: ${Math.round(med(errUsual))})`);
  ok(med(errFill) < 200, 'two weeks away, settled: the estimate is typically within 200 kcal a day of what was really eaten');
  ok(med(errFill) < med(errUsual) * 0.6, 'two weeks away: much closer than just repeating your usual intake');
}

// 2. Eating less while away (a hiking trip): the estimate goes below usual.
{
  let below = 0;
  for (let k = 0; k < 100; k++) {
    const p = person({ gap: 10, extra: -700 });
    const r = C.fillEstimate(p.days, { from: p.gapFrom, to: p.gapTo }, p.today, SET);
    if (r.kcal < p.usual) below++;
  }
  ok(below >= 90, `ten days eating less: the estimate is below usual in ${below} of 100`);
}

// 3. One big event day, weighed the next morning: leans on the usual intake, but in the right direction,
//    and the first salty weigh-ins do not run away with it.
{
  let up = 0, sane = 0;
  for (let k = 0; k < 100; k++) {
    const p = person({ gap: 1, extra: 2500, post: 14 });
    const r = C.fillEstimate(p.days, { from: p.gapFrom, to: p.gapTo }, p.today, SET);
    if (r.kcal > p.usual) up++;
    if (r.kcal < p.gapMean + 1000 && r.kcal > p.usual - 300) sane++;
    if (k === 0) ok(r.weightShare < 0.6, `one day: the weigh-ins count for ${Math.round(r.weightShare * 100)}%, the usual intake for the rest`);
  }
  ok(up >= 75, `one big day: estimated above usual in ${up} of 100`);
  ok(sane >= 90, `one big day: the estimate stays sensible in ${sane} of 100`);
}

// 4. It sharpens as days after the stretch come in, and settles after two weeks.
{
  const p = person({ gap: 14, extra: 600, post: 20 });
  const at = n => C.fillEstimate(p.days.filter(e => e.date <= date(35 + 14 + n - 1)), { from: p.gapFrom, to: p.gapTo }, date(35 + 14 + n - 1), SET);
  const d1 = at(1), d14 = at(14), d20 = at(20);
  ok(!d1.settled && d1.after === 1, 'a day after the stretch: settling, 1 of 14 days');
  ok(d14.settled && d14.after === 14, 'two weeks after: settled');
  ok(d14.kcal === d20.kcal, 'after it has settled, more days do not change it');
  ok(d14.weightShare > d1.weightShare, `more days after the stretch make the weigh-ins count more (${Math.round(d1.weightShare * 100)}% → ${Math.round(d14.weightShare * 100)}%)`);
}

// 5. Real logs always win; protein follows your own protein share; weight is drawn between the ends.
{
  const p = person({ gap: 7, extra: 300 });
  const mid = date(35 + 3); p.days.push({ date: mid, kcal: 1234 }); p.days.sort((a, b) => a.date.localeCompare(b.date));   // nothing else was logged while away
  const r = C.fillEstimate(p.days, { from: p.gapFrom, to: p.gapTo }, p.today, SET);
  ok(r.perDay[mid] && r.perDay[mid].kcal == null && r.perDay[mid].prot != null, 'a day with food logged keeps its own number');
  ok(Object.keys(r.perDay).length === 7, 'every day of the stretch gets an estimate');
  ok(r.prot > r.kcal * 0.05 && r.prot < r.kcal * 0.09, `protein comes from your own share of protein (${r.prot} g of ${r.kcal} kcal)`);
  const ws = Object.values(r.perDay).map(x => x.weight);
  ok(ws.every(w => w != null) && Math.abs(ws[0] - r.startKg) < 0.3, 'weight is drawn from where it was to where it went');
  const filled = C.withEstimates(p.days, p.today, SET);
  const day = filled.find(e => e.date === p.gapFrom);
  ok(day && day.est && day.est.kcal && day.weight == null, 'filled days are marked as estimates; weight is left out unless asked for');
  const mine = filled.find(e => e.date === mid);
  ok(mine.kcal === 1234 && !mine.est.kcal && mine.est.prot, 'a logged number is never replaced, only the missing one is filled');
  const fast = p.days.concat([{ date: date(35 + 5), fast: true }]).sort((a, b) => a.date.localeCompare(b.date));
  const ff = C.withEstimates(fast, p.today, SET).find(e => e.date === date(35 + 5));
  ok(ff.kcal == null && !(ff.est && ff.est.kcal), 'a marked fasting day stays a fasting day');
}

// 6. Nothing to go on: no food logged anywhere near, no estimate; no weigh-ins, the usual intake.
{
  const days = [{ date: '2026-03-01', weight: 80 }, { date: '2026-03-20', weight: 80 }];
  const r = C.fillEstimate(days, { from: '2026-03-05', to: '2026-03-10' }, '2026-03-30', SET);
  ok(r.kcal == null && r.prot == null, 'no food logged near the stretch: no food estimate');
  const days2 = [{ date: '2026-03-01', kcal: 2100, prot: 130 }, { date: '2026-03-02', kcal: 2300, prot: 150 }, { date: '2026-03-12', kcal: 2200, prot: 140 }];
  const r2 = C.fillEstimate(days2, { from: '2026-03-05', to: '2026-03-10' }, '2026-03-30', SET);
  ok(r2.kcal === 2200 && r2.weightShare === 0, 'no weigh-ins: your usual intake around the stretch');
}

// 7. The maintenance estimate counts filled food, but filled days do not count towards trusting it.
{
  const p = person({ gap: 14, extra: 500 });
  const plain = C.calcCalibration(C.entriesInWindow(p.days, 28));
  const filled = C.calcCalibration(C.entriesInWindow(C.withEstimates(p.days, p.today, SET), 28));
  ok(filled.kcalDays === plain.kcalDays, 'filled days are not counted as days with food logged');
  ok(Math.abs(filled.tdee - p.tdee) < Math.abs(plain.tdee - p.tdee) + 50, `maintenance with the stretch filled: ${Math.round(filled.tdee)} (without: ${Math.round(plain.tdee)}, true ${Math.round(p.tdee)})`);
}

// 8. Missed days fill themselves: every gap in food logs, zeros that are not fasts, protein on food-only days,
//    weight between weigh-ins; today, long breaks and people who never log food are left alone.
{
  const D = (d, o) => Object.assign({ date: d }, o);
  const days = [D('2026-03-01', { kcal: 2000, prot: 140, weight: 80 }), D('2026-03-02', { kcal: 2100, prot: 150 }), D('2026-03-03', { kcal: 1900, prot: 130 }),
    D('2026-03-04', { kcal: 0 }), D('2026-03-05', { kcal: 0, fast: true }), D('2026-03-06', { kcal: 2400 }), D('2026-03-08', { kcal: 2000, prot: 0, weight: 80.6 })];
  const today = '2026-03-11', out = C.withEstimates(days, today, SET), at = d => out.find(e => e.date === d);
  ok(at('2026-03-04').est && at('2026-03-04').est.kcal && at('2026-03-04').kcal > 1500, 'a logged 0 that is not a fast day is estimated');
  ok(at('2026-03-05').kcal === 0 && !(at('2026-03-05').est || {}).kcal, 'a fast day keeps its 0');
  ok(at('2026-03-07') && at('2026-03-07').est.kcal, 'a day with no record at all gets one, marked as an estimate');
  ok(at('2026-03-06').kcal === 2400 && at('2026-03-06').est.prot && Math.abs(at('2026-03-06').prot - 2400 * 420 / 6000) <= 1, 'food logged without protein: protein from your own share');
  ok(at('2026-03-08').est.prot && at('2026-03-08').prot > 100, 'a logged 0 g of protein beside real food is estimated');
  ok(at('2026-03-09').est.kcal && at('2026-03-10').est.kcal, 'days since the last log, up to yesterday, are filled');
  ok(!at('2026-03-11'), 'today is left alone while it is still being logged');
  ok(!out.some(e => e.est && e.est.weight), 'estimated weights only when asked for (they are for showing)');
  const outW = C.withEstimates(days, today, SET, true);
  const w4 = outW.find(e => e.date === '2026-03-04');
  ok(w4.est.weight && w4.weight > 80 && w4.weight < 80.6, `weight drawn between weigh-ins (${w4.weight})`);
  ok(days[3].kcal === 0 && days[3].est == null, 'the logged days themselves are never changed');
  ok(C.withEstimates([D('2026-03-01', { weight: 80 }), D('2026-03-09', { weight: 79 })], today, SET).every(e => !e.est), 'nobody who never logs food gets food invented');
  const brk = [D('2026-01-01', { kcal: 2000 }), D('2026-03-10', { kcal: 2000 })];
  ok(C.withEstimates(brk, today, SET).length === 2, 'a break of more than 60 days is not filled');
  ok(JSON.stringify(C.foodGaps(days.filter(e => e.kcal !== 0 || e.fast), today)) === JSON.stringify([{ from: '2026-03-04', to: '2026-03-04' }, { from: '2026-03-07', to: '2026-03-07' }, { from: '2026-03-09', to: '2026-03-10' }]), 'the gaps in food logs are found');
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
