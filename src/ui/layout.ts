// Where every card sits: each page is split into tabs, one column on a phone and two on a computer. The cards
// themselves are drawn by their own files and are only moved here, never copied or left out. Styles: layout.css.
import { t, tn } from '../i18n/index';
import { V } from './view';
import { $ } from './dom';
import { render } from './nav';

/** One tab: its name (a text key), the cards in each column, and on a computer how the columns share the width. */
interface Tab { name: string; cols: string[][]; w?: string; kit?: number }
type Pages = Record<string, Tab[]>;
const one = (name: string, ...cards: string[]): Tab => ({ name, cols: [cards] });
const two = (name: string, w: string, a: string[], b: string[]): Tab => ({ name, w, cols: [a, b] });
/** Cards are named by their id, or by their heading's text key with underscores (as folded cards are saved). */
const PHONE: Pages = {
  body: [one('tab.log', 'cardBody', 'pair', 'stat_nutr'), one('tab.trends', 'chart_weight', 'chart_size'), one('tab.cal', 'calib_title'), one('tab.me', 'cardProfile')],
  workout: [one('tab.sets', 'cardLog', 'cardPlates'), one('tab.stretch', 'cardMob', 'cardSxTrend'), one('tab.cardio', 'cardCardio', 'cardCdTrend'),
    one('tab.progress', 'cardProg'), one('tab.strength', 'cardStr'), one('tab.plan', 'cardRoutines', 'cardColl')],
  guide: [one('tab.week', 'cardVol', 'cardSxWeek'), one('tab.rec', 'cardRec'), one('tab.muscle', 'cardBrowse'), one('tab.stretching', 'cardJourney'), one('tab.cardio', 'cardCdLib')],
  // My Gym is one card: each tab shows one group of kit
  gym: ['free', 'machine', 'station', 'small', 'cardio', 'stretch'].map((g, i) => ({ ...one('tab.gym.' + g, 'cardGym'), kit: i + 1 })),
  settings: [one('tab.app', 'tour', 'cardUpdate', 'cardInstall', 'cardDonate', 'appVer'), one('tab.backup', 'sync_title'), one('tab.look', 'cardTheme'), one('tab.numbers', 'cardMethods'), one('tab.about', 'cardAbout')],
  history: [one('', 'cardReview', 'cardHist')],
};
const WIDE: Pages = {
  body: [two('tab.log', '6fr 5fr', ['cardBody'], ['pair', 'stat_nutr', 'chart_weight']), one('tab.size', 'chart_size'), two('tab.calme', '1fr 1fr', ['calib_title'], ['cardProfile'])],
  workout: [two('tab.today', '6fr 5fr', ['cardLog'], ['cardMob', 'cardCardio', 'cardPlates']), two('tab.progress', '1fr 1fr', ['cardStr'], ['cardProg']),
    two('tab.sxcd', '1fr 1fr', ['cardSxTrend'], ['cardCdTrend']), two('tab.plan', '5fr 6fr', ['cardRoutines'], ['cardColl'])],
  guide: [two('tab.week', '1fr 1fr', ['cardVol'], ['cardRec']), one('tab.muscle', 'cardBrowse'), two('tab.stretching', '7fr 5fr', ['cardJourney'], ['cardSxWeek']), one('tab.cardio', 'cardCdLib')],
  gym: [one('', 'cardGym')],
  settings: [two('tab.appbackup', '1fr 1fr', ['tour', 'cardUpdate', 'cardInstall', 'cardDonate', 'appVer'], ['sync_title']), one('tab.look', 'cardTheme'), one('tab.numberslong', 'cardMethods'), one('tab.about', 'cardAbout')],
  history: [two('', '5fr 7fr', ['cardReview'], ['cardHist'])],
};
/** Lists longer than LONG start with SHOWN rows on a phone, and one button for the rest. */
const LONG = 14, SHOWN = 12;

const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
const el = (id: string) => $(id) as HTMLElement;
let wide = false;
const at: Record<string, number> = {};
const list = (pg: string) => (wide ? WIDE : PHONE)[pg];
const card = (name: string) => document.querySelector(`[data-c="${name}"]`) as HTMLElement;
const holds = (pg: string, name: string) => list(pg).findIndex(x => x.cols.some(c => c.indexOf(name) >= 0));

/** Shows the open tab of a page and puts its cards in their columns. */
export function drawTabs(pg: string): void {
  const p = el('pg-' + pg), cols = p && p.querySelector<HTMLElement>('.laycols'); if (!cols) return;
  const L = list(pg), i = Math.min(at[pg] || 0, L.length - 1), now = L[i], bar = p.querySelector('.subtabs') as HTMLElement;
  at[pg] = i; bar.hidden = L.length < 2;
  if (!bar.hidden) {
    // data-cards: which cards a tab holds, for the tests
    const html = L.map((x, j) => `<button type="button" class="${j === i ? 'on' : ''}" data-t="${j}" data-cards="${x.cols.flat().join(' ')}">${t(x.name)}</button>`).join('');
    if (bar.dataset.h !== html) { const had = bar.contains(document.activeElement); bar.dataset.h = html; bar.innerHTML = html; if (had) (bar.children[i] as HTMLElement).focus({ preventScroll: true }); }
  }
  if (pg === 'gym') el('gymWrap').dataset.g = String(now.kit || 0);
  const key = (wide ? 'w' : 'p') + i; if (cols.dataset.now === key) return;
  cols.dataset.now = key;
  cols.style.gridTemplateColumns = now.w ? now.w.replace(/(\d+)fr/g, 'minmax(0,$1fr)') : 'minmax(0,1fr)';
  p.querySelectorAll<HTMLElement>(':scope > [data-c], .laycol > [data-c]').forEach(c => { c.classList.add('layoff'); p.append(c); });
  cols.innerHTML = '';
  now.cols.forEach(names => { const col = mk('div', 'laycol'); names.forEach(n => { const c = card(n); c.classList.remove('layoff'); col.append(c); }); cols.append(col); });
}
/** Opens a tab. The page is drawn again, because charts need to know how wide they are. */
export function openTab(pg: string, i: number, top = true): void { at[pg] = i; drawTabs(pg); render(); if (top) window.scrollTo(0, 0); }
/** The first card of the open tab: how the place you were is remembered. */
export const tabCard = (pg: string): string => { const x = list(pg)[at[pg] || 0]; return x ? x.cols[0][0] + (x.kit ? ':' + x.kit : '') : ''; };
export function openTabWith(pg: string, name: string): void {
  if (!list(pg)) return;
  const [c, kit] = name.split(':'), i = kit && !wide ? +kit - 1 : holds(pg, c);
  if (i >= 0 && i < list(pg).length && i !== (at[pg] || 0)) openTab(pg, i, false);
}
/** Before the app points at something, or jumps to it: opens the tab it is on, and the fold it is in. */
export function reveal(node: Element | null): void {
  const p = node && node.closest('.page'); if (!p) return;
  let c = node!.closest<HTMLElement>('[data-c]'); if (!c) return;
  const outer = c.parentElement!.closest<HTMLElement>('[data-c]'); if (outer) c = outer;
  openTabWith(p.id.slice(3), c.dataset.c!);
  const d = node!.closest('details'); if (d) d.open = true;
}
export function jumpTo(node: Element | null, block: ScrollLogicalPosition = 'start'): void { if (!node) return; reveal(node); node.scrollIntoView({ behavior: 'smooth', block }); }

/** Pages sit along the bottom of a phone, by the thumb, and beside the title on a computer. */
function shape(): void { if (wide) document.querySelector('header')!.append(el('tabs')); else document.body.append(el('tabs')); }
/** How much room there is, counting the app's own text size: a computer with very large text gets the phone's layout. */
function measure(): boolean {
  const room = window.innerWidth / (parseFloat((document.documentElement.style as CSSStyleDeclaration & { zoom: string }).zoom) || 1), was = wide;
  wide = room >= 900;
  document.body.classList.toggle('wide', wide); document.body.classList.toggle('tight', room < 330);
  return wide !== was;
}
function resized(): void {
  const was = Object.fromEntries(Object.keys(PHONE).map(pg => [pg, tabCard(pg)]));
  if (!measure()) return;
  Object.keys(PHONE).forEach(pg => { const [c, kit] = was[pg].split(':'); at[pg] = Math.max(0, kit && !wide ? +kit - 1 : holds(pg, c)); drawTabs(pg); });
  shape(); render();
}

// ---- long explanations fold under a title that says what is inside; the words are unchanged ----
const open: Record<string, boolean> = {};
function why(node: Element | null, title: string, key: string): void {
  if (!node || node.closest('details.why')) return;
  const d = mk('details', 'why'), s = mk('summary'); s.textContent = title; node.before(d); d.append(s, node);
  if (open[key]) d.open = true;
  d.addEventListener('toggle', () => { open[key] = d.open; });
}
/** Folds again each time that part of the page is redrawn. */
const watch = (id: string, f: () => void) => { f(); new MutationObserver(f).observe(el(id), { childList: true }); };
function foldNotes(): void {
  why(document.querySelector('.fastnote'), t('why.fast'), 'fast');
  why(el('actHelp'), t('why.act'), 'act');
  document.querySelectorAll('.protown').forEach((n, i) => why(n, t(i ? 'why.ownprot' : 'why.owncal'), 'own' + i));
  watch('calibOut', () => why(document.querySelector('#calibOut .calib-meta'), t('why.cal'), 'cal'));
  watch('bmrOut', () => document.querySelectorAll('#bmrOut > .calib-meta, #bmrOut > .sxnote').forEach((n, i) => why(n, t('why.bmr'), 'bmr' + i)));
  watch('protOut', () => {
    const ns = [...document.querySelectorAll('#protOut > .calib-meta, #protOut > .sxnote')]; if (!ns.length) return;
    const g = mk('div'); ns[0].before(g); g.append(...ns); why(g, t('why.prot'), 'prot');
  });
  watch('volHelp', () => {   // one line stays out; the rest folds
    const h = el('volHelp'), br = h.querySelector('br'); if (!br || h.querySelector('.why')) return;
    const r = mk('div'); br.after(r); while (r.nextSibling) r.append(r.nextSibling); br.remove();
    if (r.firstChild && r.firstChild.nodeName === 'BR') r.firstChild.remove(); why(r, t('why.vol'), 'vol');
  });
  const m = document.querySelector('.methods')!, all = el('methAll');
  all.onclick = () => { const o = [...m.children].some(d => !(d as HTMLDetailsElement).open); [...m.children].forEach(d => { (d as HTMLDetailsElement).open = o; }); all.textContent = t(o ? 'lay.closeall' : 'lay.openall'); };
}

// ---- long lists on a phone ----
const full: Record<string, boolean> = {};
function short(id: string, key: string): void {
  const w = el(id), kids = [...w.children].filter(c => !c.classList.contains('listmore')), k = id + key, old = w.querySelector('.listmore');
  const cut = !wide && kids.length > LONG && !full[k];
  kids.forEach((c, i) => c.classList.toggle('layoff', cut && i >= SHOWN));
  if (!cut) { if (old) old.remove(); return; }
  if (old) return;
  const b = mk('button', 'addmove listmore'); b.type = 'button'; b.textContent = tn('lay.showall', kids.filter(c => c.classList.contains('librow')).length);
  b.onclick = () => { full[k] = true; short(id, key); }; w.append(b);
}
export function drawLists(): void { short('browseWrap', [V.guideMus, V.guideMode, V.guideEq, V.guideAll].join()); short('cdLibWrap', ''); }

/** Called once at start-up, before the cards get their fold buttons. */
export function initLayout(): void {
  document.querySelectorAll<HTMLElement>('.page > *').forEach(c => {
    if (c.dataset.c) return;
    const l = c.querySelector('.lbl');
    c.dataset.c = c.id || (c.classList.contains('tourrow') ? 'tour' : ((l && (l.getAttribute('data-i18n-html') || l.getAttribute('data-i18n'))) || '').replace(/\W/g, '_'));
  });
  measure();
  Object.keys(PHONE).forEach(pg => {
    const p = el('pg-' + pg), bar = mk('div', 'seg subtabs'); p.classList.add('lay');
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', t('lay.parts'));
    bar.onclick = ev => { const b = (ev.target as HTMLElement).closest<HTMLElement>('button'); if (b) openTab(pg, +b.dataset.t!); };
    p.prepend(bar, mk('div', 'laycols')); drawTabs(pg);
  });
  shape(); foldNotes();
  const row = el('dateRow'), all = el('weekAll');
  all.onclick = () => { const o = row.classList.toggle('whole'); all.textContent = t(o ? 'week.less' : 'week.all'); all.setAttribute('aria-expanded', String(o)); };
  window.addEventListener('resize', resized);
  new MutationObserver(resized).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });   // the text size changed
}
