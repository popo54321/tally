// The stretching journey's sums: which level each body part is on, which stretches your kit allows, and how long the
// routine takes each day. No screen and no storage.
import { JR_ALL, JR_ALTS, JR_AREAS, JR_WEEKLY, JR_WEEKS, SX_PART, SX_SHORT, SX_SIDES, WEEKLY_LEAST, jrLevelOf, jrPart, type JrArea, type JrPart, type Milestone } from '../data/journey';
import { sxLibByKey } from '../data/library';
import { dnum } from './dates';

/** Seconds allowed for getting into place before each hold, and for each counted repetition. */
export const MOVE_SECS = 10, REP_SECS = 4;
/** Past this many minutes a day the routine is offered as two or three that take turns: shorter days, but less for each muscle. */
export const SPLIT_OVER = 15, THREE_OVER = 40;

export interface JrItem { lib: string; area: JrArea; secs?: number; reps?: number; sets: number }
/** Kit written 'a|b': true when any of them is there. */
export const jrKitOk = (kit: string | undefined, have: string[]) => !kit || kit.split('|').some(k => have.indexOf(k) >= 0);

/** Every way to do a slot, those the milestone names first. */
export function jrOptions(slot: string): string[] {
  const own = slot.replace('=', '').split('|'); return own.concat((JR_ALTS[own[own.length - 1]] || []).filter(k => own.indexOf(k) < 0));
}
/** What a slot's choice is saved under: its bodyweight version, or its only one. The same stretch in two milestones is one choice. */
export const jrSlotKey = (slot: string) => { const own = slot.replace('=', '').split('|'); return own[own.length - 1]; };
export const jrNeedsKit = (lib: string) => { const l = sxLibByKey(lib); return !!l && l.eq.length > 0; };
/** Which version of a slot to do: the one the person picked, else one with kit they want to use, else bodyweight. null when
 *  none is possible. `owned` is what they could pick by hand, `can` what may be used without asking. */
export function jrChoose(slot: string, who: { can: (lib: string) => boolean; owned?: (lib: string) => boolean; pick?: Record<string, string> }): string | null {
  const opts = jrOptions(slot), picked = who.pick && who.pick[jrSlotKey(slot)];
  if (picked && opts.indexOf(picked) >= 0 && (who.owned || who.can)(picked)) return picked;
  const free = opts.find(k => !jrNeedsKit(k) && who.can(k)), kit = opts.find(k => jrNeedsKit(k) && who.can(k));
  return (slot[0] === '=' ? free || kit : kit || free) || null;
}
/** Picks a stretch for each slot; null for none. */
export type Chooser = (slot: string) => string | null;

/** Days a week each routine is done: one is for six days with a day off, two take three days each, three take two. */
const DAYS = [6, 3, 2];
/** Minutes of holding a week for each part of the body, when the stretches are shared between this many routines. */
export const jrWeekly = (hard: number, parts = 1) => (parts <= 1 ? JR_WEEKLY[hard - 1] : Math.max(WEEKLY_LEAST, JR_WEEKLY[hard - 1] / parts));

/** The stretches for these milestones, each once, in body order, for a day of a routine shared out in `parts`. Each part of
 *  the body gets its minutes for the week, divided between its stretches: no hold under 30 seconds or over 60. */
export function jrItems(goals: Milestone[], choose: Chooser, parts = 1): JrItem[] {
  const out = new Map<string, JrItem>(), need: Record<string, number> = {}, count: Record<string, number> = {};
  goals.forEach(m => {
    const day = jrWeekly(m.hard, parts) * 60 / DAYS[parts - 1];
    m.sx.forEach(c => {
      const lib = choose(c), l = lib && sxLibByKey(lib); if (!lib || !l) return;
      const sides = SX_SIDES.has(lib) ? 2 : 1, p = SX_PART[lib] || lib;
      if (!out.has(lib)) { out.set(lib, l.mode === 'reps' ? { lib, area: m.area, reps: l.tgt, sets: sides } : { lib, area: m.area, secs: l.tgt, sets: sides }); count[p] = (count[p] || 0) + 1; }
      need[p] = Math.max(need[p] || 0, day);
    });
  });
  out.forEach(it => {
    if (it.reps) return;
    const p = SX_PART[it.lib] || it.lib, share = Math.max(30, need[p] / count[p]), short = SX_SHORT.has(it.lib);
    const rounds = short ? Math.min(4, Math.ceil(share / it.secs!)) : Math.ceil(share / 60);
    if (!short) it.secs = Math.ceil(share / rounds / 5) * 5;
    it.sets *= rounds;
  });
  return [...out.values()].map((x, i) => ({ x, i })).sort((a, b) => JR_AREAS.indexOf(a.x.area) - JR_AREAS.indexOf(b.x.area) || a.i - b.i).map(o => o.x);
}
export const jrItemSecs = (it: { secs?: number; reps?: number; sets?: number }) => (it.sets || 1) * ((it.reps ? it.reps * REP_SECS : it.secs || 0) + MOVE_SECS);
export const jrSecs = (items: { secs?: number; reps?: number; sets?: number }[]) => items.reduce((s, it) => s + jrItemSecs(it), 0);
/** Whole minutes, never less than 1 for a routine that has something in it. */
export const jrMins = (items: { secs?: number; reps?: number; sets?: number }[]) => (items.length ? Math.max(1, Math.round(jrSecs(items) / 60)) : 0);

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
/** Each day's stretches when they are shared between `parts` routines that take turns. */
export function jrPlan(goals: Milestone[], choose: Chooser, parts: number): JrItem[][] {
  const items = jrItems(goals, choose, parts); return items.length < parts ? [jrItems(goals, choose)] : jrSplit(items, parts);
}
const longest = (days: JrItem[][]) => Math.max(...days.map(jrMins));
/** How many routines to suggest: more than one only for a long day, and only where that makes it a good deal shorter. */
export function jrParts(goals: Milestone[], choose: Chooser): number {
  const m = longest(jrPlan(goals, choose, 1)); if (m <= SPLIT_OVER || longest(jrPlan(goals, choose, 2)) > m * 0.75) return 1;
  return m > THREE_OVER ? 3 : 2;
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
/** The level a body part is on: the first with something still to do (skipped ones and ones without the kit never hold
 *  it up). One more than it has levels: all done. */
export function jrLevel(p: JrPart, j: JrMarks, have: string[]): number {
  const i = p.levels.findIndex(l => l.some(m => jrStateOf(m, j, have) === 'open'));
  return i < 0 ? p.levels.length + 1 : i + 1;
}
/** What the routine works on: what is still to do on the own level of each body part you added, and any milestone you added. */
export function jrGoals(j: JrMarks & { want: number[]; on: string[] }, have: string[]): Milestone[] {
  return JR_ALL.filter(m => jrStateOf(m, j, have) === 'open' && (j.want.indexOf(m.id) >= 0 || (j.on.indexOf(m.area) >= 0 && jrLevelOf(m) === jrLevel(jrPart(m.area)!, j, have))));
}

// ---- how long it takes ----
/** Weeks for a body part's levels from `from` to `to`, one after the other. */
export const jrWeeks = (p: JrPart, from: number, to = from): [number, number] => p.levels.slice(from - 1, to).reduce((s, l) => {
  const w = JR_WEEKS[Math.max(...l.map(m => m.hard)) - 1]; return [s[0] + w[0], s[1] + w[1]] as [number, number];
}, [0, 0] as [number, number]);
/** A try at a milestone that isn't there yet. The further side counts. */
interface Try { d: string; a: number; b?: number }
const far = (g: Try) => Math.max(g.a, g.b ?? 0);
/** Your own pace towards a milestone measured in centimetres to go. 'pace': weeks left, from staying this quick to
 *  slowing to half, as gains usually do. 'stuck': eight weeks or more with nothing gained. null: too early to say. */
export function jrPace(gaps: Try[] | undefined): { kind: 'pace'; weeks: [number, number] } | { kind: 'stuck'; weeks: number } | null {
  if (!gaps || gaps.length < 2) return null;
  const last = gaps[gaps.length - 1], day = dnum(last.d), old = gaps.filter(g => day - dnum(g.d) >= 56);
  if (old.length && far(old[old.length - 1]) <= far(last)) return { kind: 'stuck', weeks: Math.floor((day - dnum(old[old.length - 1].d)) / 7) };
  const from = gaps.filter(g => day - dnum(g.d) <= 91)[0], weeks = (day - dnum(from.d)) / 7, gained = far(from) - far(last);
  if (weeks < 3 || gained <= 0 || far(last) <= 0) return null;
  const left = far(last) / (gained / weeks); return left > 156 ? null : { kind: 'pace', weeks: [Math.max(1, Math.round(left)), Math.max(2, Math.round(left * 2))] };
}
