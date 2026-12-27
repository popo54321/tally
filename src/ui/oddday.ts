// "Check yesterday": when a past day's typed numbers look like a slip or a half-logged day, a pop-up asks about it
// the next time Tally is opened. Nothing is changed unless a button is tapped; ✕ asks again next time.
import { dateOf, estimateDay, oddDay, type EstPatch, type Odd } from '../core/backfill';
import { dnum, localDate } from '../core/dates';
import { S } from '../state/app';
import { applyEstimates } from '../state/estimates';
import { t, tf } from '../i18n/index';
import { V } from './view';
import { fillForm } from './body';
import { dlgClose, dlgOpen } from './dialog';
import { $, esc, flash } from './dom';
import { render, showPage } from './nav';
import { persist } from './shared';
import { tourOpen } from './tour';

/** How far back a day is still asked about. */
const ODD_DAYS = 7;
let checked = '', wait = 0, cur: { date: string; odd: Odd[] } | null = null;
const later = new Set<string>();   // closed with ✕ since the app was opened

const dayName = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function next(): void {
  const now = dnum(localDate());
  cur = null;
  for (let i = 1; i <= ODD_DAYS && !cur; i++) {
    const date = dateOf(now - i), odd = later.has(date) ? [] : oddDay(S.entries, date, S.settings);
    if (odd.length) cur = { date, odd };
  }
  if (!cur) return;
  const c = cur, yesterday = dnum(c.date) === now - 1;
  ($('oddTitle') as HTMLElement).textContent = yesterday ? t('odd.title.y') : tf('odd.title', { day: dayName(c.date) });
  ($('oddText') as HTMLElement).innerHTML = `<p>${esc(tf('odd.intro', { day: dayName(c.date) }))}</p><ul>`
    + c.odd.map(x => `<li><b>${esc(tf('odd.' + x.field, { n: x.value.toLocaleString() }))}</b>${x.usual != null ? ' · ' + esc(tf('odd.usual.' + x.field, { n: (x.field === 'weight' ? Math.round(x.usual * 10) / 10 : Math.round(x.usual)).toLocaleString() })) : ''}</li>`).join('')
    + `</ul><p>${esc(t('odd.help'))}</p>`;
  const k = c.odd.find(x => x.field === 'kcal');
  ($('oddFast') as HTMLElement).hidden = !(k && k.value < (k.usual || 2000));
  dlgOpen('oddWrap');
}
/** Shows the question once nothing else is open: not over another pop-up, the tour or a running timer. */
export function oddMaybeShow(): void {
  if (S.loadFailed || checked === localDate()) return;
  if (document.querySelector('.shwrap.show') || tourOpen() || V.restTimer) { clearTimeout(wait); wait = window.setTimeout(oddMaybeShow, 1500); return; }
  checked = localDate();
  next();
}
export function oddClose(): void { if (cur) later.add(cur.date); cur = null; dlgClose('oddWrap'); }

async function settle(change: (e: typeof S.entries[number], c: { date: string; odd: Odd[] }) => void, msg: string): Promise<void> {
  const c = cur, e = c && S.entries.find(x => x.date === c.date);
  dlgClose('oddWrap'); cur = null;
  if (!c || !e) return;
  change(e, c);
  const ok = await persist();
  if (($('fDate') as HTMLInputElement).value === c.date) fillForm(c.date);
  render(); if (ok) flash(t(msg));
  next();
}
export function initOddDay(): void {
  ($('oddX') as HTMLElement).onclick = oddClose;
  ($('oddWrap') as HTMLElement).onclick = ev => { if (ev.target === $('oddWrap')) oddClose(); };
  ($('oddOk') as HTMLElement).onclick = () => { void settle(e => { e.ok = true; }, 'odd.done.ok'); };
  ($('oddFast') as HTMLElement).onclick = () => { void settle(e => { e.fast = true; }, 'msg.fast.on'); };
  ($('oddOpen') as HTMLElement).onclick = () => { const c = cur; oddClose(); if (!c) return; ($('fDate') as HTMLInputElement).value = c.date; fillForm(c.date); showPage('body'); render(); };
  ($('oddEst') as HTMLElement).onclick = () => {
    const c = cur; if (!c) return;
    const r = estimateDay(S.entries, c.date, localDate(), S.settings), p: EstPatch = { date: c.date };
    c.odd.forEach(x => { if (r[x.field] != null) p[x.field] = r[x.field] as number; });
    if (Object.keys(p).length < 2) { flash(t('est.none'), true); return; }
    void settle(() => applyEstimates([p]), 'odd.done.est');
  };
}
