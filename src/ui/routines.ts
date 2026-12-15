// Routines card (Workout page): named routines of movements, of stretches, or of cardio, each kind on its
// own tab. A routine is put on weekdays; every routine on a weekday shows up together in that day's log.
// Also the "Routines" row on the Workout sets card: what the selected session has, add or take off one.
import { DAY_KEYS, localDate } from '../core/dates';
import { PROG_METHODS, CYCLE_MAX, cycleWeek, startFor, type ProgMethod } from '../core/progression';
import { S } from '../state/app';
import { exByKey, stretchByKey, cardioByKey, activeStretches, activeCardio } from '../state/persist';
import { ITEM_FIELDS, KINDS, NAME_MAX, MAX_ITEMS, type Kind, type Routine, type RItem } from '../store/routines';
import { PLAN_SETS_DEF } from '../store/schema';
import { activeAway, addToDay, dayRoutines, deleteRoutine, newRoutineId, putRoutine, removeFromDay, routineById, routineDays, saveRoutines } from '../state/routines';
import { drawAwayNote, drawTravel, initTravel, onTravelSaved, openTravel, plansUsing, travelPlanFor } from './travel';
import { t, tf, tn } from '../i18n/index';
import { $, esc, flash } from './dom';
import { byName, dayName, dayShort, sameName, sxIsReps } from './shared';
import { render } from './nav';
import { buildExForm } from './workout-log';
import { drawMob } from './mobility';
import { drawCardio } from './cardio';

type Draft = { kind: Kind; id: string; name: string; items: RItem[]; days: Set<string>; isNew: boolean; prog: ProgMethod; weeks: number; wk: number };
let kind: Kind | 'away' = 'lift';   // 'away': the Travel tab (travel.ts)
let draft: Draft | null = null;
let delArmed = false, delTimer: ReturnType<typeof setTimeout> | null = null;
let addOpen = false;

const el = <T extends HTMLElement = HTMLElement>(id: string) => $(id) as T;
const nameOf = (k: Kind, key: string): string => { const x = k === 'lift' ? exByKey(key) : k === 'sx' ? stretchByKey(key) : cardioByKey(key); return x ? x.name : key; };
const hiddenOf = (k: Kind, key: string): boolean => { const x = k === 'lift' ? exByKey(key) : k === 'sx' ? stretchByKey(key) : cardioByKey(key); return !x || !!x.retired; };
const pool = (k: Kind) => (k === 'lift' ? S.catalogue.filter(x => !x.retired) : k === 'sx' ? activeStretches() : activeCardio()) as { key: string; name: string }[];
const dayList = (days: string[]) => days.length === 7 ? t('rt.everyday') : days.map(d => dayShort(d)).join(', ');
const supersetCount = (r: Routine) => { let n = 0; r.items.forEach((it, i) => { if (it.link && !(i > 0 && r.items[i - 1].link)) n++; }); return n; };
const msg = (m: string, err?: boolean) => { const b = el('rtMsg'); b.textContent = m; b.classList.toggle('err', !!err); };

/** Name for routines made from the old weekday pins: the day ('Monday'), the days ('Sun + Thu'), or 'Every day'. */
export const routineNameFor = (days: string[]) => days.length === 7 ? t('rt.everyday') : days.length === 1 ? dayName(days[0]) : days.map(d => dayShort(d)).join(' + ');

// ---- the card ----
export function drawRoutines(): void {
  const wrap = el('rtWrap'); if (!wrap) return;
  el('rtKind').querySelectorAll<HTMLButtonElement>('button').forEach(b => b.classList.toggle('on', b.dataset.k === kind));
  el('awWrap').style.display = kind === 'away' ? '' : 'none';
  if (kind === 'away') { el('rtList').style.display = 'none'; el('rtForm').style.display = 'none'; drawTravel(); return; }
  el('rtList').style.display = draft ? 'none' : '';
  el('rtForm').style.display = draft ? '' : 'none';
  if (draft) { drawForm(); return; }
  const rk: Kind = kind, list = S.routines[rk];
  el('rtRows').innerHTML = list.length ? list.map(r => {
    const days = routineDays(rk, r.id), ss = rk === 'lift' ? supersetCount(r) : 0;
    const bits = [tn(rk === 'lift' ? 'rt.nlift' : rk === 'sx' ? 'rt.nsx' : 'rt.ncd', r.items.length)];
    if (ss) bits.push(tn('rt.nss', ss));
    const trips = plansUsing(rk, r.id);
    bits.push(days.length ? dayList(days) : trips.length ? t('away.only') : t('rt.nodays'));
    if (trips.length) bits.push(tf('away.inplan', { name: trips.map(a => a.name).join(', ') }));
    const peek = r.items.slice(0, 4).map(it => nameOf(rk, it.k)).join(', ') + (r.items.length > 4 ? ' …' : '');
    return `<div class="rtrow"><div class="rtnm">${esc(r.name)}<span>${esc(bits.join(' · '))}</span><span class="rtpeek">${esc(peek)}</span></div>`
      + `<button type="button" class="collbtn" data-rtedit="${esc(r.id)}">${esc(t('btn.edit'))}</button></div>`;
  }).join('') : `<div class="sxnote">${esc(t(kind === 'lift' ? 'rt.empty.lift' : kind === 'sx' ? 'rt.empty.sx' : 'rt.empty.cd'))}</div>`;
  el('rtNew').textContent = t(kind === 'lift' ? 'rt.new.lift' : kind === 'sx' ? 'rt.new.sx' : 'rt.new.cd');
}

function openForm(k: Kind, id: string | null): void {
  const r = id ? routineById(k, id) : null;
  kind = k;
  const cw = r ? cycleWeek(r, localDate()) : null;
  draft = r ? { kind: k, id: r.id, name: r.name, items: JSON.parse(JSON.stringify(r.items)), days: new Set(routineDays(k, r.id)), isNew: false,
      prog: r.prog || 'double', weeks: r.weeks || 0, wk: cw ? cw.week : 1 }
    : { kind: k, id: newRoutineId(), name: '', items: [], days: new Set(), isNew: true, prog: 'double', weeks: 0, wk: 1 };
  resetDel(); msg(''); addOpen = !r;
  el<HTMLInputElement>('rtName').value = draft.name;
  el<HTMLInputElement>('rtSearch').value = '';
  drawRoutines();
  if (!r) el('rtName').focus();
}
function closeForm(): void { draft = null; resetDel(); msg(''); drawRoutines(); }
function resetDel(): void { delArmed = false; if (delTimer) clearTimeout(delTimer); const b = $('rtDelete'); if (b) b.textContent = t('btn.remove'); }

/** The per-item fields: movements their planned sets; stretches hold time (or reps) and sets; cardio minutes and sets.
 *  Blank means the item's own setting, shown in grey. */
function itemFields(k: Kind, it: RItem): string {
  const box = (f: 'sets' | 'secs' | 'reps' | 'mins', ph: number | string, unit: string, aria: string) => {
    const [lo, hi] = ITEM_FIELDS[k][f];
    return `<label class="rtf"><input type="number" min="${lo}" max="${hi}" inputmode="numeric" data-f="${f}" value="${it[f] ?? ''}" placeholder="${ph}" aria-label="${esc(aria)}"><span>${esc(unit)}</span></label>`;
  };
  const x = (inner: string) => `<span class="rtfx"><span class="rtx">×</span>${inner}</span>`;   // '× sets' wraps as one
  if (k === 'lift') return box('sets', PLAN_SETS_DEF, t('rt.setsu'), t('rt.sets'));
  if (k === 'sx') {
    const s = stretchByKey(it.k), reps = sxIsReps(s);
    return (reps ? box('reps', (s && s.reps) || '', t('unit.reps'), t('rt.cfg.reps')) : box('secs', (s && s.secs) || '', 's', t('rt.cfg.secs')))
      + x(box('sets', (s && s.sets) || 1, t('rt.setsu'), t('rt.sets')));
  }
  const c = cardioByKey(it.k);
  return box('mins', (c && c.mins) || '', t('unit.min'), t('rt.cfg.mins')) + x(box('sets', (c && c.sets) || 1, t('rt.setsu'), t('rt.sets')));
}
function drawForm(): void {
  const d = draft!; const lift = d.kind === 'lift';
  el('rtFormTitle').textContent = t(d.isNew ? (lift ? 'rt.new.lift' : d.kind === 'sx' ? 'rt.new.sx' : 'rt.new.cd') : 'rt.edit');
  el('rtDelete').style.display = d.isNew ? 'none' : '';
  el('rtItems').innerHTML = d.items.length ? d.items.map((it, i) => {
    const last = i === d.items.length - 1, inSS = it.link || (i > 0 && d.items[i - 1].link);
    const row = `<div class="rtitem${inSS ? ' ss' : ''}${it.link ? ' ssnext' : ''}" data-i="${i}">`
      + `<span class="rtn">${i + 1}</span><div class="rtmain"><span class="rtinm">${esc(nameOf(d.kind, it.k))}${hiddenOf(d.kind, it.k) ? ' <span class="xtag">' + esc(t('coll.hidden')) + '</span>' : ''}</span>`
      + `<div class="rtcfg">${itemFields(d.kind, it)}</div></div>`
      + `<button type="button" class="rtmv" data-mv="-1"${i === 0 ? ' disabled' : ''} aria-label="${esc(t('rt.up'))}">↑</button>`
      + `<button type="button" class="rtmv" data-mv="1"${last ? ' disabled' : ''} aria-label="${esc(t('rt.down'))}">↓</button>`
      + `<button type="button" class="rtrm" aria-label="${esc(t('btn.remove'))}">✕</button></div>`;
    const link = (lift && !last) ? `<button type="button" class="rtlink${it.link ? ' on' : ''}" data-link="${i}" aria-pressed="${!!it.link}">${esc(t(it.link ? 'rt.linked' : 'rt.link'))}</button>` : '';
    return row + link;
  }).join('') + (lift ? '' : `<div class="sxnote rtcfgnote">${esc(t(d.kind === 'sx' ? 'rt.cfg.hint.sx' : 'rt.cfg.hint.cd'))}</div>`)
    : `<div class="sxnote">${esc(t('rt.noitems'))}</div>`;
  el('rtItems').querySelectorAll<HTMLElement>('.rtitem').forEach(row => {
    const i = +row.dataset.i!;
    row.querySelectorAll<HTMLButtonElement>('.rtmv').forEach(b => b.onclick = () => move(i, +b.dataset.mv!));
    (row.querySelector('.rtrm') as HTMLElement).onclick = () => { d.items.splice(i, 1); if (d.items.length) delete d.items[d.items.length - 1].link; drawForm(); };
    row.querySelectorAll<HTMLInputElement>('input[data-f]').forEach(inp => inp.oninput = () => {
      const f = inp.dataset.f as 'sets' | 'secs' | 'reps' | 'mins', [lo, hi] = ITEM_FIELDS[d.kind][f], n = parseInt(inp.value, 10);
      if (n >= lo && n <= hi) d.items[i][f] = n; else delete d.items[i][f];
    });
  });
  el('rtItems').querySelectorAll<HTMLButtonElement>('.rtlink').forEach(b => b.onclick = () => {
    const i = +b.dataset.link!; if (d.items[i].link) delete d.items[i].link; else d.items[i].link = true; drawForm();
  });
  el('rtAddBtn').textContent = t(addOpen ? 'rt.adddone' : (lift ? 'rt.add.lift' : d.kind === 'sx' ? 'rt.add.sx' : 'rt.add.cd'));
  el('rtAddBox').style.display = addOpen ? '' : 'none';
  if (addOpen) drawAdd();
  el('rtDays').innerHTML = DAY_KEYS.map(k => `<button type="button" class="mchip${d.days.has(k) ? ' on' : ''}" data-d="${k}" aria-pressed="${d.days.has(k)}">${esc(dayShort(k))}</button>`).join('');
  el('rtDays').querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => { const k = b.dataset.d!; if (d.days.has(k)) d.days.delete(k); else d.days.add(k); drawForm(); });
  drawProgForm();
}
/** Progression method and deload cycle: movement routines only. */
function drawProgForm(): void {
  const d = draft!, box = el('rtProg');
  box.style.display = d.kind === 'lift' ? '' : 'none';
  if (d.kind !== 'lift') return;
  const opt = (v: string | number, label: string, on: boolean) => `<option value="${v}"${on ? ' selected' : ''}>${esc(label)}</option>`;
  el('rtMethod').innerHTML = PROG_METHODS.map(m => opt(m, t('prog.m.' + m), d.prog === m)).join('');
  el('rtMethodNote').textContent = t('prog.m.' + d.prog + '.note') + (d.prog === 'wave' && !d.weeks ? ' ' + t('prog.m.wave.need') : '');
  el('rtWeeks').innerHTML = opt(0, t('rt.cyc.off'), !d.weeks) + Array.from({ length: CYCLE_MAX }, (_, i) => opt(i + 1, tn('rt.cyc.after', i + 1), d.weeks === i + 1)).join('');
  el('rtWkBox').style.display = d.weeks ? '' : 'none';
  if (d.wk > d.weeks + 1) d.wk = 1;
  el('rtWeekNow').innerHTML = Array.from({ length: d.weeks + 1 }, (_, i) => opt(i + 1, i === d.weeks ? tf('rt.cyc.wkdl', { n: i + 1 }) : String(i + 1), d.wk === i + 1)).join('');
  el('rtCycNote').textContent = d.weeks ? tf('rt.cyc.note', { n: d.weeks, dl: d.weeks + 1 }) : t('rt.cyc.offnote');
}
function drawAdd(): void {
  const d = draft!, q = el<HTMLInputElement>('rtSearch').value.trim().toLowerCase(), have = new Set(d.items.map(it => it.k));
  const cands = pool(d.kind).filter(x => !have.has(x.key) && (!q || x.name.toLowerCase().indexOf(q) >= 0)).sort((a, b) => byName(a.name, b.name)).slice(0, 80);
  el('rtPool').innerHTML = cands.length ? cands.map(x => `<button type="button" class="mchip" data-k="${esc(x.key)}">+ ${esc(x.name)}</button>`).join('')
    : `<div class="sxnote">${esc(q ? tf('nomatch', { q }) : t(d.kind === 'lift' ? 'rt.pool.none.lift' : 'rt.pool.none'))}</div>`;
  el('rtPool').querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => {
    if (d.items.length >= MAX_ITEMS) { msg(tf('rt.toomany', { n: MAX_ITEMS }), true); return; }
    d.items.push({ k: b.dataset.k! }); drawForm();
  });
}
function move(i: number, by: number): void {
  const d = draft!, j = i + by; if (j < 0 || j >= d.items.length) return;
  const [x] = d.items.splice(i, 1); d.items.splice(j, 0, x);
  if (d.items.length) delete d.items[d.items.length - 1].link;
  drawForm();
}
async function save(): Promise<void> {
  const d = draft!; const name = el<HTMLInputElement>('rtName').value.trim().slice(0, NAME_MAX);
  if (!name) { msg(t('rt.needname'), true); el('rtName').focus(); return; }
  if (!d.items.length) { msg(t('rt.needitems'), true); return; }
  const clash = S.routines[d.kind].find(r => r.id !== d.id && sameName(r.name, name));
  if (clash) { msg(tf('rt.clash', { name }), true); return; }
  const cyc = d.kind === 'lift' ? { prog: d.prog, weeks: d.weeks || undefined, start: d.weeks ? startFor(localDate(), d.wk) : undefined } : {};
  putRoutine(d.kind, { id: d.id, name, items: d.items, ...cyc }, [...d.days]);
  const ok = await saveRoutines();
  if (!ok) { msg(t('msg.savefail'), true); return; }
  draft = null; resetDel(); msg('');
  refreshLog(); render();
  flash(tf(d.isNew ? 'rt.saved.new' : 'rt.saved', { name }));
}
async function remove(): Promise<void> {
  const d = draft!; if (d.isNew) return;
  if (!delArmed) {
    delArmed = true; el('rtDelete').textContent = t('btn.tapagain');
    msg(tf('rt.del.warn', { name: d.name || el<HTMLInputElement>('rtName').value }), true);
    delTimer = setTimeout(resetDel, 4000); return;
  }
  const r = routineById(d.kind, d.id);
  deleteRoutine(d.kind, d.id); await saveRoutines();
  draft = null; resetDel(); msg('');
  refreshLog(); render();
  flash(tf('rt.deleted', { name: r ? r.name : '' }));
}
/** Redraws the parts of today's log that the plan feeds. */
function refreshLog(): void {
  buildExForm(S.entries.find(e => e.date === el<HTMLInputElement>('fDate').value), el<HTMLSelectElement>('fDay').value);
  drawMob(); drawCardio(); drawDayRoutines();
}

// ---- "Routines" row on the Workout sets card ----
let dayAddOpen = false;
export function drawDayRoutines(): void {
  const box = $('dayRt'); if (!box) return;
  drawAwayNote();
  const head = box.querySelector('.ctl-lbl'); if (head) head.textContent = t(activeAway() ? 'away.dayhead' : 'rt.dayhead');
  const day = el<HTMLSelectElement>('fDay').value || 'mon';
  const on = KINDS.flatMap(k => dayRoutines(day, k).map(r => ({ k, r })));
  const tag = (k: Kind) => k === 'lift' ? '' : ` <span class="rtkind">${esc(t(k === 'sx' ? 'rt.kind.sx' : 'rt.kind.cd'))}</span>`;
  el('dayRtList').innerHTML = (on.length ? on.map(({ k, r }) => `<span class="rtchip">${esc(r.name)}${tag(k)}<button type="button" data-rk="${k}" data-rid="${esc(r.id)}" aria-label="${esc(tf('rt.takeoff', { name: r.name, day: dayName(day) }))}">✕</button></span>`).join('')
    : `<span class="rtnone">${esc(tf('rt.dayempty', { day: dayName(day) }))}</span>`);
  el('dayRtList').querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => { void takeOff(b.dataset.rk as Kind, b.dataset.rid!, day); });
  drawDayCycles(day);
  el('dayRtAdd').textContent = t(dayAddOpen ? 'rt.adddone' : 'rt.addtoday');
  el('dayRtAdd').setAttribute('aria-expanded', String(dayAddOpen));
  const pick = el('dayRtPick'); pick.style.display = dayAddOpen ? '' : 'none';
  if (!dayAddOpen) return;
  const groups = KINDS.map(k => ({ k, list: S.routines[k].filter(r => (S.routines.week[k][day] || []).indexOf(r.id) < 0) })).filter(g => g.list.length);
  pick.innerHTML = groups.length ? groups.map(g => `<div class="ctl-lbl">${esc(t(g.k === 'lift' ? 'rt.tab.lift' : g.k === 'sx' ? 'rt.tab.sx' : 'rt.tab.cd'))}</div><div class="muschips">`
      + g.list.map(r => `<button type="button" class="mchip" data-rk="${g.k}" data-rid="${esc(r.id)}">+ ${esc(r.name)}</button>`).join('') + '</div>').join('')
    : `<div class="sxnote">${esc(t(KINDS.some(k => S.routines[k].length) ? 'rt.allon' : 'rt.none'))}</div>`;
  pick.querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => { void putOn(b.dataset.rk as Kind, b.dataset.rid!, day); });
}
/** Where each of the day's movement routines with a deload cycle is, on the date being logged, with a way to set it. */
function drawDayCycles(day: string): void {
  const box = $('dayRtCyc'); if (!box) return;
  const date = el<HTMLInputElement>('fDate').value || localDate();
  box.innerHTML = dayRoutines(day, 'lift').map(r => {
    const cw = cycleWeek(r, date); if (!cw) return '';
    const opts = Array.from({ length: cw.of }, (_, i) => `<option value="${i + 1}"${i + 1 === cw.week ? ' selected' : ''}>${esc(i + 1 === cw.of ? tf('rt.cyc.wkdl', { n: i + 1 }) : tf('rt.cyc.wk', { n: i + 1 }))}</option>`).join('');
    return `<div class="cycline"><span><b>${esc(r.name)}</b> · ${esc(tf('rt.cyc.line', { wk: cw.week, of: cw.of }))}${cw.deload ? ` · <span class="dl">${esc(t('rt.cyc.deload'))}</span>` : ''}</span>`
      + `<select data-cyc="${esc(r.id)}" aria-label="${esc(tf('rt.cyc.set', { name: r.name }))}">${opts}</select></div>`;
  }).join('');
}
/** Sets which week of its cycle a routine is in on the date being logged (for people already part-way through). */
async function setWeek(id: string, week: number): Promise<void> {
  const r = routineById('lift', id); if (!r || !r.weeks) return;
  const date = el<HTMLInputElement>('fDate').value || localDate();
  r.start = startFor(date, week);
  if (!(await saveRoutines())) { flash(t('msg.savefail')); return; }
  refreshLog(); render();
  flash(tf('rt.cyc.saved', { name: r.name, wk: week }));
}
async function putOn(k: Kind, id: string, day: string): Promise<void> {
  const r = routineById(k, id); if (!r) return;
  if (!addToDay(k, id, day)) return;
  await saveRoutines(); refreshLog(); render();
  flash(tf('rt.puton', { name: r.name, day: dayName(day) }));
}
async function takeOff(k: Kind, id: string, day: string): Promise<void> {
  const r = routineById(k, id);
  removeFromDay(k, id, day); await saveRoutines(); refreshLog(); render();
  if (r) flash(tf('rt.tookoff', { name: r.name, day: dayName(day) }));
}

export function initRoutines(): void {
  el('rtKind').querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => { if (draft) return; kind = b.dataset.k as Kind; drawRoutines(); });
  el('rtNew').onclick = () => openForm(kind as Kind, null);
  el('rtRows').onclick = ev => { const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-rtedit]'); if (b) openForm(kind as Kind, b.dataset.rtedit!); };
  el('rtCancel').onclick = closeForm;
  el('rtSave').onclick = () => { void save(); };
  el('rtDelete').onclick = () => { void remove(); };
  el('rtName').oninput = () => { if (draft) draft.name = el<HTMLInputElement>('rtName').value; };
  el('rtAddBtn').onclick = () => { addOpen = !addOpen; drawForm(); if (addOpen) el('rtSearch').focus(); };
  el('rtSearch').oninput = drawAdd;
  el<HTMLSelectElement>('rtMethod').onchange = () => { if (draft) { draft.prog = el<HTMLSelectElement>('rtMethod').value as ProgMethod; drawProgForm(); } };
  el<HTMLSelectElement>('rtWeeks').onchange = () => { if (draft) { draft.weeks = +el<HTMLSelectElement>('rtWeeks').value || 0; drawProgForm(); } };
  el<HTMLSelectElement>('rtWeekNow').onchange = () => { if (draft) draft.wk = +el<HTMLSelectElement>('rtWeekNow').value || 1; };
  el('dayRtCyc').onchange = ev => { const s = (ev.target as HTMLElement).closest<HTMLSelectElement>('select[data-cyc]'); if (s) void setWeek(s.dataset.cyc!, +s.value); };
  el('dayRtAdd').onclick = () => { dayAddOpen = !dayAddOpen; drawDayRoutines(); };
  el('dayRtManage').onclick = () => { const c = $('cardRoutines'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  initTravel();
  onTravelSaved(() => { refreshLog(); render(); drawRoutines(); });
  el('awayEdit').onclick = () => { if (draft) return; kind = 'away'; openTravel(travelPlanFor()); drawRoutines(); const c = $('cardRoutines'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
}
