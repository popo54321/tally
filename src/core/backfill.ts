// Missed days: estimates for days with nothing logged (a busy event, a fortnight of travel), put in one box at
// a time from the day page's estimate buttons, or by themselves once the day has passed. A number saved from an estimate stays marked as one, so it shows
// as an estimate and is never read as a real log.
import { dnum } from './dates';
import { KCAL_PER_KG, kcalOf, protOf, type Sex } from './nutrition';
import { calRecommend, robustLine, MIN_SCATTER } from './trend';
import type { Day } from './types';

/** Days before the stretch used for the starting weight. The usual intake reads the chosen window (calPeriod) either side. */
export const FILL_BEFORE = 21;
/** Days after the stretch used for the weight it ended at. */
export const FILL_AFTER = 14;
/** Longest stretch that is filled; a longer one is a break from logging, not a gap. */
export const FILL_MAX_DAYS = 60;
/** Shortest gap that may read its end weight from weigh-ins inside it, when nothing has been weighed since. */
export const FILL_LONG = 7;
/** How far a stretch's average intake is assumed to stray from your usual intake before weight says otherwise (kcal a day). */
export const FILL_PRIOR_SD = 600;
/** The first weigh-ins after a big day still carry its water and salt: they are left out once later ones exist. */
export const FILL_WATER_DAYS = 2;

export const dateOf = (n: number): string => new Date(n * 86400000).toISOString().slice(0, 10);
const median = (xs: number[]): number => { const a = xs.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const mean = (xs: number[]): number => xs.reduce((s, x) => s + x, 0) / xs.length;

/** What a filled stretch comes to: the daily estimates, and how sure they are. */
export interface FillResult {
  from: string; to: string; days: number;
  /** Estimated intake on an unlogged day of the stretch (kcal), or null when there is nothing to go on. */
  kcal: number | null;
  /** Estimated protein on an unlogged day (g), or null. */
  prot: number | null;
  /** Your usual intake around the stretch, and what the weigh-ins say the stretch averaged, if they can. */
  usual: number | null; fromWeight: number | null;
  /** How much the weigh-ins count in the estimate (0 to 1). */
  weightShare: number;
  /** Weight at the start and the end of the stretch (kg), as the weigh-ins around it put it. */
  startKg: number | null; endKg: number | null;
  /** Days after the stretch that have passed (up to the window), and whether the whole window after it has. */
  after: number; settled: boolean;
  /** The estimate for each day of the stretch, for the fields that day has no real log of. */
  perDay: Record<string, { kcal?: number; prot?: number; weight?: number }>;
}

/**
 * The estimate for one stretch. The usual intake comes from the food logged in the chosen window (14, 28 or 91
 * days) before it and after it. The weigh-ins add what the stretch itself must have averaged: the change in weight
 * across it, beyond your usual drift, is energy (7,700 kcal a kg) on top of your maintenance. The two are
 * combined by how sure each is, so a long trip with steady weigh-ins is read mostly from the scales, and a
 * single big day (where a day of water and salt can hide everything) leans on your usual intake.
 */
export function fillEstimate(days: Day[], fill: { from: string; to: string }, today: string,
  o: { calPeriod: number; sex: Sex; calRate: number; age?: number | null; ageSet?: string | null; activity?: string }): FillResult {
  const a = dnum(fill.from), b = dnum(fill.to), now = dnum(today), n = b - a + 1, win = Math.max(FILL_AFTER, o.calPeriod);
  const res: FillResult = { from: fill.from, to: fill.to, days: n, kcal: null, prot: null, usual: null, fromWeight: null, weightShare: 0,
    startKg: null, endKg: null, after: Math.max(0, Math.min(win, now - b)), settled: now - b >= win, perDay: {} };
  const at = (e: Day) => dnum(e.date);
  const pre = days.filter(e => at(e) >= a - FILL_BEFORE && at(e) < a);
  const post = days.filter(e => at(e) > b && at(e) <= Math.min(b + FILL_AFTER, now));
  const inGap = days.filter(e => at(e) >= a && at(e) <= b);
  const around = days.filter(e => at(e) >= a - win && at(e) <= Math.min(b + win, now) && (at(e) < a || at(e) > b));

  // usual intake and protein share, from real logs only
  const kAround = around.map(kcalOf).filter((k): k is number => k != null);
  if (kAround.length) res.usual = mean(kAround);
  const both = around.filter(e => e.kcal != null && e.prot != null && (e.kcal as number) > 0);
  const kSum = both.reduce((s, e) => s + (e.kcal as number), 0), pSum = both.reduce((s, e) => s + (e.prot as number), 0);
  const pAround = around.map(protOf).filter((p): p is number => p != null);

  // weight at the start: the trend through the weigh-ins before, at the morning of the first day
  const wPre = pre.filter(e => e.weight != null).map(e => ({ t: at(e), w: e.weight as number }));
  const linePre = wPre.length >= 2 ? robustLine(wPre) : null;
  const slope = (linePre && wPre[wPre.length - 1].t - wPre[0].t >= 7) ? linePre.slope : 0;   // usual drift, kg a day
  if (wPre.length) res.startKg = median(wPre.map(p => p.w - slope * (p.t - a)));
  // weight at the end, at the morning after the last day: weigh-ins after, carried back along the usual drift;
  // the first ones after a big day hold water, so they drop out once enough later ones exist
  let wPost = post.filter(e => e.weight != null).map(e => ({ t: at(e), w: e.weight as number }));
  const later = wPost.filter(p => p.t > b + FILL_WATER_DAYS);
  if (later.length >= 3) wPost = later;
  // nothing weighed since a long stretch that runs up to now: its own last three days say where it ended
  if (!wPost.length && n >= FILL_LONG) wPost = inGap.filter(e => e.weight != null && at(e) > b - 3).map(e => ({ t: at(e), w: e.weight as number }));
  if (wPost.length) res.endKg = median(wPost.map(p => p.w - slope * (p.t - (b + 1))));

  // maintenance as it stood before the stretch (the app's own estimate), or the usual intake when there is none
  const before = days.filter(e => at(e) < a);
  const rec = before.length ? calRecommend(before, o) : null;
  const maint = rec && rec.tdee != null ? { kcal: rec.tdee, sd: rec.sd as number } : null;

  let x: number | null = res.usual;
  if (res.startKg != null && res.endKg != null && (maint || res.usual != null)) {
    const base = maint ? maint.kcal : (res.usual as number), baseSd = maint ? maint.sd : 300;
    const eb = base + (res.endKg - res.startKg) * KCAL_PER_KG / n;
    const scatter = (linePre && wPre.length >= 4) ? Math.max(MIN_SCATTER, linePre.sd) : 2 * MIN_SCATTER;
    const levelSd = Math.sqrt((scatter * scatter) / wPre.length + (1.57 * scatter * scatter) / wPost.length);
    const ebSd = Math.sqrt(baseSd * baseSd + (levelSd * KCAL_PER_KG / n) ** 2);
    res.fromWeight = eb;
    if (res.usual == null) { x = eb; res.weightShare = 1; }
    else {
      const wE = 1 / (ebSd * ebSd), wU = 1 / (FILL_PRIOR_SD * FILL_PRIOR_SD);
      res.weightShare = wE / (wE + wU);
      x = (eb * wE + res.usual * wU) / (wE + wU);
    }
  }
  if (x != null) {
    // the stretch's total, less what was logged on its days, spread over the days not logged
    const logged = inGap.map(kcalOf).filter((k): k is number => k != null);
    const unlogged = n - logged.length;
    if (unlogged > 0) res.kcal = Math.round(Math.min(8000, Math.max(0, (x * n - logged.reduce((s, k) => s + k, 0)) / unlogged)) / 10) * 10;
  }
  if (res.kcal != null && both.length >= 3 && kSum > 0) res.prot = Math.round(res.kcal * pSum / kSum);
  else if (pAround.length) res.prot = Math.round(mean(pAround));

  for (let t = a; t <= b && t <= now; t++) {
    const d = dateOf(t), e = inGap.find(x => x.date === d), est: { kcal?: number; prot?: number; weight?: number } = {};
    if (res.kcal != null && (!e || kcalOf(e) == null)) est.kcal = res.kcal;
    if (res.prot != null && (!e || protOf(e) == null)) est.prot = res.prot;
    if (res.startKg != null && (!e || e.weight == null)) {
      const w = res.endKg != null ? res.startKg + (res.endKg - res.startKg) * (t - a) / n : res.startKg + slope * (t - a);
      est.weight = Math.round(w * 10) / 10;
    }
    if (Object.keys(est).length) res.perDay[d] = est;
  }
  return res;
}

/**
 * A day as the real logs have it: a zero that is not a fast day reads as nothing logged (nobody eats 0 kcal or
 * weighs 0 kg by accident), and a number saved from an estimate does not count as logged, so estimates never
 * feed the next estimate.
 */
export function realOnly(e: Day): Day {
  const m = e.est || {};
  const zk = (e.kcal === 0 && !e.fast) || !!m.kcal, zp = (e.prot === 0 && !e.fast) || !!m.prot, zw = e.weight === 0 || !!m.weight;
  if (!zk && !zp && !zw) return e;
  const c: Day = Object.assign({}, e);
  if (zk) delete c.kcal;
  if (zp) delete c.prot;
  if (zw) delete c.weight;
  delete c.est;
  return c;
}

/** The estimate for one day: each value, or null when there is nothing near enough to go on. */
export interface DayEstimate { kcal: number | null; prot: number | null; weight: number | null }

/**
 * Estimates for one day that was not logged, for the day page's estimate buttons.
 * - Energy: the whole run of days around it with no food logged (up to FILL_MAX_DAYS) is read together, from your
 *   usual intake and the weigh-ins either side, as fillEstimate says; a single forgotten day leans on your usual
 *   intake, a fortnight away leans on the scales.
 * - Protein: your usual daily protein on the days logged around it (not scaled with the energy, since a big
 *   eating day is mostly extra carbs and fat).
 * - Weight: a straight line between the weigh-ins either side, or the nearest weigh-in when there is only one side.
 * The day's own numbers are left out, so it can be estimated again after a change.
 */
export function estimateDay(days: Day[], date: string, today: string,
  o: Parameters<typeof fillEstimate>[3], wantFood = true): DayEstimate {
  const res: DayEstimate = { kcal: null, prot: null, weight: null };
  const t0 = dnum(date), now = Math.max(dnum(today), t0 + 1), win = Math.max(FILL_AFTER, o.calPeriod);
  const base = (days || []).filter(e => e.date !== date).map(realOnly);
  const food = new Set(wantFood ? base.filter(e => kcalOf(e) != null).map(e => dnum(e.date)) : []);
  if (food.size) {
    const first = Math.min(...food);
    // the run of days with no food logged that this day sits in, up to yesterday
    let a = t0, b = t0;
    while (a - 1 > first && !food.has(a - 1) && b - a + 1 < FILL_MAX_DAYS) a--;
    while (b + 1 < now && !food.has(b + 1) && b - a + 1 < FILL_MAX_DAYS) b++;
    const r = fillEstimate(base, { from: dateOf(a), to: dateOf(b) }, today, o);
    if (r.usual != null) res.kcal = r.kcal;
    // protein: your usual daily amount on the days logged around the run (a big eating day is mostly extra
    // carbs and fat, so protein is not scaled up with the energy)
    const pNear = base.filter(e => { const t = dnum(e.date); return t >= a - win && t <= Math.min(b + win, now - 1) && e.prot != null && (e.prot as number) > 0; });
    if (pNear.length) res.prot = Math.round(mean(pNear.map(e => e.prot as number)));
  }
  const w = base.filter(e => e.weight != null && Math.abs(dnum(e.date) - t0) <= FILL_MAX_DAYS).map(e => ({ t: dnum(e.date), w: e.weight as number }));
  const pre = w.filter(p => p.t < t0).pop(), post = w.find(p => p.t > t0);
  const wt = pre && post ? pre.w + (post.w - pre.w) * (t0 - pre.t) / (post.t - pre.t) : pre ? pre.w : post ? post.w : null;
  if (wt != null) res.weight = Math.round(wt * 10) / 10;
  return res;
}

/** The days close enough to a date to matter for its weight: a quick cut by position, since a day has one entry at most. */
function nearby(days: Day[]): (date: string) => Day[] {
  return date => {
    let lo = 0, hi = days.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (days[m].date < date) lo = m + 1; else hi = m; }
    return days.slice(Math.max(0, lo - FILL_MAX_DAYS - 1), lo + FILL_MAX_DAYS + 2);
  };
}

/** New estimates for one day. */
export interface EstPatch { date: string; kcal?: number; prot?: number; weight?: number }

/**
 * Every past day with nothing logged gets its estimates by itself: calories, protein and weight, each only where
 * that day has no number at all. It starts at the first day food was logged and leaves breaks of over
 * FILL_MAX_DAYS, fasting days and today alone. A typed 0 is a number: oddDay asks about it.
 */
export function missedFills(days: Day[], today: string, o: Parameters<typeof fillEstimate>[3]): EstPatch[] {
  const out: EstPatch[] = [], base = days.map(realOnly), now = dnum(today);
  const food = base.filter(e => kcalOf(e) != null).map(e => dnum(e.date));
  if (!food.length) return out;
  const has = new Set(food), by = new Map(days.map(e => [e.date, e])), anyProt = base.some(e => e.prot != null);
  const near = nearby(base);
  for (let t = food[0]; t < now; t++) {
    if (!has.has(t)) {
      let b = t; while (b + 1 < now && !has.has(b + 1)) b++;
      if (b - t + 1 > FILL_MAX_DAYS) { t = b; continue; }
      for (; t < b; t++) one(t);
    }
    one(t);
  }
  return out;
  function one(t: number): void {
    const d = dateOf(t), e = by.get(d), k = !e || (e.kcal == null && !e.fast), p = anyProt && (!e || (e.prot == null && !e.fast)), w = !e || e.weight == null;
    if (!k && !p && !w) return;
    const r = estimateDay(k || p ? base : near(d), d, today, o, k || p), x: EstPatch = { date: d };
    if (k && r.kcal != null) x.kcal = r.kcal;
    if (p && r.prot != null) x.prot = r.prot;
    if (w && r.weight != null) x.weight = r.weight;
    if (Object.keys(x).length > 1) out.push(x);
  }
}

/**
 * Every saved estimate, however old, that comes out differently now: the same answer as tapping ≈ on that day
 * again. Only numbers marked as estimates are listed, and one that can no longer be worked out is left alone.
 */
export function refreshFills(days: Day[], today: string, o: Parameters<typeof fillEstimate>[3]): EstPatch[] {
  const out: EstPatch[] = [], base = days.map(realOnly), near = nearby(base);
  days.forEach(e => {
    const m = e.est || {};
    if (!m.kcal && !m.prot && !m.weight) return;
    const food = !!(m.kcal || m.prot), r = estimateDay(food ? base : near(e.date), e.date, today, o, food), p: EstPatch = { date: e.date };
    (['kcal', 'prot', 'weight'] as const).forEach(f => { if (m[f] && r[f] != null && r[f] !== e[f]) p[f] = r[f] as number; });
    if (Object.keys(p).length > 1) out.push(p);
  });
  return out;
}

/** What looks wrong about a day's typed numbers, with what is usual for you around it. */
export interface Odd { field: 'kcal' | 'prot' | 'weight'; value: number; usual: number | null }

/**
 * Typed numbers that look like a slip or a half-logged day: calories under 500 or a third of your usual, or over
 * three times it; protein under a quarter or over four times; a weight more than 6% off your weigh-ins of the
 * month around it (more after a gap). Estimates, fasting days and days you have said are right are never odd.
 */
export function oddDay(days: Day[], date: string, o: { calPeriod: number }): Odd[] {
  const e = days.find(x => x.date === date), out: Odd[] = [];
  if (!e || e.ok) return out;
  const m = e.est || {}, t0 = dnum(date);
  const near = (n: number, get: (x: Day) => number | null | undefined): number | null => {
    const v = days.filter(x => x.date !== date && Math.abs(dnum(x.date) - t0) <= n).map(realOnly).map(get).filter((x): x is number => x != null && x > 0);
    return v.length >= 3 ? median(v) : null;
  };
  if (!e.fast && e.kcal != null && !m.kcal) {
    const u = near(o.calPeriod, x => x.kcal);
    if (e.kcal < Math.max(500, (u || 0) / 3) || e.kcal > (u != null ? u * 3 : 10000)) out.push({ field: 'kcal', value: e.kcal, usual: u });
  }
  if (!e.fast && e.prot != null && !m.prot) {
    const u = near(o.calPeriod, x => x.prot);
    if (u != null && (e.prot < u / 4 || e.prot > u * 4)) out.push({ field: 'prot', value: e.prot, usual: u });
  }
  if (e.weight != null && !m.weight) {
    const u = near(30, x => x.weight);
    // after weeks without the scales a bigger change is ordinary: allow more the longer since the nearest weigh-in
    const since = Math.min(...days.filter(x => x.date !== date && realOnly(x).weight != null).map(x => Math.abs(dnum(x.date) - t0)));
    if (u != null && Math.abs(e.weight - u) > u * (0.06 + 0.002 * (since - 1))) out.push({ field: 'weight', value: e.weight, usual: u });
  }
  return out;
}
