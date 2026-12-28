// The new layout. The cards, controls and wording are the app's own; this only decides where each one sits.
(function () {
  const $ = id => document.getElementById(id), mk = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  // How much room there is, counting the app's own text size: a computer with very large text gets the phone's layout.
  const room = () => innerWidth / (parseFloat(document.documentElement.style.zoom) || 1), wide = { matches: false, then: null };
  const look = () => { const r = room(), w = r >= 900; document.body.classList.toggle('wide', w); document.body.classList.toggle('tight', r < 330); if (w !== wide.matches) { wide.matches = w; if (wide.then) wide.then(); } };
  look(); addEventListener('resize', look); new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });

  // Every card has a name: its id, or the text key of its heading for the few without one.
  document.querySelectorAll('.page > *').forEach(c => { const l = c.querySelector('.lbl'); c.dataset.c = c.id || (c.classList.contains('tourrow') ? 'tour' : (l.getAttribute('data-i18n-html') || l.getAttribute('data-i18n')).replace(/\W/g, '_')); });

  // Which cards each tab holds. One list of columns per tab: the phone always has one column.
  const TABS = {
    body: { phone: [['Log', [['cardBody', 'pair', 'stat_nutr']]], ['Trends', [['chart_weight', 'chart_size']]], ['Calories', [['calib_title']]], ['Protein & me', [['cardProfile']]]],
      wide: [['Log', [['cardBody'], ['pair', 'stat_nutr', 'chart_weight']], '6fr 5fr'], ['Body size', [['chart_size']], '1fr'], ['Calories & protein', [['calib_title'], ['cardProfile']], '1fr 1fr']] },
    workout: { phone: [['Sets', [['cardLog', 'cardPlates']]], ['Stretch', [['cardMob', 'cardSxTrend']]], ['Cardio', [['cardCardio', 'cardCdTrend']]], ['Progress', [['cardProg']]], ['Strength', [['cardStr']]], ['Plan', [['cardRoutines', 'cardColl']]]],
      wide: [['Today', [['cardLog'], ['cardMob', 'cardCardio', 'cardPlates']], '6fr 5fr'], ['Progress', [['cardStr'], ['cardProg']], '1fr 1fr'], ['Stretch and cardio', [['cardSxTrend'], ['cardCdTrend']], '1fr 1fr'], ['Plan', [['cardRoutines'], ['cardColl']], '5fr 6fr']] },
    guide: { phone: [['This week', [['cardVol', 'cardSxWeek']]], ['Suggested', [['cardRec']]], ['By muscle', [['cardBrowse']]], ['Cardio', [['cardCdLib']]]],
      wide: [['This week', [['cardVol'], ['cardSxWeek', 'cardRec']], '1fr 1fr'], ['By muscle', [['cardBrowse']], '1fr'], ['Cardio', [['cardCdLib']], '1fr']] },
    settings: { phone: [['App', [['tour', 'cardUpdate', 'cardInstall', 'cardDonate', 'appVer']]], ['Backup', [['sync_title']]], ['Look', [['cardTheme']]], ['Numbers', [['cardMethods']]], ['About', [['cardAbout']]]],
      wide: [['App and backup', [['tour', 'cardUpdate', 'cardInstall', 'cardDonate', 'appVer'], ['sync_title']], '1fr 1fr'], ['Look', [['cardTheme']], '1fr'], ['Where the numbers come from', [['cardMethods']], '1fr'], ['About', [['cardAbout']], '1fr']] },
    gym: { phone: ['Weights', 'Machines', 'Benches', 'Small kit', 'Cardio'].map((n, i) => [n, [['cardGym']], null, i + 1]), wide: [[null, [['cardGym']], '1fr']] },
    history: { phone: [[null, [['cardReview', 'cardHist']]]], wide: [[null, [['cardReview'], ['cardHist']], '5fr 7fr']] },
  };
  const card = n => document.querySelector(`[data-c="${n}"]`);
  // Bodyweight and body fat are two short cards: they share a row.
  const pair = mk('div', 'pair'); pair.dataset.c = 'pair'; card('stat_bw').before(pair); pair.append(card('stat_bw'), card('bfCard'));

  const at = {}; let app = null;
  const list = pg => TABS[pg][wide.matches ? 'wide' : 'phone'];
  const holds = (pg, name) => list(pg).findIndex(t => t[1].some(c => c.includes(name)));
  Object.keys(TABS).forEach(pg => {
    const p = $('pg-' + pg); p.classList.add('lay');
    p.prepend(mk('div', 'laycols')); p.prepend(mk('div', 'seg subtabs')); p.querySelector('.subtabs').setAttribute('aria-label', 'Parts of this page');
  });
  function draw(pg) {
    const p = $('pg-' + pg), L = list(pg), i = Math.min(at[pg] || 0, L.length - 1), bar = p.querySelector('.subtabs'), cols = p.querySelector('.laycols');
    at[pg] = i; bar.hidden = L.length < 2;
    bar.innerHTML = L.length < 2 ? '' : L.map((t, j) => `<button type="button" class="${j === i ? 'on' : ''}" data-t="${j}">${t[0]}</button>`).join('');
    const now = L[i][1]; cols.style.gridTemplateColumns = wide.matches ? L[i][2].replace(/(\d+)fr/g, 'minmax(0,$1fr)') : 'minmax(0,1fr)';
    const kept = [...p.querySelectorAll('[data-c]')].filter(c => c.parentElement === p || c.parentElement.classList.contains('laycol'));
    kept.forEach(c => { c.classList.add('layoff'); p.append(c); });
    if (pg === 'gym') $('gymWrap').dataset.g = L[i][3] || 0;   // My Gym is one card: on the phone each tab shows one group of kit
    cols.innerHTML = '';
    now.forEach(names => { const col = mk('div', 'laycol'); names.forEach(n => { const c = card(n); c.classList.remove('layoff'); col.append(c); }); cols.append(col); });
  }
  function go(pg, i, top) { at[pg] = i; draw(pg); if (app) app.render(); if (top) window.scrollTo(0, 0); }
  document.addEventListener('click', ev => { const b = ev.target.closest('.subtabs button'); if (b) go(b.closest('.page').id.slice(3), +b.dataset.t, true); });
  // Anything in the app that jumps to a card opens the tab it is on first.
  window.tallyReveal = el => {
    const p = el && el.closest('.page'); if (!p) return; let c = el.closest('[data-c]'); if (!c) return; if (c.parentElement.dataset.c) c = c.parentElement;
    const pg = p.id.slice(3), i = holds(pg, c.dataset.c); if (i >= 0 && i !== at[pg]) go(pg, i, false);
    const d = el.closest('details.why'); if (d) d.open = true;
  };
  const jump = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (o) { window.tallyReveal(this); return jump.call(this, o); };

  // The top of every page: title, places, day and week.
  const row = mk('div', 'daterow'); $('sched').before(row); row.append($('dayBar'), $('sched'));
  const line = mk('div', 'weekline', '<span id="weekNames"></span><button type="button" class="weekbtn" id="weekAll" aria-expanded="false"></button>'); row.append(line);
  // Heading notes sit on their own line now, so the dot that joined them to the heading goes.
  const dots = () => document.querySelectorAll('.lbl .sub-note').forEach(n => { const f = n.firstChild; if (f && f.nodeType === 3 && /^\s*·\s*/.test(f.data)) f.data = f.data.replace(/^\s*·\s*/, ''); });
  let whole = false;
  $('weekAll').onclick = () => { whole = !whole; week(); };
  function week() {
    row.classList.toggle('whole', whole); $('weekAll').textContent = whole ? 'Less ▴' : 'Whole week ▾'; $('weekAll').setAttribute('aria-expanded', String(whole));
    if (!app) return; dots();
    document.querySelectorAll('#sched .day').forEach(d => {
      const k = d.dataset.day, n = app.sessionEx(k).length;
      if (!d.querySelector('.nm')) { const nm = mk('span', 'nm'); while (d.childNodes.length > 1) nm.append(d.childNodes[1]); d.append(nm, mk('span', 'ct', n ? n + (n === 1 ? ' lift' : ' lifts') : 'rest')); }
      d.classList.toggle('picked', k === $('fDay').value);
    });
    const k = $('fDay').value, names = k ? app.sessionEx(k).map(x => { const e = app.exByKey(x); return e ? e.name : x; }) : [];
    if (k) $('weekNames').textContent = app.dayLabel(k).split(' · ')[0] + ': ' + (names.length ? names.join(', ') : 'rest, no lifts');
  }
  new MutationObserver(week).observe($('sched'), { childList: true });
  document.addEventListener('click', () => setTimeout(week, 0)); $('fDay').addEventListener('change', () => setTimeout(week, 0));

  function shape() {   // phone: places along the bottom. Computer: places beside the title.
    const h = document.querySelector('header');
    if (wide.matches) h.append($('tabs')); else document.body.append($('tabs'));
  }

  // Long explanations fold under a title that says what is inside. The words are unchanged.
  const open = {};
  function why(node, title, key) {
    if (!node || node.closest('details.why')) return; const d = mk('details', 'why'), s = mk('summary'); s.textContent = title; node.before(d); d.append(s, node);
    if (open[key]) d.open = true; d.addEventListener('toggle', () => { open[key] = d.open; });
  }
  const watch = (id, f) => { f(); new MutationObserver(f).observe($(id), { childList: true }); };
  why(document.querySelector('.fastnote'), 'How a fasting day counts', 'fast');
  why($('actHelp'), 'What counts as an hour, and how hard is hard', 'act');
  document.querySelectorAll('.protown').forEach((n, i) => why(n, i ? 'Have your own protein target?' : 'Have your own calorie target?', 'own' + i));
  watch('calibOut', () => why(document.querySelector('#calibOut .calib-meta'), 'How this was worked out', 'cal'));
  watch('bmrOut', () => document.querySelectorAll('#bmrOut > .calib-meta, #bmrOut > .sxnote').forEach((n, i) => why(n, 'How the starting estimate works', 'bmr' + i)));
  watch('protOut', () => { const ns = [...document.querySelectorAll('#protOut > .calib-meta, #protOut > .sxnote')]; if (ns.length) { const g = mk('div'); ns[0].before(g); g.append(...ns); why(g, 'Why this number', 'prot'); } });
  watch('volHelp', () => { const h = $('volHelp'), br = h.querySelector('br'); if (!br || h.querySelector('.why')) return; const r = mk('div'); br.after(r); while (r.nextSibling) r.append(r.nextSibling); br.remove(); if (r.firstChild.tagName === 'BR') r.firstChild.remove(); why(r, 'What to count, and what the bars mean', 'vol'); });
  // Where the numbers come from: one line for each, opened one at a time or all together.
  const M = document.querySelector('.methods');
  M.querySelectorAll('.method').forEach((m, i) => { const d = mk('details', 'method'), s = mk('summary', 'm-h'); s.append(...m.querySelector('.m-h').childNodes); d.append(s, m.querySelector('.m-b')); m.replaceWith(d); });
  const all = mk('button', 'ghostbtn openall', 'Open all'); all.type = 'button'; M.before(all);
  all.onclick = () => { const o = [...M.children].some(d => !d.open); [...M.children].forEach(d => { d.open = o; }); all.textContent = o ? 'Close all' : 'Open all'; };

  // One row for the session's three buttons, one for the rest timer.
  $('dayRt').querySelector('.dayrtbtns').append($('copyDayBtn')); document.querySelector('.copyrow').remove();

  shape(); Object.keys(TABS).forEach(draw);
  // Turning a tablet or resizing a window keeps the card you were on.
  wide.then = () => {
    const was = wide.matches;
    Object.keys(TABS).forEach(pg => { const old = TABS[pg][was ? 'phone' : 'wide'][at[pg]]; at[pg] = Math.max(0, holds(pg, old[1][0][0])); });
    shape(); Object.keys(TABS).forEach(draw); if (app) app.render();
  };

  // Long lists on the phone start with 12 and one button for the rest.
  const full = {};
  function short(id, key) {
    const w = $(id), kids = [...w.children].filter(c => !c.classList.contains('listmore')), k = id + key(), old = w.querySelector('.listmore');
    const cut = !wide.matches && kids.length > 14 && !full[k]; kids.forEach((c, i) => c.classList.toggle('layoff', cut && i >= 12));
    if (!cut) { if (old) old.remove(); return; } if (old) return;
    const b = mk('button', 'addmove listmore', 'Show all ' + kids.filter(c => c.classList.contains('librow')).length); b.type = 'button'; b.onclick = () => { full[k] = true; short(id, key); }; w.append(b);
  }
  const lists = () => { if (!app) return; short('browseWrap', () => [app.V.guideMus, app.V.guideMode, app.V.guideEq, app.V.guideAll].join()); short('cdLibWrap', () => ''); };
  ['browseWrap', 'cdLibWrap'].forEach(id => new MutationObserver(lists).observe($(id), { childList: true }));

  window.tallyLayout = a => { app = a; week(); };
})();
