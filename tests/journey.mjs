// Checks the Stretching Journey (11.0): the 73 milestones and their levels, routines made only from the kit a
// person has, the minutes, ticking and skipping, how far away, splitting, a routine the person changed, restart
// and backups.   node tests/journey.mjs [--shots]
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { ROOT, chromium, openApp, openTabOf, fixture } from './harness.mjs';
import { start } from './serve.mjs';

let fails = 0;
const ok = (c, w) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) fails++; };

// ---- the lists and the sums ----
const out = await esbuild.build({ stdin: { contents: "export * from './data/journey'; export * from './core/journey'; export { SX_LIB, SX_FLOOR } from './data/library'; export { EQUIP, EQUIP_GROUPS } from './data/equipment'; export { EN } from './i18n/en'; export { normJourney } from './store/journey';", resolveDir: path.join(ROOT, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' });
const J = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const lib = new Map(J.SX_LIB.map(l => [l.key, l])), can = have => k => lib.get(k).eq.every(q => have.includes(q)), use = (have, pick) => s => J.jrChoose(s, { can: can(have), pick });
{
  const ids = J.JR_ALL.map(m => m.id);
  ok(ids.length === 73 && new Set(ids).size === 73 && Math.min(...ids) === 1 && Math.max(...ids) === 73, 'all 73 milestones, each in exactly one level');
  ok(J.JR_PARTS.map(p => p.key).join() === J.JR_AREAS.join() && J.JR_PARTS.every(p => p.levels.length && p.levels.every(l => l.length && l.length <= 3) && J.EN['jr.area.' + p.key]), 'nine body parts, each with its own levels of one to three milestones');
  const top = l => Math.max(...l.map(m => m.hard));
  ok(J.JR_PARTS.every(p => p.levels.every((l, i) => !i || top(l) >= top(p.levels[i - 1]))), 'in each body part the levels get harder');
  ok(J.JR_WEEKLY.length === 10 && J.JR_WEEKS.length === 10 && J.JR_WEEKS.every(([a, b], i) => a < b && (!i || a >= J.JR_WEEKS[i - 1][0])), 'each has its minutes a week and the weeks it takes');
  const used = J.JR_ALL.flatMap(m => m.sx.flatMap(J.jrOptions)).concat(Object.keys(J.JR_ALTS), Object.values(J.JR_ALTS).flat());
  ok(used.every(k => lib.has(k)) && [...J.SX_SIDES, ...J.SX_SHORT, ...J.SX_FLOOR].every(k => lib.has(k)), 'every stretch named is in the library');
  ok(J.JR_ALL.every(m => m.kit || m.sx.every(c => !lib.get(J.jrSlotKey(c)).eq.length)), 'every milestone that needs no kit has a stretch that needs none');
  ok(J.JR_ALL.every(m => J.EN['jr.m.' + m.id] && J.EN['jr.c.' + m.id] && (m.unit === 'yes') === !J.EN['jr.g.' + m.id]), 'each one says what to do, what counts and, unless it is yes or no, how to measure it');
  const easier = [[10, 11], [11, 14], [13, 14], [1, 2], [2, 3], [3, 6], [24, 25], [22, 21], [23, 20], [28, 29], [37, 38], [52, 49], [49, 50], [50, 51], [30, 31], [32, 33], [62, 64], [18, 20], [18, 16], [44, 46], [53, 52]];
  ok(easier.every(([a, b]) => { const x = J.jrById(a), y = J.jrById(b); return x.area !== y.area ? x.hard <= y.hard : ids.indexOf(a) < ids.indexOf(b); }), 'what one milestone builds on always comes before it');
  ok([...J.EQUIP].sort().join() === J.EQUIP_GROUPS.flatMap(g => g.items).sort().join(), 'every kind of kit is in one My Gym group');
  // any mix of kit: never a stretch the person can't do, and never too long to share out
  // the dose: over a week, each part of the body gets its minutes on each side (5 at least, 10 from level 3), however it is shared out
  const DAYS = [6, 3, 2], enough = (goals, c) => [1, 2, 3].every(n => {
    const got = {}, want = {}, days = J.jrPlan(goals, c, n), k = days.length;
    days.flat().forEach(i => { if (i.secs) { const p = J.SX_PART[i.lib]; got[p] = (got[p] || 0) + i.secs * i.sets / (J.SX_SIDES.has(i.lib) ? 2 : 1) * DAYS[k - 1]; } });
    goals.forEach(m => m.sx.forEach(s => { const l = c(s); if (l && lib.get(l).mode !== 'reps') { const p = J.SX_PART[l]; want[p] = Math.max(want[p] || 0, 60 * (k === 1 ? J.JR_WEEKLY[m.hard - 1] : Math.max(5, J.JR_WEEKLY[m.hard - 1] / k))); } }));
    return Object.keys(want).every(p => got[p] >= want[p] || days.flat().some(i => J.SX_PART[i.lib] === p && J.SX_SHORT.has(i.lib) && i.sets >= 4)) && days.flat().every(i => !i.secs || i.secs <= 60 && (i.secs >= 30 || J.SX_SHORT.has(i.lib)));
  });
  ok(J.JR_ALL.every(m => m.sx.every(s => J.jrOptions(s).every(k => lib.get(k).mode === 'reps' || J.SX_PART[k]))), 'every held stretch says which part of the body it is for');
  // every body part by itself at each level, and all of them together on the same level
  const MIXES = J.JR_PARTS.flatMap(p => p.levels).concat([0, 1, 2, 3, 4].map(n => J.JR_PARTS.flatMap(p => p.levels[Math.min(n, p.levels.length - 1)])));
  let bad = 0, worst = 0, weak = 0; const kits = ['yoga_block', 'stick', 'stretch_strap', 'foam_roller', 'bands', 'massage_ball', 'pullup_bar', 'bench', 'rings', 'stability_ball', 'box', 'kettlebell', 'slant_board', 'foot_rocker', 'yoga_wheel', 'bolster', 'chair', 'wall_bars', 'sliders', 'leg_stretcher', 'toe_spacers'];
  let seed = 7; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, mixes = [[], kits, ...kits.map(k => [k])]; while (mixes.length < 1024) { const odds = rnd(); mixes.push(kits.filter(() => rnd() < odds)); }
  for (const have of mixes) {
    const own = can(have), c = use(have);
    MIXES.forEach(l => { const goals = l.filter(m => J.jrKitOk(m.kit, have)), n = J.jrParts(goals, c), items = J.jrItems(goals, c, n); if (!goals.length) return; if (items.some(i => !own(i.lib)) || goals.some(m => !m.kit && !J.jrItems([m], c).length)) bad++;
      const parts = J.jrPlan(goals, c, n); if (!enough(goals, c)) weak++; if (parts.flat().length !== items.length || new Set(items.map(i => i.lib)).size !== items.length) bad++; worst = Math.max(worst, ...parts.map(J.jrMins)); });
  }
  ok(!bad, 'with 1,024 mixes of 21 kinds of kit: only stretches the kit allows, each once, and none lost when shared out');
  ok(!weak, 'each part of the body gets 5 to 10 minutes of holding a week on each side, shared out or not, in holds of 30 to 60 seconds (hard positions stop at 4 rounds)');
  ok(worst <= 32, `shared out as suggested, even all nine body parts at once stay within 32 minutes (longest ${worst})`);
  const mins = J.JR_PARTS.map(p => p.key + ' ' + p.levels.map(l => J.jrMins(J.jrItems(l.filter(m => !m.kit), use([])))).join('/'));
  console.log('     minutes a day with no kit, by level: ' + mins.join(', '));
  const back = J.jrPart('back').levels[2], all = J.jrItems(back, use([])), less = J.jrItems(back.slice(1), use([]));
  ok(J.jrSecs(less) < J.jrSecs(all), 'fewer milestones left means a shorter routine');
  // which version of a stretch
  ok(J.jrChoose('wall_calf', { can: can(['slant_board']) }) === 'slant_calf' && J.jrChoose('wall_calf', { can: can([]) }) === 'wall_calf', 'a slant board is used when the person has one, and the wall when they don’t');
  ok(J.jrChoose('wall_calf', { can: can([]), owned: can(['slant_board']), pick: { wall_calf: 'slant_calf' } }) === 'slant_calf' && J.jrChoose('wall_calf', { can: can(['slant_board']), pick: { wall_calf: 'wall_calf' } }) === 'wall_calf' && J.jrChoose('wall_calf', { can: can([]), pick: { wall_calf: 'slant_calf' } }) === 'wall_calf', 'a version picked by hand wins, as long as they have its kit');
  ok(J.jrChoose('=full_bridge', { can: can(kits) }) === 'full_bridge', 'a stretch that is the milestone itself stays bodyweight until another is picked');
  const slots = J.JR_ALL.flatMap(m => m.sx), two = new Set(slots.filter(s => J.jrOptions(s).some(k => lib.get(k).eq.length) && J.jrOptions(s).some(k => !lib.get(k).eq.length)).map(J.jrSlotKey));
  console.log(`     ${two.size} of ${new Set(slots.map(J.jrSlotKey)).size} stretches have both a bodyweight and a kit version`);
  ok(['slant_board', 'foot_rocker', 'yoga_wheel', 'bolster', 'chair', 'wall_bars', 'sliders', 'leg_stretcher', 'toe_spacers'].every(q => slots.some(s => J.jrOptions(s).some(k => lib.get(k).eq.includes(q)))), 'every new kind of kit has a stretch in the journey');
  // one tight body part never holds up another
  const j0 = { done: {}, skip: [], want: [], on: J.JR_AREAS.slice() }, lv = (k, j) => J.jrLevel(J.jrPart(k), j, []); J.jrPart('shoulders').levels.slice(0, 3).flat().forEach(m => { j0.done[m.id] = '2026-11-01'; });
  ok(lv('shoulders', j0) === 4 && lv('hams', j0) === 1 && J.jrGoals(j0, []).some(m => m.id === 47) && J.jrGoals(j0, []).some(m => m.id === 10), 'shoulders can be on level 4 while the backs of the legs are on level 1, and the routine has both');
  ok(!J.jrGoals({ ...j0, on: ['shoulders'] }, []).some(m => m.area === 'hams') && J.jrGoals({ ...j0, on: ['shoulders'], want: [16] }, []).filter(m => m.area === 'hams').map(m => m.id).join() === '16', 'a body part you haven’t added is not in the routine, unless you add a milestone from it yourself');
  const G = (...a) => a.map(([d, x, y]) => ({ d, a: x, ...(y == null ? {} : { b: y }) })), pace = g => JSON.stringify(J.jrPace(g));
  ok(pace(G(['2026-09-01', 12])) === 'null' && pace(G(['2026-09-01', 12], ['2026-09-10', 9])) === 'null', 'your own pace: nothing said from one try, or from the first days');
  ok(pace(G(['2026-09-01', 12, 10], ['2026-09-29', 8, 9])) === '{"kind":"pace","weeks":[12,24]}', 'from 12 cm to 9 in 4 weeks, the worse side: 12 to 24 weeks to go');
  ok(pace(G(['2026-07-01', 8], ['2026-08-01', 9], ['2026-09-01', 8])) === '{"kind":"stuck","weeks":8}' && pace(G(['2026-07-01', 8], ['2026-09-01', 0])) === 'null', 'nothing gained in 8 weeks is said plainly; nothing left to go says nothing');
  const n = J.normJourney({ done: { 10: '2026-11-01', 99: '2026-11-01', 11: 'soon' }, skip: [10, 1, 1, 'x'], gaps: { 13: [{ d: '2026-11-02', a: 5 }, { d: '2026-11-01', a: 8 }, { d: 'x', a: 1 }] }, parts: 9, on: ['hams', 'nose', 'hams'], bare: 'yes', noKit: ['chair', 'x'], pick: { wall_calf: 'slant_calf', a: 'b' }, made: { ids: ['bad'] } });
  ok(JSON.stringify(n) === JSON.stringify({ done: { 10: '2026-11-01' }, skip: [1], want: [], on: ['hams'], bare: false, noKit: ['chair'], pick: { wall_calf: 'slant_calf' }, gaps: { 13: [{ d: '2026-11-01', a: 8 }, { d: '2026-11-02', a: 5 }] }, parts: 0, made: null }), 'broken saved data is tidied, not trusted');
  ok(J.normJourney({ off: ['neck'], made: null }).on.length === 8 && J.normJourney({ off: [], made: { ids: ['r_a'] } }).on.length === 9 && !J.normJourney({ off: [], made: null }).on.length, 'saved by 11.0 or 11.1: what the routine worked on is kept, and without a routine it starts empty');
}

// ---- in the app ----
const { server, url } = await start();
const browser = await chromium.launch();
const SEEN = { 'tally:aboutSeen:v1': '1', 'tally:tourSeen:v1': '1' };
const base = kit => ({ ...fixture('full-male'), ...SEEN, ...(kit ? { 'tally:gym:v1': JSON.stringify({ set: true, have: kit, own: [] }) } : {}) });
const saved = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k), jr = p => saved(p, 'tally:journey:v1'), rts = p => saved(p, 'tally:routines:v1');
const toJr = async p => { await p.click('#tabs button[data-pg="guide"]'); await openTabOf(p, '#cardJourney'); };
const open = async (store, viewport = 'phone') => { const o = await openApp(browser, url, 'new', { store, viewport }); await toJr(o.page); return o; };
const wait = p => p.waitForTimeout(150), txt = (p, s) => p.textContent(s), made = async p => { const m = (await jr(p)).made, r = (await rts(p)).sx; return m ? m.ids.map(id => r.find(x => x.id === id)) : []; };
const libsOf = async (p, r) => { const s = await saved(p, 'tally:stretches:v2'); return r.items.map(i => s.find(x => x.key === i.k).lib); };
try {
  {
    const o = await open(base(['stick'])), p = o.page, before = JSON.stringify((await rts(p)).sx), part = k => p.click(`[data-part="${k}"]`), row = k => txt(p, `[data-part="${k}"]`);
    ok((await p.$$('#jrLevels .jrpart')).length === 9 && !(await p.$('.jrrow')) && /Level 1 of 6/.test(await row('shoulders')) && /Level 1 of 5/.test(await row('hams')), 'starts with nine body parts, each on its own level 1, all closed');
    ok(/Nothing in your routine yet/.test(await txt(p, '#jrRoutine')) && !(await jr(p)), 'the routine starts empty');
    ok(/next level 1 to 2 months|next level 6 to 12 weeks/.test(await txt(p, '#jrEvery')) && /years/.test(await txt(p, '#jrEvery')) && /Nobody has measured/.test(await txt(p, '#jrReal')), 'says how long each body part takes, and what to expect');
    // open a body part, look at the versions of its stretches, and add its level
    await part('back'); const opt = k => p.$eval(`[data-lib="${k}"]`, b => ({ on: b.getAttribute('aria-pressed') === 'true', no: b.classList.contains('no'), text: b.textContent }));
    ok((await opt('stick_sidebend')).on && /with your stick/.test((await opt('stick_sidebend')).text) && !(await opt('side_bend')).on && /bodyweight/.test((await opt('side_bend')).text), 'a level shows the bodyweight and the kit version of a stretch side by side, on the kit the person has');
    await p.click('[data-all="bare"]'); ok((await opt('side_bend')).on, 'All bodyweight picks the bodyweight versions'); await p.click('[data-all="kit"]'); ok((await opt('stick_sidebend')).on, 'All with my kit picks the kit versions');
    await p.click('[data-level]'); await wait(p); ok(/Back, level 1: added/.test(await txt(p, '#jrMsg')) && /Take level 1 out/.test(await txt(p, '[data-level]')), 'Add level 1 to my routine makes the routine');
    await p.click('[data-on="neck"]'); await wait(p); ok(/in your routine/.test(await row('neck')) && /not in your routine/.test(await row('hams')) && (await jr(p)).on.join() === 'back,neck', 'another body part can be added with one tap; the rest stay out');
    let [r] = await made(p); const R = await rts(p);
    ok(r && r.name === 'Stretching Journey' && r.items.length === 8, `makes an ordinary stretch routine for the neck and back: ${r && r.name}, ${r && r.items.length} stretches`);
    ok(Object.keys(R.week.sx).length === 7 && JSON.stringify(R.sx.filter(x => x.id !== r.id)) === before, 'on every day, and the person’s own routines are untouched');
    ok((await libsOf(p, r)).includes('stick_sidebend') && !(await libsOf(p, r)).includes('side_bend'), 'uses the stick the person has');
    await p.click('#tabs button[data-pg="workout"]'); await openTabOf(p, '#cardMob');
    ok(await p.$$eval('#mobWrap .mobrow', a => a.length) >= 7 && /half on each side/.test(await txt(p, '#mobWrap')), 'the stretches are in today’s log, and say when they are done on each side');
    await p.click('#jrGo'); await p.waitForTimeout(400); ok(await p.isVisible('#jrLevels'), 'the Mobility card has a way to the journey');
    // kit changes: the routine follows by itself
    await p.click('#tabs button[data-pg="gym"]'); await p.locator('#pg-gym .subtabs button', { hasText: 'Stretch' }).click();
    ok(await p.isVisible('[data-eq="yoga_mat"]') && await p.isVisible('[data-eq="yoga_block"]') && /floor stretches softer/.test(await txt(p, '[data-eq="yoga_mat"]')) && /7 exercises/.test(await txt(p, '[data-eq="yoga_block"]')), 'My Gym has a yoga mat and a yoga block');
    ok(/4 exercises/.test(await txt(p, '[data-eq="slant_board"]')) && await p.isVisible('[data-eq="yoga_wheel"]') && await p.isVisible('[data-eq="wall_bars"]'), 'and a slant board, a yoga wheel, wall bars and other stretching kit');
    await p.click('[data-eq="stick"]'); await wait(p); [r] = await made(p);
    ok((await libsOf(p, r)).includes('side_bend') && !(await libsOf(p, r)).includes('stick_sidebend'), 'unticking the stick in My Gym swaps its stretch for one that needs nothing');
    await toJr(p);
    // what to use: just bodyweight, some of the kit, and kit they don't have
    ok(await p.$('[data-bare]') !== null && !(await p.$('[data-kit="stick"]')), 'only kit ticked in My Gym is offered');
    await part('ankles'); await part('ankles'); await part('hams');
    ok((await opt('chair_ham')).no && /needs: sturdy chair/.test((await opt('chair_ham')).text), 'a version that needs kit they don’t have is greyed, and says what it needs');
    await p.click('[data-lib="chair_ham"]'); ok(/Tick it in My Gym/.test(await txt(p, '#jrMsg')) && (await opt('standing_ham')).on, 'tapping it says where to add it, and changes nothing');
    // open a body part, and tick
    await part('neck'); ok((await p.$$('.jrrow')).length === 3 && /Level 1 of 1/.test(await txt(p, '.jrtitle')) && /About \d+ min a day. Takes about 3 to 6 weeks/.test(await txt(p, '.jrtime')), 'tapping a body part shows its level: minutes a day, how many weeks, and the milestones');
    const n0 = r.items.length; await p.click('[data-tick="59"]'); await wait(p); [r] = await made(p);
    ok(r.items.length < n0 && /1 of 73/.test(await txt(p, '#jrHead')), `ticking a milestone shortens the routine (${n0} to ${r.items.length} stretches)`);
    // how far away
    await p.click('[data-open="60"]'); ok(/Shoulders stay still/.test(await txt(p, '.jrdetail')) && /dizzy/.test(await txt(p, '.jrdetail')), 'opening one says what counts, with a warning for the neck');
    await p.click('[data-gap="60"]'); ok(/each side/.test(await txt(p, '#jrMsg')), 'asks for both sides');
    await p.fill('.jrdetail [data-side="a"]', '6'); await p.fill('.jrdetail [data-side="b"]', '4.5'); await p.click('[data-gap="60"]'); await wait(p);
    ok(/left 6 cm, right 4.5 cm to go/.test(await txt(p, '[data-open="60"]')), 'keeps how far away each side is');
    await p.fill('.jrdetail [data-side="a"]', '0'); await p.fill('.jrdetail [data-side="b"]', '0'); await p.click('[data-gap="60"]'); await wait(p);
    ok((await jr(p)).done['60'] === '2026-11-10', 'nothing left to go counts as done');
    // skip, then finish the level: only that body part moves on
    await part('back'); ok((await p.$$('.jrpart.up')).length === 1, 'one body part is open at a time');
    await p.click('[data-open="57"]'); await p.click('[data-skip="57"]'); await wait(p); ok(/skipped/.test(await txt(p, '[data-open="57"]')), 'one can be skipped');
    await p.click('#jrAll'); ok(/Tap again/.test(await txt(p, '#jrAll')) && !(await jr(p)).done['56'], '“I can do all of this level” asks for a second tap'); await p.click('#jrAll'); await wait(p); [r] = await made(p);
    ok(/Level 2 of 7/.test(await txt(p, '.jrtitle')) && /Back: level 1 finished/.test(await txt(p, '#jrMsg')) && /Level 1 of 1/.test(await row('neck')) && (await libsOf(p, r)).includes('cobra') && (await libsOf(p, r)).includes('neck_side'), 'finishing a level moves that body part on, and the routine with it; the neck stays where it was');
    ok((await rts(p)).sx.filter(x => /^Stretching/.test(x.name)).length === 1, 'still one routine, not a second one');
    // a pick from another level
    await p.click('.jrlv[data-lv="4"]'); await p.click('[data-open="52"]'); await p.click('[data-want="52"]'); await wait(p); const n1 = r.items.length; [r] = await made(p);
    ok(r.items.length > n1 && /1 milestone you added/.test(await txt(p, '#jrRoutine')), 'a milestone added from a later level makes the routine longer, and the card says so'); await p.click('[data-want="52"]'); await wait(p); [r] = await made(p);
    // the person changes it: it is theirs
    await p.click('[data-manage]'); await p.waitForTimeout(400); ok(await p.isVisible('#rtRows'), 'Change its days or stretches opens the Routines card');
    await p.click(`#rtRows [data-rtedit="${r.id}"]`); await p.locator('#rtItems .rtrm').first().click(); await p.fill('#rtName', 'My evening stretch'); await p.click('#rtSave'); await wait(p);
    const own = JSON.stringify((await rts(p)).sx.find(x => x.id === r.id)); await toJr(p); await p.click('.jrlv[data-lv="2"]'); await p.click('[data-tick="53"]'); await wait(p);
    ok(JSON.stringify((await rts(p)).sx.find(x => x.id === r.id)) === own && /leaves it alone/.test(await txt(p, '#jrRoutine')), 'a routine the person changed is left alone');
    await p.click('[data-build]'); await wait(p); [r] = await made(p); ok(r.name === 'My evening stretch' && JSON.stringify(r) !== own, 'until they ask for an update, which keeps their name for it');
    // restart and backup
    const was = JSON.stringify(await jr(p)); await p.reload(); await p.waitForTimeout(600);
    ok(JSON.stringify(await jr(p)) === was && /Level 2 of 7/.test(await p.evaluate(() => document.querySelector('[data-part="back"]').textContent)) && await p.evaluate(() => document.querySelector('#pg-guide.on .laycol #cardJourney') !== null), 'a restart keeps it, and opens on the same tab');
    const file = await p.evaluate(() => { document.getElementById('exportBtn').click(); return document.getElementById('exportBox').value; });
    ok(JSON.stringify(JSON.parse(file).journey) === was, 'the journey is in the backup file');
    const load = async (p, data) => { await p.click('#tabs button[data-pg="settings"]'); await p.click('#importBtn'); await p.fill('#importBox', data); await p.click('#loadBtn'); await p.click('#loadBtn'); await p.waitForTimeout(300); };
    const q = await open({ ...SEEN }); await load(q.page, file); ok(JSON.stringify(await jr(q.page)) === was, 'and comes back on another device');
    const oldFile = JSON.parse(file); delete oldFile.journey; await load(q.page, JSON.stringify(oldFile)); ok(JSON.stringify(await jr(q.page)) === was, 'a backup from before 11.0 leaves it as it is');
    ok(!o.errors.length && !q.errors.length, 'no page errors (' + o.errors.concat(q.errors).join(' | ') + ')'); await q.ctx.close(); await o.ctx.close();
  }
  {
    // choosing the kit: several kinds, one left out, just bodyweight, a pick by hand, and a later level
    const o = await open(base(['slant_board', 'chair', 'stick'])), p = o.page, libs = async () => (await Promise.all((await made(p)).map(r => libsOf(p, r)))).flat(), on = s => p.$eval(s, b => b.getAttribute('aria-pressed') === 'true');
    await p.click('[data-on="ankles"]'); await p.click('[data-on="hams"]'); await wait(p); let l = await libs();
    ok(l.includes('slant_soleus') && l.includes('chair_ham') && l.includes('slant_fold'), 'uses the slant board and the chair the person has: ' + l.join(', '));
    await p.click('[data-kit="chair"]'); await wait(p); l = await libs(); ok(l.includes('slant_soleus') && !l.includes('chair_ham') && l.includes('standing_ham'), 'leaving the chair out swaps its stretch for a bodyweight one');
    await p.click('[data-bare]'); await wait(p); l = await libs(); ok(l.every(k => !lib.get(k).eq.length) && await on('[data-bare]') && !(await on('[data-kit="slant_board"]')), 'Just bodyweight uses no kit at all');
    await p.click('[data-part="hams"]'); await p.click('[data-lib="slant_fold"]'); await wait(p); l = await libs(); ok(l.includes('slant_fold') && !l.includes('slant_soleus'), 'and one stretch can still be picked with kit by hand');
    await p.click('[data-kit="slant_board"]'); await wait(p); l = await libs(); ok(l.includes('slant_soleus') && l.includes('standing_ham') && !(await on('[data-bare]')) && !(await on('[data-kit="chair"]')), 'tapping one kind of kit goes from bodyweight to just that');
    await p.click('.jrlv[data-lv="3"]'); await p.click('[data-level]'); await wait(p); ok((await jr(p)).want.join() === '11,12' && /2 milestones you added/.test(await txt(p, '#jrRoutine')), 'a later level can be added too'); await p.click('[data-level]'); await wait(p); ok(!(await jr(p)).want.length, 'and taken out');
    await p.click('[data-on="ankles"]'); await p.click('[data-on="hams"]'); await wait(p); ok(!(await jr(p)).made && !(await rts(p)).sx.some(x => /^Stretching/.test(x.name)), 'taking everything out removes the routine');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !o.errors.length, 'fits the phone, no page errors (' + o.errors.join(' | ') + ')'); await o.ctx.close();
  }
  {
    // a routine made by 11.0 gets the new doses when the app opens; one the person changed doesn't. An old milestone asks to be checked.
    const o = await open(base()), p = o.page; for (const k of J.JR_AREAS) await p.click(`[data-on="${k}"]`); await p.click('[data-parts="1"]'); await wait(p);   // one routine, as 11.0 made it
    const old = await p.evaluate(() => { const j = JSON.parse(localStorage['tally:journey:v1']), R = JSON.parse(localStorage['tally:routines:v1']), r = R.sx.find(x => x.id === j.made.ids[0]); r.name = j.made.names[0] = 'Stretching level 1'; delete j.on; j.parts = 0; r.items.forEach(i => { if (i.secs) i.secs = 20; }); j.made.sig = JSON.stringify([r.items]); j.made.plan = 'old'; j.done[59] = '2026-08-01'; j.done[60] = '2026-11-01'; return { j: JSON.stringify(j), R: JSON.stringify(R) }; });
    const put = x => p.evaluate(x => { localStorage['tally:journey:v1'] = x.j; localStorage['tally:routines:v1'] = x.R; }, x);
    await put(old); await p.reload(); await p.waitForTimeout(700); let rs = await made(p), [r] = rs;
    ok(rs.map(r => r.name).join() === 'Stretching, upper body,Stretching, lower body', 'two routines say which half of the body they are for');
    ok(rs.length === 2 && !(await rts(p)).sx.some(x => x.name === 'Stretching level 1') && rs.every(r => r.items.some(i => i.secs) && r.items.every(i => i.sets && (!i.secs || i.secs >= 30))), 'a routine made by 11.0 gets the new amounts when Tally opens');
    await toJr(p); await p.click('[data-part="neck"]');
    ok(/check you still can/.test(await p.evaluate(() => document.querySelector('[data-open="59"]').textContent)) && !/check you/.test(await p.evaluate(() => document.querySelector('[data-open="60"]').textContent)), 'a milestone finished over 60 days ago asks to be checked');
    await put({ ...old, j: old.j.replace(/"sig":"(\\.|[^"\\])*"/, '"sig":"other"') }); await p.reload(); await p.waitForTimeout(700); [r] = await made(p);
    ok(r.items.some(i => i.secs === 20), 'one the person changed keeps their amounts'); ok(!o.errors.length, 'no page errors (' + o.errors.join(' | ') + ')'); await o.ctx.close();
  }
  {
    // front splits with nothing ticked in My Gym; a hidden stretch; sharing it out
    const ofPart = (k, n) => J.jrPart(k).levels.slice(0, n).flat(), done = Object.fromEntries([...ofPart('front', 3), ...ofPart('hams', 2), ...ofPart('shoulders', 5).filter(m => !m.kit)].map(m => [m.id, '2026-11-01']));
    const store = { ...base(), 'tally:gym:v1': JSON.stringify({ set: false, have: [], own: [] }), 'tally:journey:v1': JSON.stringify({ done, skip: [], want: [], on: ['shoulders', 'front', 'hams', 'outer', 'inner'], gaps: {}, parts: 0, made: null }) };
    const sx = JSON.parse(store['tally:stretches:v2']); const has = sx.find(x => x.lib === 'couch' || x.name === 'Couch stretch'); if (has) has.retired = true; else sx.push({ key: 'sx_couchstretch', name: 'Couch stretch', secs: 45, reps: 0, unit: null, sets: 1, mus: ['quads'], lib: 'couch', retired: true }); store['tally:stretches:v2'] = JSON.stringify(sx);
    const o = await open(store), p = o.page;
    ok(/finished, except what needs more kit/.test(await txt(p, '[data-part="shoulders"]')) && !(await p.$('[data-on="shoulders"]')), 'milestones that need kit the person hasn’t ticked never hold a body part up');
    await p.click('[data-part="shoulders"]'); ok(/needs a pull-up bar or gymnastic rings/.test(await txt(p, '[data-open="46"]')), 'and say which kit they need');
    await p.click('[data-part="front"]'); ok(/Level 4 of 4/.test(await txt(p, '.jrtitle')) && /6 to 12 months of steady practice/.test(await txt(p, '.jrtime')), 'the front splits say 6 to 12 months');
    ok(await p.$eval('[data-bare]', b => b.getAttribute('aria-pressed')) === 'true', 'nothing ticked in My Gym: just bodyweight');
    await p.click('[data-build]'); await wait(p); let rs = await made(p); const R = await rts(p);
    ok(rs.length === 2 && rs.every(r => /^Stretching, /.test(r.name)) && rs[0].name !== rs[1].name && R.week.sx.mon.includes(rs[0].id) && R.week.sx.tue.includes(rs[1].id) && !R.week.sx.tue.includes(rs[0].id), 'over 15 minutes: two routines on alternate days (' + rs.map(r => r.name).join(' / ') + ')');
    const libs = (await Promise.all(rs.map(r => libsOf(p, r)))).flat(); ok(!libs.includes('couch') && libs.every(k => !lib.get(k).eq.length), 'a stretch hidden from the list is not used');
    await p.click('[data-parts="1"]'); await wait(p); rs = await made(p); ok(rs.length === 1 && Object.values((await rts(p)).week.sx).every(d => d.includes(rs[0].id)) && Object.keys((await rts(p)).week.sx).length === 7, 'or all of it every day, in one');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits the phone'); ok(!o.errors.length, 'no page errors (' + o.errors.join(' | ') + ')');
    if (process.argv.includes('--shots')) { fs.mkdirSync(path.join(ROOT, 'tests/out/journey'), { recursive: true }); await p.click('[data-open="18"]'); await p.locator('#cardJourney').screenshot({ path: path.join(ROOT, 'tests/out/journey/phone9.png') }); }
    await o.ctx.close();
  }
  if (process.argv.includes('--shots')) for (const vp of ['phone', { width: 1360, height: 900 }]) {
    const o = await open(base(['stick', 'yoga_block']), vp), p = o.page, D = path.join(ROOT, 'tests/out/journey'); await p.click('[data-on="back"]'); await p.click('[data-part="hams"]'); await p.click('[data-level]'); await wait(p);
    await p.screenshot({ path: path.join(D, (vp === 'phone' ? 'phone' : 'wide') + '1.png'), fullPage: true }); await o.ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} journey check(s) FAILED` : 'all journey checks passed');
if (fails) process.exitCode = 1;
