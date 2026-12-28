// The stretching journey's sums: which level you are on, which stretches your kit allows, and how long the
// routine takes each day. No screen and no storage.
import { JR_ALL, JR_AREAS, JR_DOSE, JR_LEVELS, SX_SHORT, SX_SIDES, jrLevelOf, type JrArea, type Milestone } from '../data/journey';
import { sxLibByKey } from '../data/library';

/** Seconds allowed for getting into place before each hold, and for each counted repetition. */
export const MOVE_SECS = 10, REP_SECS = 4;
/** Past this many minutes a day the routine is offered as two or three that take turns. */
export const SPLIT_OVER = 15, THREE_OVER = 40;

export interface JrItem { lib: string; area: JrArea; secs?: number; reps?: number; sets: number }
/** Kit written 'a|b': true when any of them is there. */
export const jrKitOk = (kit: string | undefined, have: string[]) => !kit || kit.split('|').some(k => have.indexOf(k) >= 0);

/** The first of 'a|b|c' this person can do; null when none is possible. */
export function jrPick(choice: string, can: (lib: string) => boolean): string | null { return choice.split('|').find(can) || null; }

/** The stretches for these milestones, each once, in body order. A stretch two milestones share gets the longer dose. */
export function jrItems(goals: Milestone[], can: (lib: string) => boolean): JrItem[] {
  const out = new Map<string, JrItem>();
  goals.forEach(m => {
    const d = JR_DOSE[jrLevelOf(m.id) - 1];
    m.sx.forEach(c => {
      const lib = jrPick(c, can), l = lib && sxLibByKey(lib); if (!lib || !l) return;
      const sides = SX_SIDES.has(lib) ? 2 : 1, short = SX_SHORT.has(lib);
      const it: JrItem = l.mode === 'reps' ? { lib, area: m.area, reps: l.tgt, sets: sides * d.rounds }
        : { lib, area: m.area, secs: short ? l.tgt : d.hold, sets: sides * (short && d.hold >= 60 ? d.rounds + 1 : d.rounds) };
      const was = out.get(lib);
      if (!was) out.set(lib, it);
      else { was.sets = Math.max(was.sets, it.sets); if (it.secs) was.secs = Math.max(was.secs || 0, it.secs); }
    });
  });
  return [...out.values()].map((x, i) => ({ x, i })).sort((a, b) => JR_AREAS.indexOf(a.x.area) - JR_AREAS.indexOf(b.x.area) || a.i - b.i).map(o => o.x);
}
export const jrItemSecs = (it: { secs?: number; reps?: number; sets?: number }) => (it.sets || 1) * ((it.reps ? it.reps * REP_SECS : it.secs || 0) + MOVE_SECS);
export const jrSecs = (items: { secs?: number; reps?: number; sets?: number }[]) => items.reduce((s, it) => s + jrItemSecs(it), 0);
/** Whole minutes, never less than 1 for a routine that has something in it. */
export const jrMins = (items: { secs?: number; reps?: number; sets?: number }[]) => (items.length ? Math.max(1, Math.round(jrSecs(items) / 60)) : 0);

/** How many routines a day's stretches are best shared between: 1, 2 or 3. */
export const jrParts = (items: JrItem[]) => { const m = jrMins(items); return m <= SPLIT_OVER ? 1 : m <= THREE_OVER ? 2 : 3; };
/** Shares the stretches out in body order, so each day has its own part of the body and about the same time. */
export function jrSplit(items: JrItem[], parts: number): JrItem[][] {
  if (parts <= 1 || items.length < parts) return [items];
  const total = jrSecs(items), out: JrItem[][] = Array.from({ length: parts }, () => []);
  let done = 0;
  items.forEach((it, i) => {
    const mid = done + jrItemSecs(it) / 2; let p = Math.min(parts - 1, Math.floor(mid / total * parts));
    p = Math.max(p, parts - (items.length - i));   // every part gets at least one
    out[p].push(it); done += jrItemSecs(it);
  });
  return out.filter(a => a.length);
}
/** The part of the body most of a routine's time goes to. */
export function jrMainArea(items: JrItem[]): JrArea {
  const sum: Partial<Record<JrArea, number>> = {};
  items.forEach(it => { sum[it.area] = (sum[it.area] || 0) + jrItemSecs(it); });
  return (Object.entries(sum) as [JrArea, number][]).sort((a, b) => b[1] - a[1] || JR_AREAS.indexOf(a[0]) - JR_AREAS.indexOf(b[0]))[0][0];
}

export interface JrMarks { done: Record<string, string>; skip: number[] }
export type JrState = 'done' | 'skip' | 'kit' | 'open';
/** Where a milestone stands: done, skipped, needing kit you don't have, or still to do. */
export function jrStateOf(m: Milestone, j: JrMarks, have: string[]): JrState {
  return j.done[m.id] ? 'done' : j.skip.indexOf(m.id) >= 0 ? 'skip' : jrKitOk(m.kit, have) ? 'open' : 'kit';
}
/** The level you are on: the first with something still to do (skipped ones and ones without the kit never hold it up). 11: all done. */
export function jrLevel(j: JrMarks, have: string[]): number {
  const i = JR_LEVELS.findIndex(l => l.some(m => jrStateOf(m, j, have) === 'open'));
  return i < 0 ? JR_LEVELS.length + 1 : i + 1;
}
/** What the routine works on: everything still to do on your level, and any milestone you picked from another. */
export function jrGoals(j: JrMarks & { want: number[] }, have: string[]): Milestone[] {
  const lv = jrLevel(j, have);
  return JR_ALL.filter(m => jrStateOf(m, j, have) === 'open' && (jrLevelOf(m.id) === lv || j.want.indexOf(m.id) >= 0));
}
