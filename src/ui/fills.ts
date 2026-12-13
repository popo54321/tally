// Missed Days card (Body page): pick a stretch of days you could not log, and Tally fills in energy, protein
// and weight for them from the days either side. The estimates are worked out again each time, so they
// sharpen as you log the two weeks after, then settle. Real logs always win.
import { dnum, fmtDM, localDate } from '../core/dates';
import { FILL_AFTER, FILL_MAX_DAYS, dateOf, fillEstimate, lastGap, normFills } from '../core/backfill';
import { S } from '../state/app';
import { saveFills } from '../state/persist';
import { t, tf, tn } from '../i18n/index';
import { $, esc, flash } from './dom';
import { render } from './nav';

const el = <T extends HTMLElement = HTMLElement>(id: string) => $(id) as T;
const msg = (m: string, err?: boolean) => { const b = $('fillMsg'); if (!b) return; b.textContent = m; b.classList.toggle('err', !!err); };
const range = (from: string, to: string) => from === to ? fmtDM(from) : fmtDM(from) + ' – ' + fmtDM(to);

export function drawFills(): void {
  const list = $('fillList'); if (!list) return;
  const today = localDate(), from = el<HTMLInputElement>('fillFrom'), to = el<HTMLInputElement>('fillTo');
  const yday = dateOf(dnum(today) - 1);
  from.max = yday; to.max = yday;
  if (!from.value && !to.value) { const g = lastGap(S.entries, today); if (g) { from.value = g.from; to.value = g.to; } }
  list.innerHTML = S.fills.slice().reverse().map(f => {
    const r = fillEstimate(S.entries, f, today, S.settings);
    const bits: string[] = [];
    if (r.kcal != null) bits.push(tf('fill.kcal', { n: r.kcal.toLocaleString() }));
    if (r.prot != null) bits.push(tf('fill.prot', { n: r.prot }));
    if (r.startKg != null) bits.push(r.endKg != null ? tf('fill.kg', { a: r.startKg.toFixed(1), b: r.endKg.toFixed(1) }) : tf('fill.kg1', { a: r.startKg.toFixed(1) }));
    const what = bits.length ? bits.join(' · ') : t('fill.nothing');
    const how = r.kcal == null ? '' : r.weightShare > 0.05 && r.usual != null
      ? tf('fill.how.both', { usual: Math.round(r.usual / 10) * 10, w: Math.round((r.fromWeight as number) / 10) * 10, pct: Math.round(r.weightShare * 100) })
      : r.weightShare > 0.05 ? t('fill.how.weight') : t('fill.how.usual');
    const state = r.settled ? t('fill.settled') : tf('fill.settling', { n: r.after, of: FILL_AFTER });
    return `<div class="rtrow fillrow"><div class="rtnm">${esc(range(f.from, f.to))} · ${esc(tn('fill.days', r.days))}`
      + `<span class="fillwhat">${esc(what)}</span>${how ? `<span>${esc(how)}</span>` : ''}<span>${esc(state)}</span></div>`
      + `<button type="button" class="collbtn" data-fill="${esc(f.from)}" aria-label="${esc(tf('fill.removetip', { range: range(f.from, f.to) }))}">${esc(t('btn.remove'))}</button></div>`;
  }).join('');
  list.querySelectorAll<HTMLButtonElement>('[data-fill]').forEach(b => b.onclick = () => { void removeFill(b.dataset.fill!); });
}

async function addFill(): Promise<void> {
  const today = localDate();
  let from = el<HTMLInputElement>('fillFrom').value, to = el<HTMLInputElement>('fillTo').value;
  if (!from || !to) { msg(t('fill.need'), true); return; }
  if (from > to) [from, to] = [to, from];
  if (to >= today) { msg(t('fill.past'), true); return; }
  if (dnum(to) - dnum(from) + 1 > FILL_MAX_DAYS) { msg(tf('fill.toolong', { n: FILL_MAX_DAYS }), true); return; }
  if (S.loadFailed) { msg(t('msg.loadfail.save'), true); return; }
  const replaced = S.fills.filter(f => !(f.to < from || f.from > to)).length;
  S.fills = normFills(S.fills.concat([{ from, to, made: today }]));
  const ok = await saveFills();
  if (!ok) { msg(t('msg.savefail'), true); return; }
  const r = fillEstimate(S.entries, { from, to }, today, S.settings);
  msg(r.kcal == null ? t('fill.nofood') : replaced ? t('fill.replaced') : '');
  render();
  flash(tf('fill.done', { range: range(from, to) }));
}

async function removeFill(from: string): Promise<void> {
  const f = S.fills.find(x => x.from === from); if (!f) return;
  S.fills = S.fills.filter(x => x !== f);
  if (!(await saveFills())) { msg(t('msg.savefail'), true); return; }
  msg(''); render();
  flash(tf('fill.removed', { range: range(f.from, f.to) }));
}

export function initFills(): void {
  const go = $('fillGo'); if (!go) return;
  go.onclick = () => { void addFill(); };
}
