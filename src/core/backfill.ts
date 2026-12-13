// Missed days: estimates for days in a stretch the user marked as not logged (a busy event, a fortnight of
// travel). Nothing here is stored: the estimates are worked out again from the real logs every time, so they
// sharpen as weigh-ins and food logs come in after the stretch, and settle once two weeks have passed.
import { dnum } from './dates';
import { KCAL_PER_KG, kcalOf, protOf, type Sex } from './nutrition';
import { calRecommend, robustLine, MIN_SCATTER } from './trend';
import type { Day } from './types';

/** A stretch of days the user asked to fill, both ends included, and the day they asked. */
export interface Fill { from: string; to: string; made: string }

/** Days before the stretch used for the starting weight and the usual intake. */
export const FILL_BEFORE = 21;
/** Days after the stretch used for the weight it ended at. Once they have passed, the estimate is settled. */
export const FILL_AFTER = 14;
/** Longest stretch that can be filled. */
export const FILL_MAX_DAYS = 60;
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
  /** Days after the stretch that have passed (up to FILL_AFTER), and whether the estimate is settled. */
  after: number; settled: boolean;
  /** The estimate for each day of the stretch, for the fields that day has no real log of. */
  perDay: Record<string, { kcal?: number; prot?: number; weight?: number }>;
}

/** Cleans a saved list of stretches: valid dates, in order, at most FILL_MAX_DAYS long, none overlapping (the later one wins). */
export function normFills(x: unknown): Fill[] {
  const ok = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && dateOf(dnum(s)) === s;
  const out: Fill[] = [];
  (Array.isArray(x) ? x : []).forEach((f: any) => {   // eslint-disable-line @typescript-eslint/no-explicit-any
    if (!f || !ok(f.from) || !ok(f.to) || f.from > f.to || dnum(f.to) - dnum(f.from) + 1 > FILL_MAX_DAYS) return;
    const made = ok(f.made) ? f.made : f.to;
    for (let i = out.length - 1; i >= 0; i--) if (!(out[i].to < f.from || out[i].from > f.to)) out.splice(i, 1);
    out.push({ from: f.from, to: f.to, made });
  });
  return out.sort((a, b) => a.from.localeCompare(b.from)).slice(-100);
}

/**
 * The estimate for one stretch. The usual intake comes from the food logged in the three weeks before it and
 * the two weeks after. The weigh-ins add what the stretch itself must have averaged: the change in weight
 * across it, beyond your usual drift, is energy (7,700 kcal a kg) on top of your maintenance. The two are
 * combined by how sure each is, so a long trip with steady weigh-ins is read mostly from the scales, and a
 * single big day (where a day of water and salt can hide everything) leans on your usual intake.
 */
export function fillEstimate(days: Day[], fill: { from: string; to: string }, today: string,
  o: { calPeriod: number; sex: Sex; calRate: number; age?: number | null; ageSet?: string | null; activity?: string }): FillResult {
  const a = dnum(fill.from), b = dnum(fill.to), now = dnum(today), n = b - a + 1;
  const res: FillResult = { from: fill.from, to: fill.to, days: n, kcal: null, prot: null, usual: null, fromWeight: null, weightShare: 0,
    startKg: null, endKg: null, after: Math.max(0, Math.min(FILL_AFTER, now - b)), settled: now - b >= FILL_AFTER, perDay: {} };
  const at = (e: Day) => dnum(e.date);
  const pre = days.filter(e => at(e) >= a - FILL_BEFORE && at(e) < a);
  const post = days.filter(e => at(e) > b && at(e) <= Math.min(b + FILL_AFTER, now));
  const inGap = days.filter(e => at(e) >= a && at(e) <= b);
  const around = pre.concat(post);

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

/** Estimated values on a logged day are marked here, so screens can show them as estimates. */
export interface EstDay extends Day { est?: { kcal?: boolean; prot?: boolean; weight?: boolean } }

/**
 * The days with every filled stretch's estimates put in where nothing was logged (new day records are made for
 * days with no record at all). Real logs always win. 'weight' says whether estimated weights go in too: they
 * are for showing only, never for the weight trend or the maintenance estimate.
 */
export function withFills(days: Day[], fills: Fill[], today: string,
  o: Parameters<typeof fillEstimate>[3], weight = false): EstDay[] {
  if (!fills || !fills.length) return days;
  const byDate = new Map<string, EstDay>(days.map(e => [e.date, e]));
  const added = new Map<string, EstDay>();
  for (const f of fills) {
    const r = fillEstimate(days, f, today, o);
    for (const [d, est] of Object.entries(r.perDay)) {
      const cur = added.get(d) || Object.assign({}, byDate.get(d) || { date: d }) as EstDay;
      const mark = Object.assign({}, cur.est || {});
      if (est.kcal != null && cur.kcal == null && !cur.fast) { cur.kcal = est.kcal; mark.kcal = true; }
      if (est.prot != null && cur.prot == null && !cur.fast) { cur.prot = est.prot; mark.prot = true; }
      if (weight && est.weight != null && cur.weight == null) { cur.weight = est.weight; mark.weight = true; }
      if (Object.keys(mark).length) { cur.est = mark; added.set(d, cur); }
    }
  }
  if (!added.size) return days;
  const out = days.map(e => added.get(e.date) || e);
  added.forEach((e, d) => { if (!byDate.has(d)) out.push(e); });
  return out.sort((x, y) => x.date.localeCompare(y.date));
}

/**
 * The latest run of days with no food logged, before today and after a day that has it, within the last 'look'
 * days: the stretch the fill offers first. Null when there is none.
 */
export function lastGap(days: Day[], today: string, look = 60): { from: string; to: string } | null {
  const now = dnum(today), logged = new Set(days.filter(e => kcalOf(e) != null).map(e => dnum(e.date)));
  let t = now - 1;
  while (t > now - look && logged.has(t)) t--;
  if (t <= now - look) return null;
  const to = t;
  while (t > now - look && !logged.has(t)) t--;
  if (!logged.has(t)) return null;
  return { from: dateOf(Math.max(t + 1, to - FILL_MAX_DAYS + 1)), to: dateOf(to) };
}
