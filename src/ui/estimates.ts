// Estimated numbers (≈) on the Body page: their boxes follow as they are worked out again, and a line says what
// they are. state/estimates fills missed days and keeps them in step.
import { S } from '../state/app';
import { syncEstimates } from '../state/estimates';
import { tf, tn } from '../i18n/index';
import { calcHint, drawEstBtns } from './body';
import { $ } from './dom';
import { persist } from './shared';

const viewed = () => S.entries.find(x => x.date === ($('fDate') as HTMLInputElement).value);

/** Before a save is stored: every ≈ day follows it. Returns what to add to the message. */
export function refreshSaved(): string { const n = syncEstimates(); return n ? ' · ' + tn('gap.moved', n) : ''; }

/** At start-up and on coming back to the app (a new day may have begun). */
export async function refreshOnOpen(): Promise<boolean> { const n = syncEstimates(); if (n) await persist(); return n > 0; }

/** The viewed day's estimates in their boxes, leaving alone a box with your own number or one you are in. */
export function drawGap(): void {
  const note = $('gapNote') as HTMLElement | null; if (!note) return;
  const e = viewed(), est: Record<string, boolean | undefined> = (e && e.est) || {};
  ([['fWeight', 'weight'], ['fKcal', 'kcal'], ['fProt', 'prot']] as const).forEach(([id, f]) => {
    const inp = $(id) as HTMLInputElement, shown = inp.dataset.est != null && inp.value === inp.dataset.est;
    if (document.activeElement === inp) return;
    if (est[f] && (inp.value.trim() === '' || shown)) { inp.value = inp.dataset.est = String(e![f]); }
    else if (shown && e && e.fast && id !== 'fWeight') { inp.value = ''; delete inp.dataset.est; }   // now marked as fasting: its estimate is gone
    else return;
    if (id !== 'fWeight') calcHint(id);
  });
  drawEstBtns();
  note.hidden = !(est.kcal || est.prot || est.weight);
  note.textContent = note.hidden ? '' : tf('gap.follow', { n: S.settings.calPeriod });
}
