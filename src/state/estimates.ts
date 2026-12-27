// Past days with nothing logged fill themselves with estimates (≈), and every estimate is kept in step with the
// real logs around it: worked out again at every change to the
// days or the settings, at start-up, and on coming back to the app.
import { missedFills, refreshFills, type EstPatch } from '../core/backfill';
import { localDate } from '../core/dates';
import { normEntry } from '../store/schema';
import { S } from './app';

/** Puts estimates into the days, marked as estimates, making a day where there is none. */
export function applyEstimates(patches: EstPatch[]): void {
  const by = new Map(S.entries.map(e => [e.date, e]));
  patches.forEach(p => {
    let e = by.get(p.date);
    if (!e) { const made = normEntry({ date: p.date }); if (!made) return; e = made as typeof S.entries[number]; S.entries.push(e); }
    const est: Record<string, boolean> = { ...(e.est || {}) };
    (['kcal', 'prot', 'weight'] as const).forEach(f => { if (p[f] != null) { e![f] = p[f]; est[f] = true; } });
    e.est = est;
    // the same object, with its fields in the order they are stored, so an unchanged month is not written again
    const tidy = normEntry(e) as typeof e, o = e as unknown as Record<string, unknown>;
    Object.keys(o).forEach(k => { delete o[k]; });
    Object.assign(e, tidy);
  });
  S.entries.sort((a, b) => a.date.localeCompare(b.date));
}
// What the estimates were last worked out from, so saving a set or a stretch does not work them all out again.
let last = '';
const inputs = (today: string): string => JSON.stringify([today, S.settings.calPeriod, S.settings.sex, S.settings.age, S.settings.ageSet, S.settings.activity,
  S.entries.map(e => [e.date, e.weight, e.kcal, e.prot, e.height, e.fast, e.est])]);

/** Fills missed days and brings every estimate up to date in memory. Returns how many days changed; the caller stores them. */
export function syncEstimates(): number {
  if (S.loadFailed) return 0;
  const today = localDate();
  if (inputs(today) === last) return 0;
  const moved = refreshFills(S.entries, today, S.settings), filled = missedFills(S.entries, today, S.settings);
  if (moved.length) applyEstimates(moved);
  if (filled.length) applyEstimates(filled);
  last = inputs(today);
  return new Set(moved.concat(filled).map(p => p.date)).size;
}
