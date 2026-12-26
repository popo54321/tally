// The Workout Sets form as you left it: sets still waiting, reps typed but not saved, movements added or dropped
// for the day. Kept on the device so that a restart (Android closing the app, a tapped timer alert) or a look at
// another day brings the form back. Only movements you touched are kept; the rest always follow the plan.
import { S } from '../state/app';
import { loadDraft, saveDraft } from '../state/persist';

export interface DraftRow { kg: string; reps: string; aim: string | null }
interface Draft { at: number; date: string; day: string; saved: string; moves: Record<string, DraftRow[]>; added: string[]; dropped: string[] }

/** A form left longer than this starts fresh. */
export const DRAFT_HOURS = 12;
let D: Draft | null = null;

/** The day's saved sets as text: a draft made on top of other saved sets (after an import, say) no longer fits. */
function savedSig(date: string): string {
  const l = (S.entries.find(e => e.date === date) || {}).lifts || {};
  return JSON.stringify(Object.keys(l).sort().map(k => [k, l[k]]));
}
const fits = (d: Draft | null, date: string, day: string): d is Draft =>
  !!d && d.date === date && d.day === day && Date.now() - d.at < DRAFT_HOURS * 3600e3 && d.saved === savedSig(date);

/** The draft for this date and session, or null. */
export const draftFor = (date: string, day: string): Draft | null => fits(D, date, day) ? D : null;

/** Changes the draft for this date and session, starting one if needed, and saves it. */
export function draftEdit(date: string, day: string, change: (d: Draft) => void): void {
  if (!fits(D, date, day)) D = { at: 0, date, day, saved: savedSig(date), moves: {}, added: [], dropped: [] };
  const d = D as Draft; change(d); d.at = Date.now();
  void saveDraft(d);
}
/** After Save entry the form stays as it is, now on top of the new saved sets. `had`: the draft before saving. */
export function draftSaved(had: Draft | null): void {
  if (!had) return;
  D = had; had.saved = savedSig(had.date); had.at = Date.now();
  void saveDraft(had);
}

const numText = (x: unknown): string => typeof x === 'string' && /^\d*\.?\d*$/.test(x) ? x : '';
/** Reads the kept form at start-up; anything not shaped as expected is left out. */
export async function draftLoad(): Promise<void> {
  D = null;
  const x = await loadDraft() as Partial<Draft> | null;
  if (!x || typeof x !== 'object' || typeof x.date !== 'string' || typeof x.day !== 'string' || typeof x.saved !== 'string' || typeof x.at !== 'number') return;
  const keys = (a: unknown): string[] => Array.isArray(a) ? a.filter(k => typeof k === 'string') : [];
  const moves: Draft['moves'] = {};
  Object.entries(x.moves && typeof x.moves === 'object' ? x.moves : {}).forEach(([k, rows]) => {
    if (Array.isArray(rows)) moves[k] = rows.filter(r => r && typeof r === 'object').map(r => ({ kg: numText(r.kg), reps: numText(r.reps), aim: numText(r.aim) || null }));
  });
  D = { at: x.at, date: x.date, day: x.day, saved: x.saved, moves, added: keys(x.added), dropped: keys(x.dropped) };
}
