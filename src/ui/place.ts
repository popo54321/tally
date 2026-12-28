// Where you were: the open page, its tab, and how far down it was. After a restart (Android closing the app, a tapped
// timer alert) Tally opens there again instead of on the Body page.
import { loadPlace, savePlace } from '../state/persist';
import { PAGES, showPage } from './nav';
import { V } from './view';
import { openTabWith, tabCard } from './layout';

/** Away longer than this, Tally opens on the Body page as usual. */
export const PLACE_HOURS = 2;
let ready = false;
function keep(): void { if (ready) void savePlace({ page: V.curPage, tab: tabCard(V.curPage), y: Math.round(window.scrollY), at: Date.now() }); }

/** Goes back to the kept place, then starts keeping it. Called once the first page is drawn. */
export async function initPlace(): Promise<void> {
  const p = await loadPlace() as { page?: unknown; tab?: unknown; y?: unknown; at?: unknown } | null;
  if (p && typeof p.at === 'number' && Date.now() - p.at < PLACE_HOURS * 3600e3 && typeof p.page === 'string' && PAGES.includes(p.page)) {
    showPage(p.page);
    if (typeof p.tab === 'string') openTabWith(p.page, p.tab);
    if (typeof p.y === 'number' && p.y > 0) window.scrollTo(0, p.y);
  }
  ready = true;
  let wait: ReturnType<typeof setTimeout> | null = null;
  const soon = () => { if (wait) clearTimeout(wait); wait = setTimeout(keep, 200); };
  window.addEventListener('scroll', soon, { passive: true });
  document.addEventListener('click', soon);
  document.addEventListener('input', soon);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
}
