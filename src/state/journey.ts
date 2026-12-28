// The stretching journey in use: loading, saving, and marking milestones.
import { localDate } from '../core/dates';
import { STORE } from '../store/kv';
import { JKEY, normJourney, type Gap } from '../store/journey';
import { S } from './app';

export async function loadJourney(): Promise<void> {
  try { const v = await STORE.get(JKEY); S.journey = normJourney(v ? JSON.parse(v) : null); }
  catch (e) { console.error('journey read failed', e); S.journey = normJourney(null); }
}
export async function saveJourney(): Promise<boolean> {
  try { await STORE.set(JKEY, JSON.stringify(S.journey)); return true; }
  catch (e) { console.error('journey save failed', e); return false; }
}
const without = <T>(a: T[], x: T) => a.filter(n => n !== x);
export function setDone(id: number, on: boolean): void {
  const j = S.journey;
  if (on) { j.done[id] = localDate(); j.skip = without(j.skip, id); j.want = without(j.want, id); } else delete j.done[id];
}
export function setSkip(id: number, on: boolean): void {
  const j = S.journey; j.skip = without(j.skip, id);
  if (on) { j.skip.push(id); j.want = without(j.want, id); delete j.done[id]; }
}
export function setWant(id: number, on: boolean): void { const j = S.journey; j.want = without(j.want, id); if (on) j.want.push(id); }
/** Puts a body part in the routine, or takes it out. */
export function setOn(part: string, on: boolean): void { const j = S.journey; j.on = without(j.on, part); if (on) j.on.push(part); }
/** Notes how far away a milestone is today; a second try the same day replaces the first. */
export function addGap(id: number, a: number, b?: number): void {
  const g: Gap = b == null ? { d: localDate(), a } : { d: localDate(), a, b };
  S.journey.gaps[id] = (S.journey.gaps[id] || []).filter(x => x.d !== g.d).concat(g).sort((p, q) => p.d.localeCompare(q.d));
}
