// Missed days: estimates for days with nothing logged (a busy event, a fortnight of travel), filled in by
// themselves. Nothing here is stored: the estimates are worked out again from the real logs every time, so they
// sharpen as weigh-ins and food logs come in after the stretch, and settle once two weeks have passed.
import { dnum } from './dates';
import { KCAL_PER_KG, kcalOf, protOf, type Sex } from './nutrition';
import { calRecommend, robustLine, MIN_SCATTER } from './trend';
import type { Day } from './types';

/** Days before the stretch used for the starting weight and the usual intake. */
export const FILL_BEFORE = 21;
/** Days after the stretch used for the weight it ended at. Once they have passed, the estimate is settled. */
export const FILL_AFTER = 14;
/** Longest stretch that is filled; a longer one is a break from logging, not a gap. */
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

/** How far back missed days are filled. */
export const AUTO_LOOK = 365;
/** Days with food and protein both logged needed before protein is worked out from your own share. */
export const PROT_SHARE_MIN = 3;

/** A zero that is not a fast day reads as nothing logged: nobody eats 0 kcal or weighs 0 kg by accident. */
export function realOnly(e: Day): Day {
  const zk = e.kcal === 0 && !e.fast, zp = e.prot === 0 && !e.fast, zw = e.weight === 0;
  if (!zk && !zp && !zw) return e;
  const c: Day = Object.assign({}, e);
  if (zk) delete c.kcal;
  if (zp) delete c.prot;
  if (zw) delete c.weight;
  return c;
}

/** Runs of days with no food logged, between the first day that has some and yesterday, within AUTO_LOOK days. */
export function foodGaps(days: Day[], today: string): { from: string; to: string }[] {
  const now = dnum(today), logged = new Set(days.filter(e => kcalOf(e) != null).map(e => dnum(e.date)));
  if (!logged.size) return [];
  const first = Math.max(Math.min(...logged), now - AUTO_LOOK);
  const out: { from: string; to: string }[] = [];
  let t = first;
  while (t < now) {
    if (logged.has(t)) { t++; continue; }
    const a = t;
    while (t < now && !logged.has(t)) t++;
    if (t - a <= FILL_MAX_DAYS) out.push({ from: dateOf(a), to: dateOf(t - 1) });   // longer than that is a break, not a gap
  }
  return out;
}

/**
 * The days with estimates put in wherever nothing was logged, worked out again from the real logs every time:
 * - food: every run of days without food logged (up to FILL_MAX_DAYS long), from the weigh-ins around it and
 *   your usual intake, as fillEstimate says;
 * - protein: a day with food logged but no protein gets your own protein share of its calories;
 * - weight (only when 'weight' is set, for showing): drawn in a straight line between the weigh-ins either side.
 * A logged 0 that is not a fast day counts as not logged. Real logs always win. Today is left alone, since it is
 * still being logged. New day records are made for days with no record at all.
 */
export function withEstimates(days: Day[], today: string,
  o: Parameters<typeof fillEstimate>[3], weight = false): EstDay[] {
  if (!days || !days.length) return days;
  const real = days.map(realOnly), now = dnum(today);
  const byDate = new Map<string, Day>(days.map(e => [e.date, e]));
  const rByDate = new Map<string, Day>(real.map(e => [e.date, e]));
  const add = new Map<string, { kcal?: number; prot?: number; weight?: number }>();
  const put = (d: string, f: 'kcal' | 'prot' | 'weight', v: number) => { const x = add.get(d) || {}; if (x[f] == null) x[f] = v; add.set(d, x); };

  // weight between weigh-ins, for showing (first, so real weigh-ins on both sides beat the stretch's model)
  if (weight) {
    const w = real.filter(e => e.weight != null && dnum(e.date) >= now - AUTO_LOOK).map(e => ({ t: dnum(e.date), w: e.weight as number }));
    for (let i = 1; i < w.length; i++) {
      const a = w[i - 1], b = w[i];
      if (b.t - a.t < 2 || b.t - a.t > FILL_MAX_DAYS) continue;
      for (let t = a.t + 1; t < b.t; t++) put(dateOf(t), 'weight', Math.round((a.w + (b.w - a.w) * (t - a.t) / (b.t - a.t)) * 10) / 10);
    }
  }
  // food (and the protein and weight that go with it) on days with none logged
  for (const g of foodGaps(real, today)) {
    const r = fillEstimate(real, g, today, o);
    if (r.usual == null) continue;   // nothing logged near enough to go on
    for (const [d, est] of Object.entries(r.perDay)) {
      if (est.kcal != null) put(d, 'kcal', est.kcal);
      if (est.prot != null) put(d, 'prot', est.prot);
      if (est.weight != null) put(d, 'weight', est.weight);
    }
  }
  // protein on days with food logged but no protein: your own share of calories from protein
  const both = real.filter(e => e.kcal != null && e.prot != null && (e.kcal as number) > 0 && dnum(e.date) >= now - 60);
  if (both.length >= PROT_SHARE_MIN) {
    const share = both.reduce((s, e) => s + (e.prot as number), 0) / both.reduce((s, e) => s + (e.kcal as number), 0);
    real.forEach(e => { if (e.kcal != null && (e.kcal as number) > 0 && e.prot == null && !e.fast && dnum(e.date) < now && dnum(e.date) >= now - AUTO_LOOK) put(e.date, 'prot', Math.round((e.kcal as number) * share)); });
  }
  if (!add.size) return days;
  const out: EstDay[] = [];
  const done = new Set<string>();
  const build = (d: string): EstDay | null => {
    const orig = byDate.get(d), r = rByDate.get(d), est = add.get(d);
    if (!est) return orig || null;
    const cur: EstDay = Object.assign({}, orig || { date: d });
    const mark: { kcal?: boolean; prot?: boolean; weight?: boolean } = {};
    const fast = !!(orig && orig.fast);
    if (est.kcal != null && !fast && (!r || r.kcal == null)) { cur.kcal = est.kcal; mark.kcal = true; }
    if (est.prot != null && !fast && (!r || r.prot == null)) { cur.prot = est.prot; mark.prot = true; }
    if (weight && est.weight != null && (!r || r.weight == null)) { cur.weight = est.weight; mark.weight = true; }
    if (!Object.keys(mark).length) return orig || null;
    cur.est = mark;
    return cur;
  };
  days.forEach(e => { const x = build(e.date); if (x) out.push(x); done.add(e.date); });
  add.forEach((_, d) => { if (!done.has(d)) { const x = build(d); if (x) out.push(x); } });
  return out.sort((x, y) => x.date.localeCompare(y.date));
}
