// Progression methods for a routine's movements, and the deload cycle: a routine can run for a set number of
// weeks, then a lighter week, then start again. The advice is worked out from the history every time; only the
// routine's choices (method, weeks in a cycle, and the Monday that week 1 started) are stored.
import type { LiftSet } from './types';
import { coachNext, e1rm, repInc, workSets, type CoachPlan, type Move } from './strength';

/**
 * double: the existing coach (reps up within the range, then load). linear: the same reps every session and
 * load up whenever every set makes them. wave: reps fall and load rises week by week through the cycle.
 * undulating: heavy, medium and light sessions in turn.
 */
export const PROG_METHODS = ['double', 'linear', 'wave', 'undulating'] as const;
export type ProgMethod = typeof PROG_METHODS[number];
/** The parts of a routine these calculations read. weeks: hard weeks before the deload week (none = no deload). */
export interface Cycle { prog?: ProgMethod; weeks?: number; start?: string }
/** A logged session. deload: whether it was done in a deload week, as the caller knows it (by the routine it was
 *  done in); left out, it is worked out from this routine's cycle. */
export interface Sess { date: string; sets: LiftSet[]; deload?: boolean }
export const CYCLE_MIN = 1, CYCLE_MAX = 12;
/** Deload week: this much lighter, half the sets (rounded up), reps at the bottom of the range. */
export const DELOAD_DROP = 0.1;
/** Linear: misses at one load before the load comes down by DELOAD_DROP. */
export const LINEAR_MISSES = 2;
/** Reps kept in reserve when a load is worked out from an estimated one-rep max. */
export const RESERVE = 2;

const DAY = 86400000;
const dn = (d: string): number => Math.floor(Date.parse(d + 'T00:00:00Z') / DAY);
const ds = (n: number): string => new Date(n * DAY).toISOString().slice(0, 10);
/** The Monday on or before a date. */
export const mondayOf = (d: string): string => { const n = dn(d); return ds(n - ((new Date(n * DAY).getUTCDay() + 6) % 7)); };
const okDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));

/** Keeps the cycle fields that make sense: a known method, weeks in range, and a Monday to count from. */
export function normCycle(x: any): Cycle {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const o: Cycle = {};
  if (!x || typeof x !== 'object') return o;
  if ((PROG_METHODS as readonly string[]).indexOf(x.prog) > 0) o.prog = x.prog;
  const w = parseInt(x.weeks, 10);
  if (w >= CYCLE_MIN && w <= CYCLE_MAX) { o.weeks = w; if (okDate(x.start)) o.start = mondayOf(x.start); }
  return o;
}

/** Where a date falls in the cycle: week 1 to weeks + 1, the last being the deload week. Null without a cycle. */
export function cycleWeek(c: Cycle | null | undefined, date: string): { week: number; of: number; deload: boolean } | null {
  if (!c || !c.weeks || !okDate(date)) return null;
  const of = c.weeks + 1, start = c.start && okDate(c.start) ? c.start : mondayOf(date);
  const i = Math.floor((dn(mondayOf(date)) - dn(mondayOf(start))) / 7);
  const week = ((i % of) + of) % of + 1;
  return { week, of, deload: week === of };
}
/** The Monday week 1 must have started on for `date` to be in week `week`. */
export const startFor = (date: string, week: number): string => ds(dn(mondayOf(date)) - (Math.max(1, week) - 1) * 7);

const round = (x: number, step: number): number => step > 0 ? Math.round(Math.round(x / step) * step * 100) / 100 : Math.round(x * 100) / 100;
const roundDown = (x: number, step: number): number => step > 0 ? Math.round(Math.floor(x / step + 1e-9) * step * 100) / 100 : Math.round(x * 100) / 100;
/** Whether loads can be worked out from a one-rep max: a weighted movement with a load logged, not a hold. */
const weighted = (ex: Move, hist: { load: number }[]): boolean => ex.unit !== 'sec' && !ex.added && hist.some(h => h.load > 0);
/** Best estimated one-rep max from the latest three sessions. */
function bestE1(hist: { load: number; reps: number[] }[]): number | null {
  let best: number | null = null;
  hist.slice(-3).forEach(h => h.reps.forEach(r => { const e = e1rm(h.load, r); if (e != null && (best == null || e > best)) best = e; }));
  return best;
}
/** Load for a set of `reps`, keeping RESERVE reps in hand (Epley, turned round). */
const loadFor = (e: number, reps: number, step: number): number => roundDown(e / (1 + (reps + RESERVE) / 30), step);

/**
 * Whether a past session was a deload-week session. Never one from before the cycle began: when someone sets
 * "this is week 1", the week before it was ordinary training, not the previous cycle's deload.
 */
export function wasDeload(c: Cycle | null | undefined, s: Sess): boolean {
  if (typeof s.deload === 'boolean') return s.deload;
  if (!c || !c.weeks || !c.start || !okDate(c.start) || s.date < c.start) return false;
  return !!(cycleWeek(c, s.date) || { deload: false }).deload;
}

/**
 * Next session for a movement in a routine: the routine's method, or the deload week when the date falls in it.
 * Sessions are oldest first and before `date`. Sessions done in a deload week are left out of the history the
 * method reads, so a lighter week never looks like a step back.
 */
export function progNext(ex: Move | null | undefined, sessions: Sess[] | null | undefined, c: Cycle | null | undefined, date: string): CoachPlan | null {
  if (!ex || ex.repMin == null || ex.repMax == null) return null;
  const cw = cycleWeek(c, date);
  const all = (sessions || []).filter(s => s && Array.isArray(s.sets));
  const lighter = all.filter(s => !wasDeload(c, s));
  // never lose real history: if leaving out deload weeks would leave nothing to go on, read every session
  const work = lighter.some(s => workSets(s.sets)) ? lighter : all;
  const prog = (c && c.prog) || 'double';
  const mn = ex.repMin, mx = ex.repMax, step = ex.step || 0;
  const hist = work.map(s => workSets(s.sets)).filter(Boolean) as { load: number; reps: number[] }[];
  const tag = (p: CoachPlan | null): CoachPlan | null => p && cw ? { ...p, wk: cw.week, of: cw.of } : p;

  if (cw && cw.deload) {
    if (!hist.length) return tag(coachNext(ex, []));
    const last = hist[hist.length - 1];
    const load = step > 0 ? roundDown(last.load * (1 - DELOAD_DROP), step) : last.load;
    return tag({ kind: 'deload', load, targets: [mn], last, half: true });
  }
  const base = coachNext(ex, work.map(s => s.sets));
  if (prog === 'double' || !hist.length) return tag(base);
  const last = hist[hist.length - 1];

  if (prog === 'linear') {
    const made = (h: { reps: number[] }) => h.reps.every(r => r >= mx);
    if (made(last)) {
      if (step > 0) return tag({ kind: 'lin.up', load: round(last.load + step, step), targets: last.reps.map(() => mx), last });
      return tag({ kind: 'lin.top', load: last.load, targets: last.reps.map(() => mx + repInc(ex)), last });
    }
    let miss = 0;
    for (let i = hist.length - 1; i >= 0 && hist[i].load === last.load && !made(hist[i]); i--) miss++;
    if (miss >= LINEAR_MISSES && step > 0) return tag({ kind: 'lin.reset', load: roundDown(last.load * (1 - DELOAD_DROP), step), targets: last.reps.map(() => mx), last, fail: miss });
    return tag({ kind: 'lin.same', load: last.load, targets: last.reps.map(() => mx), last, fail: miss });
  }

  // wave and undulating work loads out from an estimated one-rep max, so they need a weighted movement
  if (!weighted(ex, hist)) return tag(base);
  const e = bestE1(hist);
  if (e == null) return tag(base);
  if (prog === 'wave') {
    if (!cw) return tag(base);   // a wave needs weeks to run through
    const n = cw.of - 1, reps = n <= 1 ? mx : Math.round(mx - (mx - mn) * (cw.week - 1) / (n - 1));
    return tag({ kind: 'wave', load: loadFor(e, reps, step), targets: last.reps.map(() => reps), last });
  }
  // undulating: heavy (bottom of the range), medium, light (top), in turn by sessions done
  const turn = hist.length % 3, reps = turn === 0 ? mn : turn === 1 ? Math.round((mn + mx) / 2) : mx;
  return tag({ kind: turn === 0 ? 'dup.heavy' : turn === 1 ? 'dup.medium' : 'dup.light', load: loadFor(e, reps, step), targets: last.reps.map(() => reps), last });
}
