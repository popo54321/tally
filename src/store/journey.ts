// Saved results of the stretching journey (which milestones are done, how far away the rest are, and which
// routine it made). Its own key, and part of backups.
import { validDate } from '../core/dates';
import { jrById, jrPart } from '../data/journey';
import { ROUTINE_ID } from './routines';

export const JKEY = 'tally:journey:v1';
type Any = any;   // eslint-disable-line @typescript-eslint/no-explicit-any
/** One try at a milestone that isn't there yet: the date, and the number reached (left and right where the sides differ). */
export interface Gap { d: string; a: number; b?: number }
/** The routine the journey made: its parts, what they held when saved (to tell whether the person changed them), and what they were made for. */
export interface Made { ids: string[]; sig: string; plan: string; names: string[] }
/** `off`: body parts left out of the routine. `parts`: how many routines take turns, 0 for as suggested. */
export interface Journey { done: Record<string, string>; skip: number[]; want: number[]; off: string[]; gaps: Record<string, Gap[]>; parts: number; made: Made | null }
export const GAPS_MAX = 60;
export const emptyJourney = (): Journey => ({ done: {}, skip: [], want: [], off: [], gaps: {}, parts: 0, made: null });

export function normJourney(x: Any): Journey {
  const out = emptyJourney(); if (!x || typeof x !== 'object') return out;
  const ids = (a: Any) => Array.isArray(a) ? a.filter((n: Any, i: number) => typeof n === 'number' && !!jrById(n) && a.indexOf(n) === i) as number[] : [];
  const num = (v: Any) => { const n = parseFloat(v); return isNaN(n) || n < 0 || n > 3600 ? null : Math.round(n * 10) / 10; };
  if (x.done && typeof x.done === 'object') Object.keys(x.done).forEach(k => { if (jrById(+k) && validDate(x.done[k])) out.done[+k] = x.done[k]; });
  out.skip = ids(x.skip).filter(n => !out.done[n]); out.want = ids(x.want);
  if (Array.isArray(x.off)) out.off = x.off.filter((k: Any, i: number) => typeof k === 'string' && !!jrPart(k) && x.off.indexOf(k) === i);
  if (x.gaps && typeof x.gaps === 'object') Object.keys(x.gaps).forEach(k => {
    if (!jrById(+k) || !Array.isArray(x.gaps[k])) return;
    const byDay = new Map<string, Gap>();
    x.gaps[k].forEach((g: Any) => { const a = num(g && g.a), b = num(g && g.b); if (!g || !validDate(g.d) || a == null) return; byDay.set(g.d, b == null ? { d: g.d, a } : { d: g.d, a, b }); });
    const list = [...byDay.values()].sort((p, q) => p.d.localeCompare(q.d)).slice(-GAPS_MAX);
    if (list.length) out.gaps[+k] = list;
  });
  out.parts = [1, 2, 3].indexOf(x.parts) >= 0 ? x.parts : 0;
  const m = x.made;
  if (m && Array.isArray(m.ids) && m.ids.length && m.ids.length <= 3 && m.ids.every((i: Any) => typeof i === 'string' && ROUTINE_ID.test(i)))
    out.made = { ids: m.ids.slice(), sig: String(m.sig || ''), plan: String(m.plan || ''), names: Array.isArray(m.names) ? m.names.map((n: Any) => String(n)) : [] };
  return out;
}
