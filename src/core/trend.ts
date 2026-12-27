// Weight trend and the calorie estimate that learns from weight and food logs.
import { dnum } from './dates';
import { KCAL_PER_KG, CAL_NEED, ACTIVITY, kcalFloor, kcalOf, kcalTargetFor, mifflinBMR, effAge, type Sex } from './nutrition';
import type { Day } from './types';

/** Smoothed weight: each weigh-in pulls the trend 10% of the way per day since the last one. */
export function trendWeights(pts: { t: number; w: number }[] | null | undefined): number[] {
  let tr: number | null = null, prev = 0;
  return (pts || []).map(p => {
    if (tr == null) tr = p.w;
    else tr += (1 - Math.pow(0.9, Math.max(1, p.t - prev))) * (p.w - tr);
    prev = p.t; return Math.round(tr * 100) / 100;
  });
}

/** A weight that was really weighed, not one filled in from an estimate. */
export const weighedOf = (e: Day): number | null => e.weight != null && !(e.est || {}).weight ? e.weight : null;
/** Whether the day holds anything the user logged, not only estimates. */
export function isLogged(e: Day): boolean {
  const m = e.est || {}, any = (x: object | null | undefined) => !!x && Object.keys(x).length > 0;
  return !!e.fast || (e.weight != null && !m.weight) || (e.kcal != null && !m.kcal) || (e.prot != null && !m.prot) || any(e.lifts) || any(e.mob) || any(e.cardio) || any(e.meas);
}

/** Trend change from the last weigh-in before 'start' to the latest one, or null. 'wp' holds only weighed days, oldest first. */
export function weekTrendChange(wp: Day[], start: string): number | null {
  const trs = trendWeights(wp.map(e => ({ t: dnum(e.date), w: e.weight as number })));
  let iB = -1; wp.forEach((e, i) => { if (e.date < start) iB = i; });
  if (iB >= 0 && dnum(start) - dnum(wp[iB].date) > 14) return null;   // the last one is from before a trip: not this week's change
  return (iB >= 0 && iB < wp.length - 1) ? Math.round((trs[trs.length - 1] - trs[iB]) * 100) / 100 : null;
}

/** The latest value of something across days (oldest first), or null. */
export function lastNumOf<T>(days: Day[], get: (e: Day) => T | null | undefined): T | null {
  for (let i = days.length - 1; i >= 0; i--) { const v = get(days[i]); if (v != null) return v; } return null;
}

/** Change between the latest value and the one closest to 'days' earlier. */
export function deltaOf(days: Day[], get: (e: Day) => number | null | undefined, n: number): { delta: number } | null {
  const arr = days.filter(e => get(e) != null);
  if (arr.length < 2) return null;
  const latest = arr[arr.length - 1], target = dnum(latest.date) - n;
  const cand = arr.slice(0, -1);
  let best = cand[0], bd = Math.abs(dnum(best.date) - target);
  cand.forEach(e => { const d = Math.abs(dnum(e.date) - target); if (d < bd) { bd = d; best = e; } });
  // nothing from around then (back from a trip): no change to show, rather than one over a much longer time
  if (dnum(best.date) < target - Math.max(5, n / 2)) return null;
  return { delta: (get(latest) as number) - (get(best) as number) };
}

/** A stretch of this many days or more with no food and no weigh-in (a trip) is a long gap: it does not use up the window. */
export const LONG_GAP = 7;
/** A gap longer than this is a break from logging: what came before it is too old to go by. */
export const BREAK_DAYS = 60;
/** The first weigh-ins after a long gap are mostly travel water and salt leaving, not fat: the trend waits this many days. */
export const SETTLE_DAYS = 5;
const hasFoodOrWeight = (e: Day): boolean => weighedOf(e) != null || (kcalOf(e) != null && !(e.est || {}).kcal);

/**
 * The days inside the calorie window: the last 'period' days, counted back from the latest logged day. Long gaps
 * and the first days after one are not counted, so after a month away the window still reaches the weeks before the trip.
 */
export function entriesInWindow(days: Day[], period: number): Day[] {
  if (!days.length) return [];
  let i = days.length - 1; while (i > 0 && !isLogged(days[i])) i--;   // filled-in days do not push the window on
  // back through the stretches between long gaps, taking days until the window is full
  let end = dnum(days[i].date), prev = end, need = period;
  for (; i >= 0; i--) {
    if (!hasFoodOrWeight(days[i])) continue;
    const t = dnum(days[i].date), missed = prev - t - 1;
    if (missed >= LONG_GAP && missed <= BREAK_DAYS) {
      const settled = end - (prev + SETTLE_DAYS) + 1;   // usable days since the trip: its first few do not count
      if (settled >= need) break;
      need -= Math.max(0, settled); end = t;
    }
    prev = t;
    if (end - t + 1 >= need + SETTLE_DAYS) break;
  }
  const from = end - need + 1;
  return days.filter(e => dnum(e.date) >= from);
}

const median = (xs: number[]): number => { const a = xs.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

/**
 * A trend line that one odd weigh-in cannot tilt: the slope is the middle value of the slopes between every
 * pair of weigh-ins (Theil–Sen). 'sd' is how far weigh-ins typically sit from the line, measured the same
 * robust way (middle distance × 1.4826, which equals the ordinary spread for well-behaved data).
 */
export function robustLine(pts: { t: number; w: number }[]): { slope: number; sd: number } | null {
  if (pts.length < 2) return null;
  const slopes: number[] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (pts[j].t !== pts[i].t) slopes.push((pts[j].w - pts[i].w) / (pts[j].t - pts[i].t));
  if (!slopes.length) return null;
  const slope = median(slopes), icpt = median(pts.map(p => p.w - slope * p.t));
  const sd = 1.4826 * median(pts.map(p => Math.abs(p.w - icpt - slope * p.t)));
  return { slope, sd };
}

/** Weigh-ins usually wobble at least this much from day to day (kg), whatever a short run of them suggests. */
export const MIN_SCATTER = 0.25;
/** Logged intake is never perfectly comparable from week to week: a small allowance (kcal) always stays in the range. */
export const LOG_ALLOWANCE = 40;
/** The formula estimate is typically within about a tenth of a person's real maintenance. */
export const FORMULA_SPREAD = 0.10;

export interface Calibration { weighIns: number; kcalDays: number; spanDays: number; slope: number | null; meanK: number | null; tdee: number | null;
  /** Likely range of the logs-only estimate, ± kcal. */ sd: number | null }

/**
 * Maintenance from the logs: average intake minus the energy in the weight trend (kg a day × 7,700), with its
 * likely range from how scattered the weigh-ins are, how many days they span, and how much intake varies.
 * The stretches either side of a long gap share one trend but not one line: what the scales did while nothing
 * was logged says nothing about maintenance.
 */
export function calcCalibration(win: Day[]): Calibration {
  const at = (e: Day) => dnum(e.date), all = win.slice().sort((a, b) => at(a) - at(b));
  const kdAll = all.filter(e => kcalOf(e) != null).map(e => kcalOf(e) as number);
  // food filled in for missed days counts in the average intake, but not towards having logged enough to trust it
  const kcalDays = all.filter(e => kcalOf(e) != null && !(e.est || {}).kcal).length;
  const weighIns = all.filter(e => weighedOf(e) != null).length;
  const out: Calibration = { weighIns, kcalDays, spanDays: 0, slope: null, meanK: null, tdee: null, sd: null };

  // the stretches between long gaps, each with its weigh-ins
  const parts: { t: number; w: number }[][] = [];
  let last: number | null = null, start = 0;
  all.filter(hasFoodOrWeight).forEach(e => {
    const t = at(e);
    if (last == null || t - last - 1 >= LONG_GAP) { parts.push([]); start = last == null ? -Infinity : t; }
    last = t;
    if (weighedOf(e) != null && t >= start + (start > 0 ? SETTLE_DAYS : 0)) parts[parts.length - 1].push({ t, w: e.weight as number });
  });
  let used = parts.filter(p => p.length >= 2);
  // too little on either side of the gap: one line through everything, as good as it gets
  if (!used.length && weighIns >= 2) used = [all.filter(e => weighedOf(e) != null).map(e => ({ t: at(e), w: e.weight as number }))];

  if (used.length) {
    const slopes: number[] = [];
    used.forEach(p => { for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[j].t !== p[i].t) slopes.push((p[j].w - p[i].w) / (p[j].t - p[i].t)); });
    out.spanDays = used.reduce((s, p) => s + p[p.length - 1].t - p[0].t + 1, 0);
    const n = used.reduce((s, p) => s + p.length, 0);
    const sxx = used.reduce((s, p) => { const m = p.reduce((a, x) => a + x.t, 0) / p.length; return s + p.reduce((a, x) => a + (x.t - m) ** 2, 0); }, 0);
    const slope = slopes.length ? median(slopes) : null;
    out.slope = slope;
    const kdAlign = all.filter(e => kcalOf(e) != null && used.some(p => at(e) >= p[0].t && at(e) <= p[p.length - 1].t - 1)).map(e => kcalOf(e) as number);
    if (kdAlign.length) out.meanK = kdAlign.reduce((s, k) => s + k, 0) / kdAlign.length;
    if (slope != null && kdAlign.length && sxx > 0) {
      const off = used.flatMap(p => { const c = median(p.map(x => x.w - slope * x.t)); return p.map(x => Math.abs(x.w - c - slope * x.t)); });
      const scatter = n >= 4 ? Math.max(MIN_SCATTER, 1.4826 * median(off)) : 2 * MIN_SCATTER;   // too few weigh-ins to judge: assume a wobbly start
      const slopeSe = scatter / Math.sqrt(sxx);                                            // kg a day
      const kSd = kdAlign.length >= 2 ? Math.sqrt(kdAlign.reduce((s, k) => s + (k - (out.meanK as number)) ** 2, 0) / (kdAlign.length - 1)) : 500;
      out.sd = Math.sqrt((slopeSe * KCAL_PER_KG) ** 2 + kSd ** 2 / kdAlign.length + LOG_ALLOWANCE ** 2);
    }
  } else if (kdAll.length) {
    out.meanK = kdAll.reduce((s, k) => s + k, 0) / kdAll.length;
  }
  if (out.slope != null && out.meanK != null) out.tdee = out.meanK - out.slope * KCAL_PER_KG;
  return out;
}

/** The formula estimate (Mifflin-St Jeor resting energy × activity) from the latest weight and height, or null without a profile. */
export function profileTdee(days: Day[], o: { sex: Sex; age?: number | null; ageSet?: string | null; activity?: string }) {
  const w = lastNumOf(days, e => e.weight), h = lastNumOf(days, e => e.height);
  const age = effAge(o.age, o.ageSet);
  if (w == null || h == null || age == null) return null;
  const bmr = mifflinBMR(w, h, age, o.sex);
  if (bmr == null) return null;
  const a = ACTIVITY.find(x => x.key === o.activity) || ACTIVITY[2];
  return { bmr: Math.round(bmr), tdee: Math.round(bmr * a.mult), mult: a.mult, act: a.key, age, weight: w, height: h };
}

/**
 * The maintenance estimate shown and the target built on it. The logs-only estimate is blended with the
 * formula estimate, each trusted in proportion to how sure it is (the narrower its range, the more it
 * counts), and the combined range comes out of the same step. With little data the formula carries it;
 * after a few weeks of steady logging it is almost all your own numbers. Without a profile there is no
 * formula estimate, so the logs stand alone.
 */
export function blendEstimate(log: { tdee: number; sd: number }, formula: number | null): { tdee: number; sd: number; logShare: number } {
  if (formula == null) return { tdee: log.tdee, sd: log.sd, logShare: 1 };
  const wl = 1 / (log.sd * log.sd), fsd = formula * FORMULA_SPREAD, wf = 1 / (fsd * fsd);
  return { tdee: (log.tdee * wl + formula * wf) / (wl + wf), sd: 1 / Math.sqrt(wl + wf), logShare: wl / (wl + wf) };
}

/** The suggested daily target, and whether there is enough data to trust it. */
export function calRecommend(days: Day[], o: { calPeriod: number; sex: Sex; calRate: number; age?: number | null; ageSet?: string | null; activity?: string }) {
  const c = calcCalibration(entriesInWindow(days, o.calPeriod));
  const enough = c.tdee != null && c.spanDays >= CAL_NEED.span && c.weighIns >= CAL_NEED.weighIns && c.kcalDays >= CAL_NEED.kcalDays;
  const has = c.tdee != null && c.sd != null;
  const prior = profileTdee(days, o);
  const b = has ? blendEstimate({ tdee: c.tdee as number, sd: c.sd as number }, prior ? prior.tdee : null) : null;
  // The window is full once weigh-ins go back to its first day. Not having weighed on that exact day, or on
  // the latest day (food logged before the morning weigh-in), or weighing weekly, does not make it partial.
  const firstW = days.find(e => weighedOf(e) != null), lastL = days.filter(isLogged).pop();
  const covered = firstW && lastL ? Math.min(o.calPeriod, dnum(lastL.date) - dnum(firstW.date) + 1) : 0;
  return { c, enough, covered, partial: has && covered < o.calPeriod,
    tdee: b ? b.tdee : null, sd: b ? b.sd : null, logShare: b ? b.logShare : null, formula: prior ? prior.tdee : null,
    target: b ? kcalTargetFor(b.tdee, o.sex, o.calRate) : null,
    floored: !!b && b.tdee + o.calRate * KCAL_PER_KG / 7 < kcalFloor(o.sex) };
}
