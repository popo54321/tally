// Checks where things sit (11.0): every control and every line of text of the version before the tabs is still
// there, every button in every tab can be pressed without an error or anything running off the screen, pages are
// short, jumps open the right tab, and it fits every width and text size.
//   node tests/layout.mjs [inventory|press|flow]   (all three without a word)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, chromium, openApp, openTabOf, fixture } from './harness.mjs';
import { start } from './serve.mjs';

const only = process.argv[2];
const PAGES = ['body', 'workout', 'guide', 'gym', 'settings', 'history'], SIZES = { phone: { width: 390, height: 844 }, computer: { width: 1360, height: 900 } };
const SEEN = { 'tally:aboutSeen:v1': '1', 'tally:tourSeen:v1': '1' };
const PEOPLE = { 'with data': { ...fixture('full-male'), ...SEEN }, 'new person': SEEN };
let fails = 0; const ok = (c, w) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) fails++; };
const { server, url } = await start(), browser = await chromium.launch();
const tabs = (p, g) => p.locator(`#pg-${g} .subtabs button`);

/** Everything on screen: controls by what they are, and lines of text, each with the page it is on. */
const grab = () => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const norm = x => x.replace(/Show \d+ older/, 'Show older').replace(/\d+ of \d+ ticked/, 'n ticked').replace(/of the \d+ exercises/, 'of the n exercises').replace(/you can do \d+/, 'you can do n').replace(/\d+ exercises$/, 'n exercises').replace(/\b(10\.5|11\.\d+(\.\d+)?)\b/, 'v').replace(/^Stretches · \d+$/, 'Stretches · n').replace(/\s+/g, ' ').replace(/^\s*·\s*/, '').trim(), ctl = [], txt = [];
  const skip = '.subtabs,#cardJourney,#jrGo,.gymitem[data-eq^=yoga]';
  document.querySelectorAll('.wrap,body>#tabs').forEach(r => {
    r.querySelectorAll('button,input,select,textarea,a,summary,[data-day]').forEach(e => {
      if (!vis(e) || e.closest(skip) || e.matches('.why>summary,.method>summary,.openall,.listmore,#weekAll')) return;
      const d = Object.entries(e.dataset).filter(([k]) => !/^i18n/.test(k)).map(([k, v]) => k + '=' + (/^r_/.test(v) ? 'routine' : v)).join('&');
      const host = e.closest('[data-chart]')?.dataset.chart || (e.closest('.chartseg') ? e.closest('.card').querySelector('svg').id : '');
      ctl.push([e.tagName, /^in_/.test(e.id) ? '' : e.id, d, host, e.dataset.fold || e.matches('[data-day]') ? '' : norm(e.textContent).slice(0, 60), e.closest('.mobrow')?.dataset.k || '', e.closest('.page')?.id || 'top'].join('|'));
    });
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
    while (n = w.nextNode()) { const pe = n.parentElement; if (!pe || !vis(pe) || pe.closest('option,script,style,.weekline,.ct,.why>summary,.openall,.listmore,' + skip)) continue; const x = norm(n.data); if (x && !/^[▾▸·.\s]+$/.test(x)) txt.push((pe.closest('.page')?.id || 'top') + '|' + x); }
  });
  return { ctl, txt, h: document.documentElement.scrollHeight };
};
const openAll = () => { document.querySelectorAll('details').forEach(d => { d.open = true; }); document.querySelectorAll('.listmore').forEach(x => x.click()); const w = document.getElementById('weekAll'); if (w && w.offsetHeight && w.getAttribute('aria-expanded') === 'false') w.click(); };
async function everything(target, vp, store) {
  const o = await openApp(browser, url, target, { store, viewport: vp }), p = o.page, C = new Set(), T = new Set(), long = {};
  for (const g of PAGES) {
    await p.click(`#tabs button[data-pg="${g}"]`);
    if (g === 'history' && target === 'new') for (let i = 0; i < 40 && await p.locator('#histMore').isVisible(); i++) { if (!i) long.history = await p.evaluate(() => document.documentElement.scrollHeight); if (await p.locator('#histBody tr').count() >= 60) break; await p.locator('#histMore').click(); }
    const n = await tabs(p, g).count();
    if (!long[g]) for (let i = 0; i < Math.max(1, n); i++) { if (n) await tabs(p, g).nth(i).click(); await p.waitForTimeout(60); long[g] = Math.max(long[g] || 0, await p.evaluate(() => document.documentElement.scrollHeight)); }
    for (let i = 0; i < Math.max(1, n); i++) {
      if (n) await tabs(p, g).nth(i).click(); await p.waitForTimeout(60);
      await p.evaluate(openAll); await p.waitForTimeout(80); const r = await p.evaluate(grab); await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = false; })); r.ctl.forEach(x => C.add(x)); r.txt.forEach(x => T.add(x));
    }
  }
  ok(!o.errors.length, `${target}: no page errors` + (o.errors.length ? ': ' + o.errors.join(' | ') : '')); await o.ctx.close(); return { C, T, long };
}
async function inventory() {
  // the version before the tabs is an earlier commit once the baseline has moved on: this compares only while it is the baseline
  const b = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/baseline.json'), 'utf8'));
  if (b.version !== '10.5') { console.log(`     inventory: skipped, the baseline is ${b.version} (the comparison was with 10.5)`); return; }
  await Promise.all(Object.entries(SIZES).flatMap(([vn, vp]) => Object.entries(PEOPLE).map(async ([who, store]) => {
    const [a, n] = await Promise.all([everything('base', vp, store), everything('new', vp, store)]);
    // 11.3: Copy for your AI moved from Settings to History on purpose, so look for it there
    for (const k of ['C', 'T']) a[k] = new Set([...a[k]].map(x => /Copy for your AI/.test(x) ? x.replace('pg-settings', 'pg-history') : x));
    const mc = [...a.C].filter(x => !n.C.has(x)), mt = [...a.T].filter(x => !n.T.has(x)).filter(x => !/Cardio and mobility kit/.test(x));
    ok(!mc.length && !mt.length, `${vn}, ${who}: all ${a.C.size} controls and ${a.T.size} lines of text of 10.5 are there` + (mc.length || mt.length ? ` (missing: ${mc.concat(mt).slice(0, 12).join(' / ')})` : ''));
    if (who === 'with data') { console.log(`     ${vn}, longest page before and now: ` + PAGES.map(g => `${g} ${a.long[g]} -> ${n.long[g]}`).join(', ')); ok(PAGES.every(g => n.long[g] <= (vn === 'phone' ? 844 * 4 : 900 * 2.5)), `${vn}: no page is longer than ${vn === 'phone' ? 'four' : 'two and a half'} screens`); }
  })));
}

/** Presses everything on one page, starting over when a press leaves it changed. */
async function pressPage(vn, who, g) {
  const o = await openApp(browser, url, 'new', { store: PEOPLE[who], viewport: SIZES[vn] }), p = o.page; p.on('dialog', d => d.dismiss()); p.on('popup', x => x.close());
  await p.click(`#tabs button[data-pg="${g}"]`); const n = Math.max(1, await tabs(p, g).count()); let total = 0; const bad = [];
  for (let t = 0; t < n; t++) {
    const r = await p.evaluate(async ({ g, t }) => {
      const Z = ms => new Promise(r => setTimeout(r, ms)), vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, pg = document.getElementById('pg-' + g), tab = () => pg.querySelectorAll('.subtabs button')[t];
      const back = () => { document.querySelectorAll('.shwrap.show .sh-x,#dpWrap.show #dpCancel').forEach(x => x.click()); document.getElementById('tourSkip')?.click(); if (!pg.classList.contains('on')) document.querySelector(`#tabs [data-pg="${g}"]`).click(); const s = tab(); if (s && !s.classList.contains('on')) s.click(); };
      back(); await Z(20); const key = b => b.id || [b.className.replace(/ (on|done|part)\b/g, ''), ...Object.entries(b.dataset).flat(), b.textContent.trim().slice(0, 40)].join('|');
      const seen = new Set(), out = { n: 0, bad: [] }; let guard = 0;
      while (guard++ < 700) {
        const b = [...pg.querySelectorAll('button,summary,select')].find(b => vis(b) && !b.disabled && !b.closest('.subtabs') && !seen.has(key(b))); if (!b) break; const k = key(b); seen.add(k);
        if (b.matches('.del,#updCheck,#fileBtn,#backupBtn')) continue;
        if (b.tagName === 'SELECT') { if (b.options.length > 1) { b.selectedIndex = b.options.length - 1; b.dispatchEvent(new Event('change', { bubbles: true })); } } else b.click();
        out.n++; await Z(2);
        document.querySelectorAll('.shwrap.show,.dpwrap.show').forEach(d => { const x = d.querySelector('.sh,.dp').getBoundingClientRect(); if (x.right > innerWidth + 1 || x.bottom > innerHeight + 1 || x.left < -1) out.bad.push('off screen: ' + d.id); });
        if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push('page wider than the screen after ' + k);
        if (b.matches('.foldbtn')) { await Z(15); b.click(); await Z(15); } back();
      }
      pg.querySelectorAll('.card').forEach(c => { if (!vis(c)) return; const R = c.getBoundingClientRect().right; c.querySelectorAll('button,input,select,.val,.cs-val,.lbl').forEach(x => { if (vis(x) && !x.closest('.tablescroll') && x.getBoundingClientRect().right > R + 1) out.bad.push('cut off: ' + key(x).slice(0, 50)); }); });
      return out;
    }, { g, t });
    total += r.n; bad.push(...r.bad);
  }
  bad.push(...o.errors); await o.ctx.close(); return { total, bad };
}
async function press() {
  for (const vn of Object.keys(SIZES)) for (const who of Object.keys(PEOPLE)) {
    const rs = await Promise.all(PAGES.map(g => pressPage(vn, who, g))), bad = [...new Set(rs.flatMap(r => r.bad))];
    ok(!bad.length, `${vn}, ${who}: pressed ${rs.reduce((s, r) => s + r.total, 0)} buttons in every tab, nothing broke or ran off the screen` + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));
  }
}

async function flow() {
  const on = (p, g) => p.locator(`#pg-${g} .subtabs .on`).innerText();
  for (const [vn, vp] of Object.entries(SIZES)) {
    const o = await openApp(browser, url, 'new', { store: PEOPLE['with data'], viewport: vp }), p = o.page, ph = vn === 'phone';
    await p.click('#tabs button[data-pg="workout"]'); await p.click('#dayRtManage'); await p.waitForTimeout(300); ok(await on(p, 'workout') === 'Plan' && await p.locator('#rtNew').isVisible(), `${vn}: Make or edit routines opens the Plan tab`);
    await p.click('#tabs button[data-pg="guide"]'); await p.click('.volname'); await p.waitForTimeout(300); ok(await on(p, 'guide') === 'By muscle', `${vn}: tapping a muscle opens By muscle`);
    await p.click('#tabs button[data-pg="history"]'); await p.click('#aiBtn'); await p.waitForTimeout(150);
    ok(await p.locator('#cardReview #aiMsg').isVisible() && /^Report ready/.test(await p.locator('#aiMsg').innerText()) && /TRAINING REPORT[^]*RAW DATA/.test(await p.locator('#cardReview #aiBox').inputValue()) && await p.locator('#syncMsg').textContent() === '' && await p.locator('#aiBtn').count() === 1, `${vn}: Copy for your AI is under This Week, and its report and message show there`);
    ok((await p.locator('#aiBtn').boundingBox()).y < (await p.locator('#revGrid').boundingBox()).y, `${vn}: and it sits above the week’s numbers`);
    await p.click('#tabs button[data-pg="workout"]'); await p.click('#restStart'); await p.waitForTimeout(150); const bar = await p.locator('#restBar').boundingBox(), nav = await p.locator('#tabs').boundingBox(); ok(!ph || bar.y + bar.height <= nav.y + 2, `${vn}: the rest timer sits clear of the pages bar`); await p.click('#restStop');
    await p.locator('#sched .day').nth(3).click(); ok(await p.locator('#fDay').inputValue() === 'wed' && (!ph || /^Wednesday: Back squat/.test(await p.locator('#weekNames').innerText())), `${vn}: a day in the week picks the session` + (ph ? ', and its lifts show underneath' : ''));
    await openTabOf(p, '#rtNew'); await p.waitForTimeout(350); await p.reload(); await p.waitForTimeout(500); ok(await on(p, 'workout') === 'Plan', `${vn}: a restart opens the tab you were on`);
    // turning the screen keeps the card you were on
    await p.setViewportSize(ph ? SIZES.computer : SIZES.phone); await p.waitForTimeout(400); ok(await p.locator('#cardRoutines').isVisible(), `${vn}: changing size keeps the card you were on`);
    ok(!o.errors.length, `${vn}: no page errors` + (o.errors.length ? ': ' + o.errors.join(' | ') : '')); await o.ctx.close();
  }
  const fits = async (w, h, scale) => {
    const o = await openApp(browser, url, 'new', { store: PEOPLE['with data'], viewport: { width: w, height: h }, scale }), p = o.page, bad = [];
    for (const g of PAGES) { await p.click(`#tabs button[data-pg="${g}"]`); const n = await tabs(p, g).count();
      for (let i = 0; i < Math.max(1, n); i++) { if (n) await tabs(p, g).nth(i).click();
        const r = await p.evaluate(() => { const c = []; document.querySelectorAll('.page.on .card,#tabs,.daterow').forEach(k => { if (!k.offsetHeight) return; const R = k.getBoundingClientRect().right + 1; k.querySelectorAll('button,input,select').forEach(x => { const r = x.getBoundingClientRect(); if (r.width && r.right > R && !x.closest('.tablescroll')) c.push(String(x.id || x.className || x.textContent)); }); }); return [document.documentElement.scrollWidth - innerWidth, [...new Set(c)].slice(0, 4)]; });
        if (r[0] > 1 || r[1].length) bad.push(g + i + ' ' + JSON.stringify(r)); } }
    ok(!bad.length, `${w} px wide${scale ? ' at ' + scale * 100 + '% text' : ''}: every tab fits` + (bad.length ? ': ' + bad.slice(0, 5).join(' ; ') : '')); await o.ctx.close();
  };
  await Promise.all([fits(360, 740), fits(768, 1024), fits(920, 700), fits(1100, 800), fits(1920, 1080)]);
  await Promise.all([fits(360, 740, 1.5), fits(390, 844, 1.5), fits(1100, 800, 1.5), fits(1360, 900, 1.5)]);
}
try {
  if (!only) {   // each part in a browser of its own, side by side
    const { spawn } = await import('node:child_process');
    await Promise.all(['inventory', 'press', 'flow'].map(x => new Promise(done => { const c = spawn(process.execPath, [process.argv[1], x], { stdio: 'inherit' }); c.on('exit', code => { if (code) fails++; done(); }); })));
  } else await ({ inventory, press, flow })[only]();
} finally { await browser.close(); server.close(); }
if (!only || fails) console.log(fails ? 'layout check(s) FAILED' : 'all layout checks passed');
if (fails) process.exitCode = 1;
