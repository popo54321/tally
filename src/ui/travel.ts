// Travel plans (Routines card → Travel): from one date to another, a week of easier routines replaces the usual
// one, which is left untouched and simply comes back afterwards. Also the note on the Workout Sets card while
// a plan runs on the date being logged.
import { DAY_KEYS } from '../core/dates';
import { S } from '../state/app';
import { AWAY_ID, KINDS, NAME_MAX, emptyWeek, type Away, type Kind } from '../store/routines';
import { activeAway, routineById, saveRoutines, setViewDate } from '../state/routines';
import { t, tf } from '../i18n/index';
import { $, esc, flash } from './dom';
import { dayShort } from './shared';

type Pick = { kind: Kind; id: string; days: Set<string> };
type Draft = { id: string; name: string; from: string; to: string; picks: Pick[]; isNew: boolean };
let draft: Draft | null = null;
let poolOpen = false, delArmed = false, delTimer: ReturnType<typeof setTimeout> | null = null;
/** Called after a save, to redraw the log and the Routines card (set by routines.ts). */
let after: () => void = () => {};
export const onTravelSaved = (fn: () => void) => { after = fn; };

const el = <T extends HTMLElement = HTMLElement>(id: string) => $(id) as T;
const fmt = (d: string) => { const x = new Date(d + 'T12:00:00'); return isNaN(+x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
const nextDay = (d: string) => new Date(Date.parse(d + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
const today = () => { const x = new Date(); return new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const kindWord = (k: Kind) => t(k === 'lift' ? 'away.k.lift' : k === 'sx' ? 'away.k.sx' : 'away.k.cd');
const msg = (m: string, err?: boolean) => { const b = el('awMsg'); b.textContent = m; b.classList.toggle('err', !!err); };
/** Travel plans a routine is part of (for the Routines list). */
export const plansUsing = (kind: Kind, id: string): Away[] => S.routines.away.filter(a => DAY_KEYS.some(d => (a.week[kind][d] || []).indexOf(id) >= 0));

// ---- the list ----
export function drawTravel(): void {
  el('awList').style.display = draft ? 'none' : '';
  el('awForm').style.display = draft ? '' : 'none';
  if (draft) { drawForm(); return; }
  const now = today();
  el('awRows').innerHTML = S.routines.away.length ? S.routines.away.map(a => {
    const state = now < a.from ? t('away.upcoming') : now > a.to ? t('away.ended') : t('away.now');
    const names = KINDS.flatMap(k => pickList(a, k).map(p => (routineById(k, p.id) || { name: '?' }).name));
    return `<div class="rtrow${now > a.to ? ' awold' : ''}"><div class="rtnm">${esc(a.name)}<span>${esc(tf('away.range', { from: fmt(a.from), to: fmt(a.to) }))} · ${esc(state)}</span>`
      + `<span class="rtpeek">${esc(names.length ? names.join(', ') : t('away.rest'))}</span></div>`
      + `<button type="button" class="collbtn" data-awedit="${esc(a.id)}">${esc(t('btn.edit'))}</button></div>`;
  }).join('') : '';
}
/** The routines of one kind in a plan, each with the weekdays it is on. */
function pickList(a: { week: Away['week'] }, k: Kind): Pick[] {
  const out: Pick[] = [];
  DAY_KEYS.forEach(d => (a.week[k][d] || []).forEach(id => { let p = out.find(x => x.id === id); if (!p) { p = { kind: k, id, days: new Set() }; out.push(p); } p.days.add(d); }));
  return out;
}

// ---- the editor ----
export function openTravel(id: string | null): void {
  const a = id ? S.routines.away.find(x => x.id === id) || null : null;
  const start = today();
  draft = a ? { id: a.id, name: a.name, from: a.from, to: a.to, picks: KINDS.flatMap(k => pickList(a, k)), isNew: false }
    : { id: 't_' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: '', from: start, to: new Date(Date.parse(start + 'T12:00:00Z') + 13 * 864e5).toISOString().slice(0, 10), picks: [], isNew: true };
  poolOpen = !a; resetDel(); msg('');
  el<HTMLInputElement>('awName').value = draft.name;
  el<HTMLInputElement>('awFrom').value = draft.from;
  el<HTMLInputElement>('awTo').value = draft.to;
  drawTravel();
  if (!a) el('awName').focus();
}
function closeTravel(): void { draft = null; resetDel(); msg(''); drawTravel(); }
function resetDel(): void { delArmed = false; if (delTimer) clearTimeout(delTimer); const b = $('awDelete'); if (b) b.textContent = t('btn.remove'); }

function drawForm(): void {
  const d = draft!;
  el('awFormTitle').textContent = t(d.isNew ? 'away.new' : 'away.edit');
  el('awDelete').style.display = d.isNew ? 'none' : '';
  el('awItems').innerHTML = d.picks.length ? d.picks.map((p, i) => {
    const r = routineById(p.kind, p.id);
    return `<div class="rtitem awitem" data-i="${i}"><div class="rtmain"><span class="rtinm">${esc(r ? r.name : '?')} <span class="rtkind">${esc(kindWord(p.kind))}</span></span>`
      + `<div class="muschips awdays">${DAY_KEYS.map(k => `<button type="button" class="mchip${p.days.has(k) ? ' on' : ''}" data-d="${k}" aria-pressed="${p.days.has(k)}">${esc(dayShort(k))}</button>`).join('')}</div></div>`
      + `<button type="button" class="rtrm" aria-label="${esc(t('btn.remove'))}">✕</button></div>`;
  }).join('') : `<div class="sxnote">${esc(t('away.none'))}</div>`;
  el('awItems').querySelectorAll<HTMLElement>('.awitem').forEach(row => {
    const p = d.picks[+row.dataset.i!];
    (row.querySelector('.rtrm') as HTMLElement).onclick = () => { d.picks.splice(+row.dataset.i!, 1); drawForm(); };
    row.querySelectorAll<HTMLButtonElement>('.awdays button').forEach(b => b.onclick = () => { const k = b.dataset.d!; if (p.days.has(k)) p.days.delete(k); else p.days.add(k); drawForm(); });
  });
  el('awAddBtn').textContent = t(poolOpen ? 'rt.adddone' : 'away.add');
  const pool = el('awPool');
  pool.style.display = poolOpen ? '' : 'none';
  if (poolOpen) {
    const groups = KINDS.map(k => ({ k, list: S.routines[k].filter(r => !d.picks.some(p => p.kind === k && p.id === r.id)) })).filter(g => g.list.length);
    pool.innerHTML = groups.length ? groups.map(g => `<div class="ctl-lbl">${esc(t(g.k === 'lift' ? 'rt.tab.lift' : g.k === 'sx' ? 'rt.tab.sx' : 'rt.tab.cd'))}</div><div class="muschips">`
        + g.list.map(r => `<button type="button" class="mchip" data-k="${g.k}" data-id="${esc(r.id)}">+ ${esc(r.name)}</button>`).join('') + '</div>').join('')
      : `<div class="sxnote">${esc(t(KINDS.some(k => S.routines[k].length) ? 'away.allin' : 'away.noroutines'))}</div>`;
    pool.querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => { d.picks.push({ kind: b.dataset.k as Kind, id: b.dataset.id!, days: new Set(DAY_KEYS) }); drawForm(); });
  }
}

async function save(): Promise<void> {
  const d = draft!;
  const name = el<HTMLInputElement>('awName').value.trim().slice(0, NAME_MAX);
  const from = el<HTMLInputElement>('awFrom').value, to = el<HTMLInputElement>('awTo').value;
  if (!name) { msg(t('away.needname'), true); el('awName').focus(); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) { msg(t('away.needdates'), true); return; }
  if (from > to) { msg(t('away.order'), true); return; }
  const clash = S.routines.away.find(a => a.id !== d.id && from <= a.to && a.from <= to);
  if (clash) { msg(tf('away.clash', { name: clash.name, from: fmt(clash.from), to: fmt(clash.to) }), true); return; }
  if (!AWAY_ID.test(d.id)) d.id = 't_' + Date.now().toString(36);
  const week = emptyWeek();
  d.picks.forEach(p => DAY_KEYS.forEach(k => { if (p.days.has(k)) (week[p.kind][k] || (week[p.kind][k] = [])).push(p.id); }));
  const plan: Away = { id: d.id, name, from, to, week };
  const i = S.routines.away.findIndex(a => a.id === d.id);
  if (i >= 0) S.routines.away[i] = plan; else S.routines.away.push(plan);
  S.routines.away.sort((p, q) => p.from.localeCompare(q.from));
  refreshView();
  const ok = await saveRoutines();
  if (!ok) { msg(t('msg.savefail'), true); return; }
  draft = null; resetDel(); msg('');
  after();
  flash(tf(d.isNew ? 'away.saved.new' : 'away.saved', { name }));
}
async function remove(): Promise<void> {
  const d = draft!; if (d.isNew) return;
  if (!delArmed) {
    delArmed = true; el('awDelete').textContent = t('btn.tapagain');
    msg(t('away.del.warn'), true);
    delTimer = setTimeout(resetDel, 4000); return;
  }
  const a = S.routines.away.find(x => x.id === d.id);
  S.routines.away = S.routines.away.filter(x => x.id !== d.id);
  refreshView();
  await saveRoutines();
  draft = null; resetDel(); msg('');
  after();
  if (a) flash(tf('away.deleted', { name: a.name }));
}
/** Works the plan out again for the date being logged (a plan may now cover it, or no longer). */
const refreshView = () => { const f = $('fDate') as HTMLInputElement | null; if (f && f.value) setViewDate(f.value); };

// ---- the note on the Workout Sets card ----
export function drawAwayNote(): void {
  const box = $('awayNote'); if (!box) return;
  const a = activeAway();
  if (!a) { box.style.display = 'none'; return; }
  box.style.display = '';
  ($('awayNoteText') as HTMLElement).textContent = tf('away.note', { name: a.name, to: fmt(a.to), back: fmt(nextDay(a.to)) });
}

export function initTravel(): void {
  el('awNew').onclick = () => openTravel(null);
  el('awRows').onclick = ev => { const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-awedit]'); if (b) openTravel(b.dataset.awedit!); };
  el('awCancel').onclick = closeTravel;
  el('awSave').onclick = () => { void save(); };
  el('awDelete').onclick = () => { void remove(); };
  el('awAddBtn').onclick = () => { poolOpen = !poolOpen; drawForm(); };
}
/** Opens the Travel tab from the note on the Workout Sets card. */
export function travelPlanFor(): string | null { const a = activeAway(); return a ? a.id : null; }
