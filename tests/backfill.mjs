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

// 4. It sharpens as days after the stretch come in, and settles once the whole window after it has passed (28 days here).
{
  const p = person({ gap: 14, extra: 600, post: 40 });
  const at = n => C.fillEstimate(p.days.filter(e => e.date <= date(35 + 14 + n - 1)), { from: p.gapFrom, to: p.gapTo }, date(35 + 14 + n - 1), SET);
  const d1 = at(1), d14 = at(14), d28 = at(28), d40 = at(40);
  ok(!d1.settled && d1.after === 1, 'a day after the stretch: settling, 1 of 28 days');
  ok(!d14.settled && d28.settled && d28.after === 28, 'the whole window after: settled');
  ok(d28.kcal === d40.kcal, 'after it has settled, more days do not change it');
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

// 7. One day at a time, from the day page's estimate buttons.
{
  const D = (d, o) => Object.assign({ date: d }, o);
  const days = [D('2026-03-01', { kcal: 2000, prot: 140, weight: 80 }), D('2026-03-02', { kcal: 2100, prot: 150 }), D('2026-03-03', { kcal: 1900, prot: 130 }),
    D('2026-03-04', { kcal: 0 }), D('2026-03-05', { kcal: 0, fast: true }), D('2026-03-06', { kcal: 2400 }), D('2026-03-08', { kcal: 2000, prot: 0, weight: 80.6 })];
  const today = '2026-03-11', est = d => C.estimateDay(days, d, today, SET);
  const e4 = est('2026-03-04');
  ok(e4.kcal > 1500 && e4.kcal < 2600, `a forgotten day gets your usual intake (${e4.kcal} kcal)`);
  ok(e4.prot === 140, `protein is your usual daily amount (${e4.prot} g)`);
  ok(e4.weight > 80 && e4.weight < 80.6, `weight drawn between the weigh-ins either side (${e4.weight} kg)`);
  ok(C.estimateDay(days.concat([D('2026-03-09', { kcal: 6000 })]), '2026-03-06', today, SET).prot === 140, 'protein does not jump with a big eating day nearby');
  ok(est('2026-03-07').kcal != null, 'a day with no record at all can be estimated');
  ok(est('2026-03-10').weight === 80.6, 'after the last weigh-in, the last weigh-in');
  ok(est('2026-02-27').weight === 80 && est('2026-02-27').kcal > 1500, 'before the first log: the days after it, and the first weigh-in');
  ok(C.estimateDay([D('2026-03-01', { weight: 80 }), D('2026-03-09', { weight: 79 })], '2026-03-05', today, SET).kcal == null, 'nobody who never logs food gets food invented');
  const withEst = days.concat([D('2026-03-09', { kcal: 5000, prot: 400, est: { kcal: true, prot: true } })]).sort((x, y) => x.date.localeCompare(y.date));
  ok(C.estimateDay(withEst, '2026-03-10', today, SET).kcal < 3000, 'numbers saved from an estimate never feed the next one');
  const zero = C.realOnly(D('2026-03-04', { kcal: 0, weight: 0 }));
  ok(zero.kcal == null && zero.weight == null && C.realOnly(D('2026-03-05', { kcal: 0, fast: true })).kcal === 0, 'a 0 that is not a fast day reads as not logged; a fast day keeps its 0');
  // the fortnight-away case, one day at a time, against what was really eaten
  let miss = 0, n = 0;
  for (let k = 0; k < 40; k++) {
    const p = person({ gap: 14, extra: 500 });
    const mid = date(35 + 7), r = C.estimateDay(p.days, mid, p.today, SET);
    if (r.kcal != null) { miss += Math.abs(r.kcal - p.gapMean); n++; }
  }
  ok(n === 40 && miss / n < 400, `a day in the middle of a fortnight away reads the whole fortnight (typical miss ${Math.round(miss / n)} kcal)`);
}

// 8. The maintenance estimate does not count days filled from an estimate as days with food logged.
{
  const p = person({ gap: 14, extra: 500 });
  const filled = p.days.slice();
  for (let i = 35; i < 49; i++) { const d = date(i), r = C.estimateDay(p.days, d, p.today, SET); filled.push({ date: d, kcal: r.kcal, prot: r.prot, est: { kcal: true, prot: true } }); }
  filled.sort((a, b) => a.date.localeCompare(b.date));
  const plain = C.calcCalibration(C.entriesInWindow(p.days, 28)), withF = C.calcCalibration(C.entriesInWindow(filled, 28));
  ok(withF.kcalDays === plain.kcalDays, 'filled days are not counted as days with food logged');
}

// 9. Missed days fill themselves, and every saved estimate follows the logs around it.
{
  const D = (d, o) => Object.assign({ date: d }, o), T = n => date(35 + 14 + n - 1);
  const put = (days, ps) => { const m = new Map(days.map(e => [e.date, { ...e }])); ps.forEach(({ date: d, ...v }) => { const e = m.get(d) || { date: d }; m.set(d, { ...e, ...v, est: { ...(e.est || {}), ...Object.fromEntries(Object.keys(v).map(f => [f, true])) } }); }); return [...m.values()].sort((a, b) => a.date.localeCompare(b.date)); };
  const p = person({ gap: 14, extra: 600, post: 24 });
  p.days.forEach(e => { if (e.kcal == null) { e.kcal = 2300; e.prot = 130; } if (e.weight == null) e.weight = 80; });   // no other gaps
  const upTo = n => p.days.filter(e => e.date <= T(n)), later = (f, n) => f.concat(p.days.filter(e => e.date > T(1) && e.date <= T(n)));
  const ps = C.missedFills(upTo(1), T(1), SET), one = C.estimateDay(upTo(1), date(45), T(1), SET);
  ok(ps.length === 14 && ps[0].date === p.gapFrom && ps.every(x => x.kcal === one.kcal && x.prot != null && x.weight != null), 'every missed day gets calories, protein and weight, the same as its own ≈ button');
  const filled = put(upTo(1), ps);
  ok(C.missedFills(filled, T(1), SET).length === 0 && C.refreshFills(filled, T(1), SET).length === 0, 'a second look changes nothing');
  const r14 = C.refreshFills(later(filled, 14), T(14), SET), fresh = C.estimateDay(later(filled, 14), date(40), T(14), SET);
  ok(r14.length === 14 && r14.every(x => x.kcal === undefined || x.kcal === fresh.kcal), 'the estimates follow later logs');
  ok(C.refreshFills(later(filled, 24), T(24), SET).length === 14, 'still after 14 days');
  const stale = later(filled, 24).map(e => e.est ? { ...e, kcal: 1000 } : e), nowDay = '2027-06-01';
  ok(C.refreshFills(stale, nowDay, SET).length === 14, 'a gap more than a year old is brought up to date too');
  const synced = put(stale, C.refreshFills(stale, nowDay, SET));
  ok(synced.filter(e => e.est).every(e => e.kcal === C.estimateDay(synced, e.date, nowDay, SET).kcal), 'the same as deleting it and tapping ≈ again');
  ok(C.refreshFills(synced, nowDay, { ...SET, calPeriod: 14 }).length === 14, 'another window moves every one of them');
  const own = later(filled, 14).map(e => e.date === date(35) ? { ...e, prot: 111, est: { kcal: true, weight: true } } : e), ro = C.refreshFills(own, T(14), SET).find(x => x.date === date(35));
  ok(ro && ro.prot == null, 'a number typed over an estimate is never touched');

  // what fills itself and what does not
  const base = Array.from({ length: 20 }, (_, i) => D(date(i), { kcal: 2200, prot: 130, weight: 80 })), cut = (i, o) => base.map((e, k) => k === i ? D(e.date, o) : e), f = (d, t = date(20)) => C.missedFills(d, t, SET);
  ok(f(base).length === 0 && f(base, date(21)).map(x => x.date).join() === date(20), 'today is left alone; once it has passed with nothing logged, it is filled');
  ok(JSON.stringify(f(cut(10, { kcal: 2000 }))) === JSON.stringify([{ date: date(10), prot: 130, weight: 80 }]), 'a day with only calories logged gets the other two');
  ok(JSON.stringify(f(cut(10, { fast: true, weight: 79 }))) === '[]' && !('kcal' in f(cut(10, { fast: true }))[0]), 'a fasting day gets no food');
  ok(f(cut(10, { kcal: 0, prot: 130, weight: 80 })).length === 0, 'a typed 0 is not written over');
  ok(f([D(date(0), { weight: 80 }), D(date(5), { weight: 80 })]).length === 0, 'nobody who never logs food gets anything filled');
  ok(f(base.concat([D(date(90), { kcal: 2200, prot: 130, weight: 80 })]), date(91)).length === 0, 'a break of more than 60 days is not filled');
  ok(f(base.map(({ prot, ...e }) => e)).length === 0, 'someone who never logs protein gets none');

  // filled days must not pass for real ones: weigh-ins, the window, the maintenance estimate
  const q = person({ gap: 10, extra: 0, post: 12, weighEvery: 4 }), qf = put(q.days, C.missedFills(q.days, q.today, SET));
  const a = C.calcCalibration(C.entriesInWindow(q.days, 28)), b = C.calcCalibration(C.entriesInWindow(qf, 28));
  ok(qf.length > q.days.length && a.weighIns === b.weighIns && a.kcalDays === b.kcalDays && a.slope === b.slope, 'filled days add no weigh-ins and no logged days to the maintenance estimate');
  const gone = put(base, f(base, date(60)));
  ok(gone.length === 60 && C.calRecommend(gone, SET).tdee === C.calRecommend(base, SET).tdee, 'forty days without logging: the maintenance estimate stays where it was');

  // numbers that look wrong
  const odd = (o) => C.oddDay(cut(10, o), date(10), SET).map(x => x.field).join();
  ok(['10', '20', '200', '0'].every(k => odd({ kcal: +k }) === 'kcal'), '0, 10, 20 and 200 kcal without fasting look wrong');
  ok(odd({ kcal: 10, fast: true }) === '' && odd({ kcal: 10, est: { kcal: true } }) === '' && odd({ kcal: 10, ok: true }) === '', 'not on a fasting day, an estimate, or a day you said is right');
  ok(odd({ kcal: 1300, prot: 90, weight: 81.5 }) === '' && odd({ kcal: 4500, prot: 200, weight: 78 }) === '', 'an ordinary light or heavy day does not');
  ok(odd({ kcal: 22000 }) === 'kcal' && odd({ prot: 13 }) === 'prot' && odd({ weight: 8 }) === 'weight' && odd({ weight: 60 }) === 'weight', 'a slipped digit in calories, protein or weight does');

  // five years, weighed weekly, one day in seven missed
  const big = []; for (let i = 0; i < 1825; i++) if (i % 7) big.push(D(date(i), { kcal: 2200, prot: 130, ...(i % 7 === 1 ? { weight: 80 } : {}) }));
  const t0 = performance.now(), bf = put(big, C.missedFills(big, date(1825), SET)), n = C.refreshFills(bf, date(1825), SET).length, ms = performance.now() - t0;
  ok(bf.length === 1824 && n === 0 && ms < 4000, `five years of days: ${Math.round(ms)} ms`);
}

// 10. A trip of two weeks to six with nothing at all: no scales, no food. Home again, 1.2 kg of travel water on.
{
  const D = i => new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10), PRE = 60;
  const put = (days, ps) => { const m = new Map(days.map(e => [e.date, e])); ps.forEach(({ date: d, ...v }) => m.set(d, { ...(m.get(d) || { date: d }), ...v, est: { ...((m.get(d) || {}).est || {}), ...Object.fromEntries(Object.keys(v).map(f => [f, true])) } })); return [...m.values()].sort((a, b) => a.date.localeCompare(b.date)); };
  const med = a => Math.round(a.slice().sort((x, y) => x - y)[a.length >> 1]);
  for (const gap of [14, 21, 30, 45]) for (const calPeriod of [14, 28, 91]) {
    const S = { calPeriod, sex: 'male', calRate: 0 }, K = 15, est = [], usual = [], home = [0, 1, 3, 7, 14, 21], maint = home.map(() => []); let empty = 0, asked = 0;
    for (let k = 0; k < K; k++) {
      const tdee = 2000 + rnd() * 1000, us = tdee - 200 + rnd() * 200, days = []; let mass = 80, sum = 0;
      for (let i = 0; i < PRE + gap + 22; i++) {
        const away = i >= PRE && i < PRE + gap, kcal = Math.round(us + (away ? 600 : 0) + gauss() * 300);
        if (away) sum += kcal; else days.push({ date: D(i), kcal, prot: 130, weight: Math.round((mass + (i >= PRE + gap ? 1.2 * Math.exp(-(i - PRE - gap) / 3) : 0) + gauss() * 0.35) * 10) / 10 });
        mass += (kcal - tdee) / 7700;
      }
      home.forEach((n, j) => {
        const today = D(PRE + gap + n), real = days.filter(e => e.date < today), fill = C.missedFills(real, today, S), full = put(real, fill);
        if (fill.length !== gap || fill.some(f => f.kcal == null || f.prot == null || f.weight == null)) empty++;
        if (n === 7) { est.push(Math.abs(fill[gap >> 1].kcal - sum / gap)); usual.push(Math.abs(us - sum / gap)); }
        if (n) asked += C.oddDay(full, D(PRE + gap), S).filter(x => x.field === 'weight').length;
        const r = C.calRecommend(full, S); maint[j].push(r.tdee == null ? 9999 : Math.abs(r.tdee - tdee));
      });
    }
    const m = maint.map(med);
    ok(empty === 0 && asked === 0 && med(est) < med(usual) * 0.5 && Math.max(...m) < { 14: 320, 28: 180, 91: 60 }[calPeriod],   // a 14-day window wobbles by up to about 200 at home too
      `${gap} days away, window ${calPeriod}: every day filled, typical miss after a week home ${med(est)} kcal (usual intake alone ${med(usual)}); maintenance off by ${m.join('/')} on day ${home.join('/')} home`);
  }
  const wk = Array.from({ length: 10 }, (_, i) => ({ date: D(i), weight: 80 })).concat([{ date: D(40), weight: 82.5 }, { date: D(41), weight: 82 }]);
  ok(C.deltaOf(wk.slice(0, 11), e => e.weight, 7) === null && C.deltaOf(wk, e => e.weight, 7).delta === -0.5 && C.weekTrendChange(wk, D(39)) === null, 'just back: no "7-day" or weekly change measured against before the trip');
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
