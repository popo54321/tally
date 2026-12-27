// Several missed days at once on the Body page: fill the whole gap with one tap, undo it, and keep saved
// estimates in step with later weigh-ins (core/backfill decides which and how much).
import { fillGap, followsUntil, gapOf, refreshFills, type EstPatch } from '../core/backfill';
import { fmtDM, localDate } from '../core/dates';
import { S } from '../state/app';
import { normEntry } from '../store/schema';
import { t, tf } from '../i18n/index';
import { calcHint } from './body';
import { $, flash } from './dom';
import { render } from './nav';
import { persist } from './shared';

const FIELDS = ['kcal', 'prot', 'weight'] as const;
type Before = { date: string; made: boolean; kcal: number | null; prot: number | null; est: Record<string, boolean> };
let undo: { before: Before[]; text: string } | null = null;
export const forgetGapUndo = (): void => { undo = null; };

/** Puts estimates into the saved days, making a day where there is none. */
function apply(patches: EstPatch[]): void {
  patches.forEach(p => {
    let e = S.entries.find(x => x.date === p.date);
    if (!e) { const made = normEntry({ date: p.date }); if (!made) return; e = made as typeof S.entries[number]; S.entries.push(e); }
    const est: Record<string, boolean> = { ...(e.est || {}) };
    FIELDS.forEach(f => { if (p[f] != null) { e![f] = p[f]; est[f] = true; } });
    e.est = est;
  });
  S.entries.sort((a, b) => a.date.localeCompare(b.date));
}
const avgKcal = (ps: EstPatch[]): string => {
  const k = ps.filter(p => p.kcal != null).map(p => p.kcal as number);
  return (Math.round(k.reduce((s, x) => s + x, 0) / Math.max(1, k.length) / 10) * 10).toLocaleString();
};
const viewed = (): string => ($('fDate') as HTMLInputElement).value;

/** After a save, before it is stored: long gaps' estimates follow the new weigh-ins. Returns what to add to the message. */
export function refreshSaved(): string {
  const ps = refreshFills(S.entries, localDate(), S.settings);
  if (!ps.length) return '';
  apply(ps);
  return ps.some(p => p.kcal != null) ? ' · ' + tf('gap.moved', { n: ps.length, kcal: avgKcal(ps) }) : '';
}

/** The line under the day's boxes: the button, what was just filled with Undo, or how long the estimates still move. */
export function drawGap(): void {
  const box = $('gapFill') as HTMLElement | null; if (!box) return;
  const btn = $('gapBtn') as HTMLButtonElement, note = $('gapNote') as HTMLElement, back = $('gapUndo') as HTMLElement;
  const date = viewed(), g = date && !S.loadFailed ? gapOf(S.entries, date, localDate()) : null;
  const offer = !undo && !!g && g.days > 1 && g.todo.length > 1;
  btn.hidden = !offer; back.hidden = !undo;
  if (offer) btn.textContent = tf('gap.fill', { n: g!.todo.length, from: fmtDM(g!.from), to: fmtDM(g!.to) });
  const until = g && !g.todo.includes(date) ? followsUntil(g, localDate()) : null;
  note.textContent = [undo ? undo.text : '', until ? tf('gap.follow', { date: fmtDM(until) }) : ''].filter(Boolean).join(' ');
  box.hidden = !offer && !undo && !note.textContent;
}
/** Shows the day's stored calories and protein, leaving a box you are typing in alone. */
function showBoxes(): void {
  const e = S.entries.find(x => x.date === viewed());
  ([['fKcal', 'kcal'], ['fProt', 'prot']] as const).forEach(([id, f]) => {
    const inp = $(id) as HTMLInputElement;
    if (inp.value.trim() !== '' && inp.value !== '0' && inp.value !== inp.dataset.est) return;
    inp.value = e && e[f] != null ? String(e[f]) : '';
    if (e && e.est && e.est[f]) inp.dataset.est = inp.value; else delete inp.dataset.est;
    calcHint(id);
  });
}
async function fill(): Promise<void> {
  const ps = fillGap(S.entries, viewed(), localDate(), S.settings);
  if (!ps.some(p => p.kcal != null)) { flash(t('est.none'), true); return; }
  const before = ps.map(p => { const e = S.entries.find(x => x.date === p.date);
    return { date: p.date, made: !e, kcal: e ? e.kcal ?? null : null, prot: e ? e.prot ?? null : null, est: { ...((e && e.est) || {}) } }; });
  apply(ps);
  const prot = ps.find(p => p.prot != null), text = tf(prot ? 'gap.done' : 'gap.donek', { n: ps.length, kcal: avgKcal(ps), prot: prot ? prot.prot as number : '' });
  undo = { before, text };
  await persist(); showBoxes(); render(); drawGap();
}
async function undoFill(): Promise<void> {
  if (!undo) return;
  undo.before.forEach(b => {
    const e = S.entries.find(x => x.date === b.date); if (!e) return;
    e.kcal = b.kcal; e.prot = b.prot;
    if (Object.keys(b.est).length) e.est = b.est; else delete e.est;
    const rest = e.fast || e.weight != null || e.mob || e.cardio || e.meas || Object.keys(e.lifts || {}).length;
    if (b.made && !rest) S.entries = S.entries.filter(x => x !== e);
  });
  undo = null;
  await persist(); showBoxes(); render(); drawGap(); flash(t('gap.undone'));
}
export function initGapFill(): void {
  ($('gapBtn') as HTMLElement).onclick = () => { void fill(); };
  ($('gapUndo') as HTMLElement).onclick = () => { void undoFill(); };
}
