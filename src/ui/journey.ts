// The Stretching Journey card (Guide page): things to be able to do, in levels for each body part, how far away you
// are, and the daily routine that gets each part to its next level. The routine is an ordinary stretch routine in the Routines
// card, made only from kit ticked in My Gym. It keeps itself up to date until you change it yourself.
import { JR_ALL, JR_PARTS, SX_SIDES, jrById, jrLevelOf, jrPart, type JrPart, type Milestone } from '../data/journey';
import { sxLibByKey } from '../data/library';
import { jrGoals, jrItems, jrLevel, jrMainArea, jrMins, jrPace, jrParts, jrPlan, jrStateOf, jrWeeks, type JrItem } from '../core/journey';
import { dnum, fmtDM, localDate } from '../core/dates';
import { S } from '../state/app';
import { stretchByKey } from '../state/persist';
import { addGap, saveJourney, setDone, setOff, setSkip, setWant } from '../state/journey';
import { deleteRoutine, newRoutineId, putRoutine, routineById, routineDays, saveRoutines } from '../state/routines';
import { MAX_ROUTINES, NAME_MAX, type RItem } from '../store/routines';
import { t, tf, tn } from '../i18n/index';
import { $, esc } from './dom';
import { sxFromLib, sxOwned } from './picker';
import { libAvailable, sameName, sxIsReps } from './shared';
import { drawDayRoutines, drawRoutines } from './routines';
import { drawMob } from './mobility';
import { jumpTo } from './layout';
import { showPage } from './nav';

const el = (id: string) => $(id) as HTMLElement;
/** Past this many minutes a day the card says to leave some body parts out. */
const LONG = 20;
const UPPER = ['neck', 'shoulders', 'wrists', 'back'];
/** Try a milestone again after this many days. */
const AGAIN = 14;
/** Check a finished milestone again after this many days: some of it goes within weeks of stopping. */
const CHECK = 60;
const WEEKDAYS: Record<number, string[][]> = {
  1: [['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']],
  2: [['mon', 'wed', 'fri'], ['tue', 'thu', 'sat']],
  3: [['mon', 'thu'], ['tue', 'fri'], ['wed', 'sat']],
};
/** The body part that is open, and the level of it being looked at. */
let openPart = '', view = 0, openId = 0, note = '', armed = false, armTimer: ReturnType<typeof setTimeout> | null = null;

const have = () => S.gym.have;
/** A stretch the person can do: they have its kit, and they haven't hidden it from their list. */
const can = (lib: string): boolean => { const l = sxLibByKey(lib); if (!l || !libAvailable(l, have())) return false; const own = sxOwned(l); return !(own && own.retired); };
const level = (p: JrPart) => jrLevel(p, S.journey, have());
const partName = (k: string) => t('jr.area.' + k);
const isOff = (p: JrPart) => S.journey.off.indexOf(p.key) >= 0;
const stateOf = (m: Milestone) => jrStateOf(m, S.journey, have());
const goals = () => jrGoals(S.journey, have());
const wanted = (): JrItem[] => jrItems(goals(), can);
const planKey = (parts: JrItem[][]) => JSON.stringify(parts.map(p => p.map(i => [i.lib, i.secs || 0, i.reps || 0, i.sets])));
const planned = (): JrItem[][] => { const g = goals(); return jrPlan(g, can, S.journey.parts || jrParts(g, can)); };
const minsList = (parts: JrItem[][]): string => { const m = parts.map(jrMins); return m.every(x => x === m[0]) ? String(m[0]) : m.slice(0, -1).join(', ') + ' ' + t('jr.and') + ' ' + m[m.length - 1]; };

// ---- the routine ----
const itemsSig = (ids: string[]) => JSON.stringify(ids.map(id => { const r = routineById('sx', id); return r ? r.items : null; }));
const madeLive = () => { const m = S.journey.made; return m && m.ids.every(id => routineById('sx', id)) ? m : null; };
/** The person changed what is in it, so it is theirs: it is only touched again when they ask. */
const edited = () => { const m = madeLive(); return !!m && itemsSig(m.ids) !== m.sig; };
function nameFor(parts: JrItem[][], i: number): string {
  if (parts.length === 1) return t('jr.rt');
  // named after its body part when it has only one, else after the half of the body most of it is for
  const areas = parts.map(p => { const a = jrMainArea(p); return p.every(x => x.area === a) ? partName(a) : t(UPPER.indexOf(a) >= 0 ? 'jr.upper' : 'jr.lower'); });
  const same = areas.filter(a => a === areas[i]).length > 1;
  return (tf('jr.rt.part', { part: areas[i].toLowerCase() }) + (same ? ' ' + areas.slice(0, i + 1).filter(a => a === areas[i]).length : '')).slice(0, NAME_MAX);
}
async function build(): Promise<boolean> {
  const items = wanted(); if (!items.length) return false;
  const parts = planned(), was = madeLive(), names: string[] = [];
  if (!was && S.routines.sx.length + parts.length > MAX_ROUTINES) { note = tf('jr.toomany', { n: MAX_ROUTINES }); return false; }
  const ids = parts.map((_, i) => (was && was.ids[i]) || '');
  for (let i = 0; i < parts.length; i++) {
    const list: RItem[] = [];
    for (const it of parts[i]) {
      const key = await sxFromLib(it.lib); if (!key) continue;
      const reps = sxIsReps(stretchByKey(key));   // the person's own version of it may be counted the other way
      list.push({ k: key, sets: it.sets, ...(reps ? it.reps ? { reps: it.reps } : {} : it.secs ? { secs: it.secs } : {}) });
    }
    const old = ids[i] ? routineById('sx', ids[i]) : null, id = ids[i] || newRoutineId(S.routines, i); ids[i] = id;
    let name = nameFor(parts, i);
    if (old && was && old.name !== was.names[i]) name = old.name;   // renamed by the person: their name stays
    for (let n = 2; S.routines.sx.some(r => r.id !== id && sameName(r.name, name)); n++) name = nameFor(parts, i).slice(0, NAME_MAX - 3) + ' ' + n;
    names.push(name);
    const days = old && was && was.ids.length === parts.length ? routineDays('sx', id) : WEEKDAYS[parts.length][i];
    putRoutine('sx', { id, name, items: list }, days);
  }
  if (was) was.ids.slice(parts.length).forEach(id => deleteRoutine('sx', id));
  S.journey.made = { ids, sig: itemsSig(ids), plan: planKey(parts), names };
  const ok = await saveRoutines(); await saveJourney();
  drawRoutines(); drawDayRoutines(); drawMob();
  return ok;
}
/** After a milestone, a choice or the kit changes: the routine follows by itself, unless the person has made it their own. */
async function follow(): Promise<void> {
  if (madeLive() && !edited() && wanted().length && planKey(planned()) !== S.journey.made!.plan) await build();
  else await saveJourney();
}
/** At the start: a routine made by an older version gets today's doses, unless the person made it their own. */
export async function journeyStarted(): Promise<void> { if (madeLive() && !edited() && wanted().length && planKey(planned()) !== S.journey.made!.plan) await build(); }
export async function journeyKitChanged(): Promise<void> { if (S.journey.made) await follow(); }
/** The routine is one the journey made, and a stretch in it is done one side at a time. */
export function journeySides(routineId: string | null, lib: string | null, sets: number): boolean {
  const m = S.journey.made; return !!(m && routineId && m.ids.indexOf(routineId) >= 0 && lib && SX_SIDES.has(lib) && sets % 2 === 0);
}

// ---- wording ----
const unit = (m: Milestone) => t('jr.u.' + m.unit);
function gapText(m: Milestone): string {
  const g = S.journey.gaps[m.id]; if (!g || !g.length) return '';
  const x = g[g.length - 1], u = unit(m), v = x.b == null ? x.a + u : tf('jr.lr', { a: x.a + u, b: x.b + u });
  const old = dnum(localDate()) - dnum(x.d) >= AGAIN;
  return tf(m.unit === 'cm' ? 'jr.togo' : 'jr.sofar', { v }) + (old ? ' · ' + tf('jr.again', { date: fmtDM(x.d) }) : '');
}
function status(m: Milestone): string {
  const s = stateOf(m);
  if (s === 'done') { const d = S.journey.done[m.id]; return tf(dnum(localDate()) - dnum(d) >= CHECK ? 'jr.done.check' : 'jr.done', { date: fmtDM(d) }); }
  if (s === 'skip') return t('jr.skipped');
  if (s === 'kit') return tf('jr.needs', { kit: m.kit!.split('|').map(k => t('eq.' + k).toLowerCase()).join(' ' + t('jr.or') + ' ') });
  return gapText(m) || t('jr.notyet');
}
function dose(it: JrItem): string {
  const side = SX_SIDES.has(it.lib), rounds = side ? it.sets / 2 : it.sets;
  return (it.reps ? tn('mob.repsn', it.reps) : tf('jr.secs', { n: it.secs })) + (side ? ' ' + t('jr.each') : '') + (rounds > 1 ? ' × ' + rounds : '');
}

/** 'about 6 to 12 weeks', in weeks, months or years, whichever reads best. */
function span([lo, hi]: [number, number]): string {
  const [u, by, step] = hi <= 12 ? ['weeks', 1, 1] : lo < 52 ? ['months', 52 / 12, 1] : ['years', 52, 0.5];
  const at = (w: number) => Math.max(step as number, Math.round(w / (by as number) / (step as number)) * (step as number)), a = at(lo), b = at(hi);
  return a === b ? tn('jr.t.' + u, b) : tf('jr.t.' + u + '.to', { a, b });
}
function paceHtml(m: Milestone): string {
  const p = m.unit === 'cm' && stateOf(m) !== 'done' ? jrPace(S.journey.gaps[m.id]) : null; if (!p) return '';
  return `<div class="${p.kind === 'stuck' ? 'jrcare' : 'jrline'}">${esc(p.kind === 'stuck' ? tf('jr.stuck', { n: p.weeks }) : tf('jr.pace', { t: span(p.weeks) }))}</div>`;
}

// ---- the card ----
function detail(m: Milestone): string {
  const s = stateOf(m), g = S.journey.gaps[m.id] || [], u = unit(m), last = g[g.length - 1], mine = jrLevelOf(m) === level(jrPart(m.area)!) && !isOff(jrPart(m.area)!);
  const box = (side: 'a' | 'b', label: string) => `<label class="jrin"><span>${esc(label)}</span><input type="number" min="0" max="3600" step="${m.unit === 'cm' ? 0.5 : 1}" inputmode="decimal" data-side="${side}" placeholder="${last ? (side === 'a' ? last.a : last.b ?? '') : ''}"><em>${esc(u.trim())}</em></label>`;
  const line = g.length > 1 ? `<div class="jrline">${esc(tf('jr.line', { list: g.slice(-5).map(x => x.b == null ? String(x.a) : x.a + '/' + x.b).join(' → '), u, date: fmtDM(g[Math.max(0, g.length - 5)].d) }))}</div>` : '';
  const measure = m.unit === 'yes' || s === 'done' ? '' : `<div class="jrmeasure"><div class="ctl-lbl">${esc(t('jr.g.' + m.id))}</div><div class="jrins">${m.each ? box('a', t('jr.left')) + box('b', t('jr.right')) : box('a', t('jr.now'))}<button type="button" class="collbtn" data-gap="${m.id}">${esc(t('btn.saveshort'))}</button></div>${line}${paceHtml(m)}</div>`;
  const items = jrItems([m], can);
  const ways = `<div class="jrways"><b>${esc(t('jr.ways'))}</b> ${items.length ? items.map(it => esc(t('sxlib.' + it.lib)) + ' <span>' + esc(dose(it)) + '</span>').join(' · ') : esc(t('jr.noways'))}</div>`;
  const inIt = S.journey.want.indexOf(m.id) >= 0;
  const btns = s === 'done' ? '' : `<div class="jrbtns">${s === 'open' && !mine ? `<button type="button" class="ghostbtn" data-want="${m.id}" aria-pressed="${inIt}">${esc(t(inIt ? 'jr.unwant' : 'jr.want'))}</button>` : ''}<button type="button" class="ghostbtn" data-skip="${m.id}">${esc(t(s === 'skip' ? 'jr.unskip' : 'jr.skip'))}</button></div>`;
  return `<div class="jrdetail"><div>${esc(t('jr.c.' + m.id))}</div>${m.care ? `<div class="jrcare">${esc(t('jr.care.' + m.care))}</div>` : ''}${measure}${ways}${btns}</div>`;
}
function rowHtml(m: Milestone): string {
  const s = stateOf(m), on = s === 'done', up = openId === m.id;
  return `<div class="jrrow ${s}" data-id="${m.id}"><button type="button" class="mobtick" data-tick="${m.id}" aria-pressed="${on}" aria-label="${esc(t(on ? 'jr.untick' : 'jr.tick'))}">✓</button>`
    + `<button type="button" class="jrname" data-open="${m.id}" aria-expanded="${up}">${esc(t('jr.m.' + m.id))}<span>${esc(status(m))}</span></button></div>${up ? detail(m) : ''}`;
}
function routineHtml(): string {
  const g = goals(), items = wanted(), made = madeLive(), extra = g.filter(m => jrLevelOf(m) !== level(jrPart(m.area)!) || isOff(jrPart(m.area)!)).length;
  const todo = JR_PARTS.filter(p => level(p) <= p.levels.length);
  if (!todo.length) return '';
  const chips = `<div class="ctl-lbl">${esc(t('jr.works'))}</div><div class="jrchips" role="group" aria-label="${esc(t('jr.works'))}">${todo.map(p => `<button type="button" class="mchip${isOff(p) ? '' : ' on'}" data-off="${p.key}" aria-pressed="${!isOff(p)}">${esc(partName(p.key))}</button>`).join('')}</div>`;
  if (!items.length) return `<div class="jrbox">${chips}<div class="sxnote">${esc(t('jr.nothing'))}</div></div>`;
  const auto = jrParts(g, can), parts = planned(), n = parts.length, outdated = made && planKey(parts) !== made.plan, long = Math.max(...parts.map(jrMins)) > LONG;
  const choice = auto > 1 || S.journey.parts > 1 ? `<div class="seg segwrap jrparts" role="group" aria-label="${esc(t('jr.parts'))}">${[1, 2].concat(auto > 2 || n > 2 ? [3] : []).map(k => `<button type="button" class="${k === n ? 'on' : ''}" data-parts="${k}">${esc(tf('jr.parts.' + k, { n: minsList(jrPlan(g, can, k)) }))}</button>`).join('')}</div><div class="sxnote">${esc(t(n > 1 ? 'jr.parts.slow' : 'jr.parts.full'))}</div>` : '';
  const kit = have().filter(k => items.some(i => sxLibByKey(i.lib)!.eq.indexOf(k) >= 0));
  const kitLine = `<div class="sxnote">${esc(kit.length ? tf('jr.kit', { list: kit.map(k => t('eq.' + k).toLowerCase()).join(', ') }) : t('jr.kit.none'))} <button type="button" class="jrlink" data-gym="1">${esc(t('jr.kit.change'))}</button></div>`;
  const what = made ? `<div class="jrmade"><b>${esc(made.ids.map(id => routineById('sx', id)!.name).join(' · '))}</b><span>${esc(edited() ? t('jr.yours') : tf(n > 1 ? 'jr.inlog.n' : 'jr.inlog', { n: minsList(parts) }))}</span></div>` : '';
  const go = !made ? `<button type="button" class="save jrgo" data-build="1">${esc(tf(n > 1 ? 'jr.make.n' : 'jr.make', { n: minsList(parts) }))}</button>`
    : (edited() && outdated ? `<button type="button" class="ghostbtn" data-build="1">${esc(tf('jr.update', { n: minsList(parts) }))}</button>` : '') + `<button type="button" class="ghostbtn" data-manage="1">${esc(t('jr.manage'))}</button>`;
  return `<div class="jrbox">${what}${chips}${long ? `<div class="sxnote jrlong">${esc(t('jr.long'))}</div>` : ''}${choice}${extra ? `<div class="sxnote">${esc(tn('jr.extra', extra))}</div>` : ''}<div class="jrbtns">${go}</div>${kitLine}</div>`;
}
/** One body part's level: how long it takes, and what there is to be able to do. */
function levelHtml(p: JrPart): string {
  const lv = level(p), of = p.levels.length, L = p.levels[view - 1], open = L.filter(m => stateOf(m) === 'open');
  const strip = of > 1 ? `<div class="jrlevels" role="group" aria-label="${esc(tf('jr.levels', { part: partName(p.key) }))}">${p.levels.map((l, i) => {
    const n = i + 1, past = l.every(m => stateOf(m) !== 'open');
    return `<button type="button" class="jrlv${n === view ? ' on' : ''}${past ? ' done' : ''}${n === lv ? ' now' : ''}" data-lv="${n}" aria-pressed="${n === view}" aria-label="${esc(tf('jr.lvname', { n, of }) + (past ? ', ' + t('jr.lvdone') : n === lv ? ', ' + t('jr.lvnow') : ''))}">${n}</button>`;
  }).join('')}</div>` : '';
  const tag = !open.length ? 'jr.lvdone' : view === lv ? 'jr.lvnow' : 'jr.lvlater';
  return `<div class="jrlevel">${strip}<div class="jrtitle"><b>${esc(tf('jr.lvname', { n: view, of }))}</b><span class="xtag still">${esc(t(tag))}</span></div>`
    + (open.length ? `<div class="jrtime">${esc(tf(Math.max(...L.map(m => m.hard)) >= 9 ? 'jr.time.top' : 'jr.time', { t: span(jrWeeks(p, view)), n: jrMins(jrItems(open, can)) }))}</div>` : '')
    + `<div class="jrlist">${L.map(rowHtml).join('')}</div>`
    + (open.length ? `<button type="button" class="addmove" id="jrAll">${esc(t(armed ? 'jr.all.again' : 'jr.all'))}</button>` : '') + '</div>';
}
function partHtml(p: JrPart): string {
  const lv = level(p), of = p.levels.length, up = openPart === p.key, end = lv > of, open = p.levels.flat().filter(m => stateOf(m) === 'open' && jrLevelOf(m) === lv);
  const say = end ? t(p.levels.flat().some(m => stateOf(m) === 'kit') ? 'jr.endkit' : 'jr.lvdone') : tf('jr.lvname', { n: lv, of }) + ' · ' + (isOff(p) ? t('jr.off') : tf('jr.every.min', { n: jrMins(jrItems(open, can)) }));
  return `<div class="jrpart${up ? ' up' : ''}"><button type="button" class="jrpname" data-part="${p.key}" aria-expanded="${up}"><b>${esc(partName(p.key))}</b><span>${esc(say)}</span><i class="jrbar" aria-hidden="true">${p.levels.map((l, i) => `<i class="${i + 1 < lv ? 'done' : i + 1 === lv ? 'now' : ''}"></i>`).join('')}</i></button>${up ? levelHtml(p) : ''}</div>`;
}
export function drawJourney(): void {
  if (!$('jrLevels')) return;
  el('jrHead').innerHTML = `<div class="jrnums"><div>${esc(tf('jr.total', { n: Object.keys(S.journey.done).length, of: JR_ALL.length }))}</div></div><div class="jrsay">${esc(t('jr.intro'))}</div><div class="jrmsg" id="jrMsg" role="status">${esc(note)}</div>`;
  el('jrRoutine').innerHTML = routineHtml();
  el('jrLevels').innerHTML = JR_PARTS.map(partHtml).join('');
  el('jrFoot').innerHTML = `<details class="why"${listOpen ? ' open' : ''} id="jrEvery"><summary>${esc(t('jr.every'))}</summary>${JR_PARTS.map(p => {
      const lv = level(p), of = p.levels.length;
      return `<button type="button" class="jrlvrow" data-goto="${p.key}"><b>${esc(partName(p.key))}</b><em>${esc(lv > of ? t('jr.lvdone') : lv === of ? tf('jr.last', { t: span(jrWeeks(p, of)) }) : tf('jr.span', { a: span(jrWeeks(p, lv)), b: span(jrWeeks(p, lv, of)) }))}</em></button>`;
    }).join('')}<div class="sxnote">${esc(t('jr.sum'))}</div></details>`
    + `<details class="why"${realOpen ? ' open' : ''} id="jrReal"><summary>${esc(t('jr.real.h'))}</summary><div class="sxnote">${t('jr.real.b')}</div></details>`
    + `<details class="why"${safeOpen ? ' open' : ''} id="jrSafe"><summary>${esc(t('jr.safe.h'))}</summary><div class="sxnote">${t('jr.safe.b')}</div></details>`;
  el('jrEvery').addEventListener('toggle', () => { listOpen = (el('jrEvery') as HTMLDetailsElement).open; });
  el('jrReal').addEventListener('toggle', () => { realOpen = (el('jrReal') as HTMLDetailsElement).open; });
  el('jrSafe').addEventListener('toggle', () => { safeOpen = (el('jrSafe') as HTMLDetailsElement).open; });
}
/** Opens a body part on the level it is at. */
function openAt(key: string): void { const p = jrPart(key); openPart = p ? key : ''; view = p ? Math.min(level(p), p.levels.length) : 0; openId = 0; note = ''; }
let safeOpen = false, listOpen = false, realOpen = false;
function disarm(): void { armed = false; if (armTimer) clearTimeout(armTimer); armTimer = null; }

/** Marks milestones of one body part, moves that part on when its level is finished, and brings the routine along. */
async function mark(ids: number[], act: (id: number) => void): Promise<void> {
  const p = jrPart(jrById(ids[0])!.area)!, was = level(p), had = madeLive() && !edited(); ids.forEach(act); note = '';
  const now = level(p);
  if (now > was) {
    openId = 0; view = Math.min(now, p.levels.length);
    note = now > p.levels.length ? tf(JR_PARTS.every(x => level(x) > x.levels.length) ? 'jr.finished' : 'jr.partdone', { part: partName(p.key) })
      : tf(had && !isOff(p) ? 'jr.next.made' : 'jr.next', { part: partName(p.key), was, n: now, of: p.levels.length });
  }
  await follow(); drawJourney();
}
async function saveGap(id: number, row: HTMLElement): Promise<void> {
  const m = jrById(id)!, val = (s: string) => { const i = row.querySelector<HTMLInputElement>(`input[data-side="${s}"]`); const n = i ? parseFloat(i.value) : NaN; return isNaN(n) || n < 0 || n > 3600 ? null : Math.round(n * 10) / 10; };
  const a = val('a'), b = m.each ? val('b') : undefined;
  if (a == null || b === null) { note = t(m.each ? 'jr.needboth' : 'jr.neednum'); drawJourney(); return; }
  addGap(id, a, b);
  if (m.unit === 'cm' && a === 0 && !b) { await mark([id], x => setDone(x, true)); return; }   // nothing left to go
  note = t('jr.saved'); await saveJourney(); drawJourney();
}
async function click(ev: Event): Promise<void> {
  const b = (ev.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'jrAll') {
    if (!armed) { armed = true; armTimer = setTimeout(() => { disarm(); drawJourney(); }, 4000); drawJourney(); el('jrAll').focus({ preventScroll: true }); return; }
    disarm(); await mark(jrPart(openPart)!.levels[view - 1].filter(m => stateOf(m) === 'open').map(m => m.id), id => setDone(id, true)); return;
  }
  disarm();
  if (d.part) { openAt(openPart === d.part ? '' : d.part); drawJourney(); refocus(`[data-part="${d.part}"]`); }
  else if (d.goto) { openAt(d.goto); drawJourney(); refocus(`[data-part="${d.goto}"]`); jumpTo(el('jrLevels').querySelector(`[data-part="${d.goto}"]`)); }
  else if (d.off) { const on = S.journey.off.indexOf(d.off) < 0; setOff(d.off, on); note = ''; await follow(); drawJourney(); refocus(`[data-off="${d.off}"]`); }
  else if (d.lv) { view = +d.lv; openId = 0; note = ''; drawJourney(); refocus(`.jrlv[data-lv="${d.lv}"]`); }
  else if (d.open) { openId = openId === +d.open ? 0 : +d.open; drawJourney(); refocus(`[data-open="${d.open}"]`); }
  else if (d.tick) { const id = +d.tick, on = !S.journey.done[id]; await mark([id], x => setDone(x, on)); refocus(`[data-tick="${id}"]`); }
  else if (d.skip) { const id = +d.skip, on = S.journey.skip.indexOf(id) < 0; await mark([id], x => setSkip(x, on)); refocus(`[data-open="${id}"]`); }
  else if (d.want) { const id = +d.want, on = S.journey.want.indexOf(id) < 0; setWant(id, on); note = t(on ? 'jr.wanted' : 'jr.unwanted'); await follow(); drawJourney(); refocus(`[data-want="${id}"]`); }
  else if (d.gap) await saveGap(+d.gap, b.closest('.jrdetail') as HTMLElement);
  else if (d.parts) { S.journey.parts = +d.parts; await follow(); drawJourney(); refocus(`[data-parts="${d.parts}"]`); }
  else if (d.build) { note = ''; const ok = await build(); if (ok) note = t('jr.built'); drawJourney(); refocus('[data-manage]'); }
  else if (d.manage) { showPage('workout'); (document.querySelector('#rtKind button[data-k="sx"]') as HTMLElement).click(); jumpTo($('cardRoutines')); }
  else if (d.gym) { showPage('gym'); jumpTo($('cardGym')); }
}
/** The card is drawn again after each tap: the keyboard stays where it was. */
function refocus(sel: string): void { const x = el('cardJourney').querySelector<HTMLElement>(sel); if (x) x.focus({ preventScroll: true }); }
/** After a backup is loaded: start again with every body part closed. */
export function journeyReset(): void { openPart = ''; view = 0; openId = 0; note = ''; disarm(); }
export function initJourney(): void {
  el('jrGo').onclick = () => { showPage('guide'); jumpTo($('cardJourney')); };
  el('cardJourney').addEventListener('click', ev => { void click(ev); }); }
