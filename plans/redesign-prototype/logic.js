class Component extends DCLogic {
  constructor(p) {
    super(p);
    const sc = SCENARIO, on = sc !== 'new', busy = sc === 'busy';
    const H = [[72.4, 1980, 118], [72.6, 2140, 126, '', 'Pull day', 12], [72.5, 2090, 121, 'wkp'], [72.3, 1890, 112], [72.5, 2210, 124, 'p', 'Legs', 10], [72.1, 2050, 128]];
    const days = { 0: { w: busy ? 72.2 : null, k: on ? 860 : null, p: on ? 62 : null, e: {} } };
    for (let i = 1; i < 7; i++) { const h = H[i - 1], e = {}; (h[3] || '').split('').forEach(f => { e[f] = true; }); days[-i] = on ? { w: h[0], k: h[1], p: h[2], e, wo: h[4] ? [h[4], h[5]] : null } : { w: null, k: null, p: null, e: {} }; }
    const mk = (name, last, sets, step, n) => ({ name, last, sets: sets.map((r, i) => ({ kg: i < n ? String(step) : '', reps: i < n ? String(r) : '', pk: step, pr: r, done: i < n })) });
    this.state = {
      scr: on ? (busy ? 'train' : 'today') : 'start', det: null, sheet: null, d: 0, days, sc,
      parts: { w: on, f: on, t: on, s: busy, c: busy },
      ex: on ? [mk('Bench press', '8, 7, 7', [8, 8, 8], 50, busy ? 3 : 0), mk('Shoulder press', '9, 8, 8', [9, 9, 9], 30, busy ? 1 : 0), mk('Side raise', '12, 11, 10', [12, 12, 11], 8, 0)] : [],
      open: busy ? 1 : 0, rest: 90, left: null, st: [false, false], cd: false, iw: null, ik: '', ip: '', rate: 1, own: '', target: on ? 2100 : 2000, goal: '60', bar: 20, gym: { 0: 1, 1: 1, 2: 1 }, q: '', toast: '', backed: false, bakL: false, size: 100
    };
  }
  componentWillUnmount() { clearInterval(this.tm); clearTimeout(this.tt); }
  say(msg, undo) { clearTimeout(this.tt); this.setState({ toast: msg, undo: undo || null }); this.tt = setTimeout(() => this.setState({ toast: '' }), 6000); }
  put(o, msg) { const s = this.state, old = s.days, e = { ...old[s.d].e }; Object.keys(o).forEach(f => { delete e[f]; }); this.setState({ days: { ...old, [s.d]: { ...old[s.d], ...o, e } }, sheet: null, iw: null, ik: '', ip: '' }); this.say(msg, () => this.setState({ days: old })); }
  restGo() { clearInterval(this.tm); this.setState({ left: this.state.rest }); this.tm = setInterval(() => { const l = this.state.left; if (l == null) return; if (l <= 1) { clearInterval(this.tm); this.setState({ left: null }); this.say('Rest is over'); } else this.setState({ left: l - 1 }); }, 1000); }
  setEx(fn) { const ex = this.state.ex.map(e => ({ ...e, sets: e.sets.map(x => ({ ...x })) })); fn(ex); this.setState({ ex }); }
  marks(done, total) {
    const out = []; let x = 5;
    for (let i = 0; i < Math.max(done, total); i++) {
      const on = i < done, c = on ? '#1f3fbf' : '#c9c3b0';
      if (i % 5 === 4) { out.push({ d: `M${x - 41} 22 L${x - 3} 5`, c }); x += 8; }
      else { const j = (i * 7) % 3 - 1; out.push({ d: `M${x + j} 4 L${x - j} 23`, c }); x += 9; }
    }
    return { p: out, w: Math.max(x + 2, 12) };
  }
  renderVals() {
    const s = this.state, S = o => () => this.setState(o), n0 = v => Number(v).toLocaleString('en-GB'), D = s.days[s.d], e = D.e, isNew = s.sc === 'new';
    const N = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(x) && x > 0 ? x : 0; };
    const go = (scr, det) => () => { this.setState({ scr, det: det || null, sheet: null }); };
    const dt = i => new Date(2026, 10, 9 + i), wd = (i, l) => dt(i).toLocaleDateString('en-GB', { weekday: l }), full = i => dt(i).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    const tab = (k, name, icon) => ({ name, icon, go: k === 'today' ? S({ scr: k, det: null, sheet: null, d: 0, iw: null, ik: '', ip: '' }) : go(k), cur: s.scr === k ? 'page' : 'false', bg: s.scr === k ? '#fbf4e3' : 'transparent', fg: s.scr === k ? '#1b4d3c' : '#ffffff' });
    const doneSets = s.ex.reduce((a, e) => a + e.sets.filter(x => x.done).length, 0), allSets = s.ex.reduce((a, e) => a + e.sets.length, 0);
    const kg = s.ex.reduce((a, e) => a + e.sets.filter(x => x.done).reduce((b, x) => b + N(x.kg || x.pk) * N(x.reps || x.pr), 0), 0);
    const left = s.target - (D.k || 0), today = s.d === 0;
    const P = [
      { k: 'w', name: 'Weight', why: 'Going up, going down or staying level' },
      { k: 'f', name: 'Food', why: 'Calories and protein, and what is left' },
      { k: 't', name: 'Workouts', why: 'What you lifted, and what to try next time' },
      { k: 's', name: 'Stretches', why: 'With a timer that counts down for you' },
      { k: 'c', name: 'Cardio', why: 'Walks, runs, rides: just the minutes' }];
    const parts = P.map(p => ({ ...p, on: s.parts[p.k], pressed: s.parts[p.k] ? 'true' : 'false', bg: s.parts[p.k] ? '#e3e8fb' : 'transparent', bd: s.parts[p.k] ? '#1f3fbf' : '#8d8a78', mc: s.parts[p.k] ? '#1f3fbf' : '#c9c3b0', tap: S({ parts: { ...s.parts, [p.k]: !s.parts[p.k] } }) }));
    const any = parts.some(p => p.on);
    const lines = [];
    const m1 = b => this.marks(b ? 1 : 0, 1), PEN = '#1f3fbf', EST = '#a84300', by = 'Worked out by Tally';
    const later = () => this.say('The real app opens that day here. This prototype only draws today’s.');
    const stN = today ? s.st.filter(Boolean).length : 0, cdN = today && s.cd;
    if (s.parts.w) lines.push({ key: 'w', name: 'Weight', m: m1(D.w != null), val: D.w != null ? (e.w ? '≈ ' : '') + D.w + ' kg' : '', sub: D.w != null ? e.w ? by : '' : !today ? 'Nothing written' : isNew ? 'Once a day is plenty' : 'Last time 72.4 kg', btn: D.w != null && !e.w ? 'Change' : 'Write', tap: S({ sheet: 'w', iw: e.w ? null : D.w }), num: true, col: e.w ? EST : PEN, mark: D.w == null ? '' : e.w ? 'est' : 'pen' });
    if (s.parts.f) lines.push({ key: 'f', name: 'Food', m: m1(D.k != null || D.fast), val: D.k != null ? (e.k ? '≈ ' : '') + n0(D.k) + ' kcal' : D.fast ? 'Fasting' : '', sub: D.k != null ? (D.fast ? 'Fasting day · ' : '') + (e.k ? by : left >= 0 ? n0(left) + ' left' : n0(-left) + ' over') : D.fast ? 'Nothing to add' : `${n0(s.target)} for ${today ? 'today' : 'the day'}`, psub: D.k != null ? `protein ${e.p ? '≈ ' : ''}${D.p || 0} of 120 g` : '', pc: e.p ? EST : '#5a6058', btn: e.k ? 'Write' : 'Add', tap: S({ sheet: 'f', ik: '', ip: '' }), food: true, col: e.k ? EST : PEN, mark: D.k == null && !D.fast ? '' : e.k && e.p ? 'est' : 'pen' });
    if (s.parts.t) { const n = today ? doneSets : D.wo ? D.wo[1] : 0; lines.push({ key: 't', name: 'Workout', m: this.marks(n, today ? Math.max(allSets, 1) : Math.max(n, 1)), val: '', sub: !today ? D.wo ? `${D.wo[0]} · ${n} sets` : 'Nothing written' : s.ex.length ? `${isNew ? 'My first workout' : 'Push day'} · ${doneSets} of ${allSets} sets` : 'No exercises yet', btn: !today ? 'Open' : s.ex.length && doneSets ? 'Carry on' : 'Start', tap: !today ? later : s.ex.length || !isNew ? go('train') : go('train', 'pick'), wide: true, mark: n ? 'pen' : '' }); }
    if (s.parts.s) lines.push({ key: 's', name: 'Stretches', m: this.marks(stN, 2), val: '', sub: today ? `${stN} of 2 done` : 'Nothing written', btn: 'Open', tap: today ? go('train', 'stretch') : later, mark: stN ? 'pen' : '' });
    if (s.parts.c) lines.push({ key: 'c', name: 'Cardio', m: m1(cdN), val: cdN ? '30 min' : '', sub: !today ? 'Nothing written' : s.cd ? 'Walk' : 'Walk, 30 minutes', btn: 'Open', tap: today ? go('train', 'cardio') : later, mark: cdN ? 'pen' : '' });
    lines.forEach(l => { l.has = !!l.val; l.col = l.col || PEN; l.mk = !!l.mark; l.md = l.mark === 'est' ? 'M2 16q5-8 10 0t10 0' : 'M14 4L10 26'; l.mc = l.mark === 'est' ? EST : PEN; l.plain = !l.num && !l.food; l.showv = !!l.val && !(l.num && !e.w); l.hasp = !!l.psub; l.btnL = `${l.btn}: ${l.name.toLowerCase()}`; });
    const strip = [-6, -5, -4, -3, -2, -1, 0].map(i => { const x = s.days[i], any1 = i === 0 && (doneSets > 0 || s.cd || s.st.some(Boolean)) || !!x.wo || !!x.fast, V = ['w', 'k', 'p'].filter(q => x[q] != null), f = any1 || V.length > 0, some = V.some(q => x.e[q]), all = f && !any1 && V.every(q => x.e[q]); return { l: wd(i, 'short'), n: dt(i).getDate(), lab: full(i) + (all ? ', estimated' : f ? some ? ', written, partly estimated' : ', written' : ', empty'), c: all ? '#a84300' : f ? '#1f3fbf' : '#c9c3b0', d: all ? 'M3 12 q4 -6 8 0 t8 0' : 'M12 4 L10 22', bg: s.d === i ? '#fffdf6' : 'transparent', bd: s.d === i ? '#26312c' : 'transparent', cur: s.d === i ? 'date' : 'false', tap: S({ d: i, iw: null, ik: '', ip: '' }) }; });
    const ex = s.ex.map((e, i) => ({ name: e.name, last: e.last, open: s.open === i, shut: s.open !== i, exp: s.open === i ? 'true' : 'false', m: this.marks(e.sets.filter(x => x.done).length, e.sets.length), sub: e.last ? `Last time ${e.last} at ${e.sets[0].pk} kg` : e.bw ? 'First time: stop when two more would be hard' : 'First time: pick a weight you can lift 8 times', tap: S({ open: s.open === i ? -1 : i }),
      sets: e.sets.map((x, j) => ({ n: j + 1, kg: x.kg, reps: x.reps, pk: x.pk, pr: x.pr, idk: `k${i}-${j}`, idr: `r${i}-${j}`, vk: x.kg, vr: x.reps, phk: e.bw ? 'extra kg' : x.pk + ' kg', lab: `${x.done ? 'Undo' : 'Done'}: ${e.name}, set ${j + 1}`, pressed: x.done ? 'true' : 'false', bg: x.done ? '#1f3fbf' : 'transparent', tick: x.done ? '#ffffff' : '#6b6a5c', fw: x.done ? 'Kalam' : 'inherit', onk: v => this.setEx(a => { a[i].sets[j].kg = v.target.value; }), onr: v => this.setEx(a => { a[i].sets[j].reps = v.target.value; }),
        tap: () => this.setEx(a => { const q = a[i].sets[j]; q.done = !q.done; if (q.done) { q.kg = q.kg || (a[i].bw ? '' : String(q.pk)); q.reps = q.reps || String(q.pr); } }) })),
      add: () => this.setEx(a => { const l = a[i].sets[a[i].sets.length - 1]; a[i].sets.push({ kg: '', reps: '', pk: l ? N(l.kg) || l.pk : 20, pr: l ? N(l.reps) || l.pr : 8, done: false }); }),
      less: () => { const old = s.ex, n = e.sets.length; if (n < 2) { this.say('One set is the least. Use “Take off today” instead.'); return; } this.setEx(a => { a[i].sets.pop(); }); this.say(`Set ${n} removed`, () => this.setState({ ex: old })); },
      off: () => { const old = s.ex; this.setState({ ex: old.filter((_, q) => q !== i) }); this.say(e.name + ' taken off today', () => this.setState({ ex: old })); } }));
    const LIB = [['Bench press', 'Chest', 1], ['Dumbbell row', 'Back', 1], ['Goblet squat', 'Front of legs', 1], ['Push-up', 'Chest', 0, 1], ['Hip thrust', 'Glutes', 0], ['Lat pulldown', 'Back', 0], ['Dumbbell curl', 'Front of arms', 0], ['Crunch', 'Stomach', 0, 1]];
    const lib = LIB.filter(l => (l[0] + l[1]).toLowerCase().includes(s.q.toLowerCase())).map(l => { const inn = s.ex.some(e => e.name === l[0]); return { name: l[0], mus: l[1] + (l[2] ? ' · a good first choice' : ''), btn: inn ? 'Added' : 'Add', btnL: (inn ? 'Added: ' : 'Add: ') + l[0], dis: inn, fg: inn ? '#5a6058' : '#1f3fbf', tap: () => { if (inn) return; this.setState({ det: 'pick', ex: [...s.ex, { name: l[0], last: '', bw: !!l[3], sets: [0, 1, 2].map(() => ({ kg: '', reps: '', pk: l[3] ? 0 : 20, pr: 8, done: false })) }], open: s.ex.length }); this.say(l[0] + ' added to today'); } }; });
    // weight chart: dots are what was typed, the line is worked out
    const W = []; for (let i = 0; i < 21; i++) W.push(73.1 - i * 0.045 + Math.sin(i * 2.3) * 0.28);
    const cx = i => 8 + i * 15.2, cy = v => 12 + (73.6 - v) * 62, sm = W.map((_, i) => 73.05 - i * 0.043);
    const dots = W.filter((_, i) => i % 6 !== 4).map((v, i) => ({ x: cx(W.indexOf(v)), y: cy(v) }));
    const line = sm.map((v, i) => (i ? 'L' : 'M') + cx(i) + ' ' + cy(v).toFixed(1)).join(' ');
    const M = [['Chest', 11], ['Back', 12], ['Shoulders', 9], ['Front of arms', 6], ['Back of arms', 10], ['Front of legs', 10], ['Back of legs', 4], ['Glutes', 8], ['Calves', 0], ['Stomach', 6]];
    const mus = M.map(([name, n]) => ({ name, n, w: Math.min(100, n / 20 * 100) + '%', c: n >= 10 ? '#1b4d3c' : '#b9b196', note: n >= 10 ? 'enough' : n ? `${10 - n} more would be enough` : 'none yet' }));
    const hist = [0, -1, -2, -3, -4, -5, -6].map(i => { const x = s.days[i]; return { day: `${wd(i, 'short')} ${dt(i).getDate()}`, w: x.w != null ? (x.e.w ? '≈ ' : '') + x.w : '–', k: x.k != null ? (x.e.k ? '≈ ' : '') + n0(x.k) : x.fast ? 'Fasting' : '–', p: x.p != null ? (x.e.p ? '≈ ' : '') + x.p : '–', cw: x.e.w ? EST : PEN, ck: x.e.k ? EST : PEN, cp: x.e.p ? EST : PEN, tap: S({ d: i, scr: 'today', det: null, iw: null, ik: '', ip: '' }) }; });
    const rates = [['Lose faster', -0.5, 1825], ['Lose slowly', -0.25, 2100], ['Stay level', 0, 2375], ['Gain slowly', 0.25, 2650], ['Gain faster', 0.5, 2925]].map((r, i) => ({ name: r[0], sub: r[1] ? `${r[1] > 0 ? '+' : '−'}${Math.abs(r[1])} kg a week` : 'keep this weight', pressed: s.rate === i ? 'true' : 'false', bg: s.rate === i ? '#e3e8fb' : 'transparent', bd: s.rate === i ? '#1f3fbf' : '#8d8a78', tap: S({ rate: i }), k: r[2] }));
    const rec = rates[s.rate].k;
    let need = Math.max(0, (N(s.goal) - s.bar) / 2); const pl = []; [25, 20, 15, 10, 5, 2.5, 1.25].forEach(p => { while (need >= p - 0.001 && pl.length < 8) { pl.push({ t: String(p), h: 44 + p * 3.2 + 'px', c: { 25: '#b3261e', 20: '#1f3fbf', 15: '#e0a800', 10: '#1b6b45' }[p] || '#4a4f4a', fg: p === 15 ? '#26312c' : '#fff' }); need -= p; } });
    const G = ['Dumbbells', 'Barbell', 'Bench', 'Squat rack', 'Cable machine', 'Pull-up bar', 'Leg press', 'Resistance bands'];
    const gym = G.map((name, i) => ({ name, pressed: s.gym[i] ? 'true' : 'false', bg: s.gym[i] ? '#e3e8fb' : 'transparent', bd: s.gym[i] ? '#1f3fbf' : '#8d8a78', mark: s.gym[i] ? '✓' : '', tap: S({ gym: { ...s.gym, [i]: !s.gym[i] } }) }));
    const stre = [['Hip flexor stretch', '2 × 45 seconds'], ['Pigeon stretch', '1 × 60 seconds']].map((x, i) => ({ name: x[0], sub: x[1], lab: 'Done: ' + x[0], pressed: s.st[i] ? 'true' : 'false', bg: s.st[i] ? '#1f3fbf' : 'transparent', tick: s.st[i] ? '#fff' : '#6b6a5c', tap: S({ st: s.st.map((v, q) => q === i ? !v : v) }) }));
    // pages that keep today's controls, listed rather than drawn
    const KEEP = {
      str: ['Strength', 'How each lift is going, one line per exercise.', ['Up to 8 exercises on one chart', '14, 28, 91 days or everything', 'Your records', 'Next target for each lift', 'Total lifted today']],
      size: ['Body size and fat', 'Nine measurements and a body fat estimate. All optional.', ['Neck, shoulders, chest, arm, forearm, waist, hips, thigh, calf', 'Body fat worked out from your measurements, or typed by you', 'Chart of every measurement']],
      act: ['Stretch and cardio charts', 'Seconds held and minutes moved over time.', ['Pick which stretches or cardio to show', '14, 28, 91 days or everything', 'Which muscles you stretched this week']],
      wk: ['My week', 'What is planned on each day.', ['Monday: Push day', 'Wednesday: Legs', 'Friday: Pull day', 'Copy a day to other days, with undo']],
      rt: ['Routines', 'Your named workouts, stretch lists and cardio lists.', ['Make, rename, edit or remove a routine', 'Choose its weekdays', 'Link exercises into a superset', 'How weights go up, and lighter weeks', 'Travel plan: other routines between two dates']],
      coll: ['My exercises', 'Everything you have used or made.', ['Search', 'Edit name, muscles and rep range', 'Make your own exercise', 'Copy one exercise’s settings to others', 'Remove or bring back']],
      me: ['About me', 'Used for your starting calorie estimate and body fat.', ['Height', 'Age', 'Male or female', 'How active your week is', 'Protein aim, or your own number']],
      look: ['Text size and colours', 'Saved on this device.', ['Text from 90% to 150%', 'Font style', 'Ready-made colours', 'Change any single colour']],
      help: ['How to use Tally', 'Short answers, and the tour whenever you want it.', ['Take the tour', 'Why you don’t have to log perfectly', 'Where every number comes from', 'About Tally']],
      ver: ['Install and updates', 'Put Tally on your home screen, and see what changed.', ['Install on this device', 'Check for an update', 'Automatic check on or off', 'Update log']],
      sup: ['Support Tally', 'Tally is free for everyone, always.', ['Ko-fi', 'EasyDonate, in Thailand']]
    };
    const DRAWN = { parts: 'What I write down', cal: 'Calories to eat', mus: 'Sets for each muscle', hist: 'All days', plates: 'Plate calculator', gym: 'My gym', back: 'Backup and moving phone', pick: 'Add an exercise', stretch: 'Stretches', cardio: 'Cardio' };
    const row = (scr, k, name, sub, off) => ({ name, sub, off: !!off, tap: go(scr, k), fg: off ? '#5a6058' : '#26312c', bg: det === k ? '#e3e8fb' : 'transparent' });
    let det = s.det; if (DESK && !det) det = { progress: isNew ? null : 'cal', more: 'gym', train: s.ex.length ? null : 'pick' }[s.scr] || null;
    const keep = KEEP[det], dn = keep ? keep[0] : DRAWN[det] || '';
    const progress = [
      row('progress', 'cal', 'Calories to eat', isNew ? 'Needs about two weeks of weight and food' : `You aim for ${n0(s.target)} a day`, isNew),
      row('progress', 'mus', 'Sets for each muscle', isNew ? 'Fills up as you tick off sets' : '4 of 10 had enough in the last week', isNew),
      row('progress', 'str', 'Strength', isNew ? 'Needs the same exercise on two days' : 'Bench press up 5 kg in three weeks', isNew),
      row('progress', 'size', 'Body size and fat', 'Optional. Needs a tape measure', true),
      row('progress', 'act', 'Stretch and cardio charts', isNew ? 'Nothing written yet' : 'Minutes and seconds over time', isNew),
      row('progress', 'hist', 'All days', 'Every day you have written, to read or correct')];
    const more = [row('more', 'parts', 'What I write down', parts.filter(p => p.on).map((p, i) => i ? p.name.toLowerCase() : p.name).join(', ') || 'Nothing picked'), row('more', 'me', 'About me', 'Height, age, activity, protein'), row('more', 'gym', 'My gym', 'Tick what you have, and get exercises that fit'), row('more', 'back', 'Backup and moving phone', s.backed ? 'Saved today' : 'Nothing saved yet. Your log is only on this device'), row('more', 'look', 'Text size and colours', 'Make it bigger, or your own'), row('more', 'help', 'How to use Tally', 'The tour, and where numbers come from'), row('more', 'ver', 'Install and updates', 'Version 10.5'), row('more', 'sup', 'Support Tally', 'Free, always')];
    const tools = [row('train', 'stretch', 'Stretches', 'With a countdown'), row('train', 'cardio', 'Cardio', 'Minutes only'), row('train', 'plates', 'Plate calculator', 'What to load on each side'), row('train', 'wk', 'My week', 'Plan and copy days'), row('train', 'rt', 'Routines', 'Workouts you repeat, and travel plans'), row('train', 'coll', 'My exercises', 'Edit, or make your own')];
    const real = [-1, -2, -3, -4, -5, -6].map(i => s.days[i]).filter(x => x.p != null && !x.e.p), avg = Math.round(real.reduce((a, x) => a + x.p, 0) / Math.max(real.length, 1));
    const week = (allSets && doneSets === allSets ? 'One of three planned workouts is done. Next is legs, on Wednesday.' : doneSets ? 'You have started the first of three planned workouts.' : 'Three workouts are planned: today, Wednesday and Friday. None is done yet.') + (real.length ? ` Protein is averaging ${avg} g a day, ${avg >= 120 ? 'which is enough' : 'a little under your 120 g'}.` : '');
    const goalT = s.target === 2100 ? 'You are losing about 0.3 kg a week, which is what you asked for. Keep eating about 2,100 kcal a day.' : `You have been losing about 0.3 kg a week. You now aim for ${n0(s.target)} kcal a day, so give it two weeks to show.`;
    const inTrain = s.scr === 'train', rest = s.left != null;
    const mm = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
    const hip = kg / 2500, cmp = kg >= 1200 ? ' That is about ' + (kg >= 2500 ? (Math.round(hip * 2) / 2) + ' hippos.' : 'a small car.') : '';
    return {
      isStart: s.scr === 'start', app: s.scr !== 'start', isToday: s.scr === 'today' && !s.det, isTrain: s.scr === 'train' && !s.det, isProg: s.scr === 'progress' && !s.det, isMore: s.scr === 'more' && !s.det, isDet: !!s.det && s.scr !== 'today',
      dToday: s.scr === 'today', dTrain: s.scr === 'train', dProg: s.scr === 'progress', dMore: s.scr === 'more', dDet: !!det && s.scr !== 'today', dRest: s.scr === 'train' && s.ex.length > 0, dSide: s.scr === 'train' && !det, dEmpty: s.scr === 'progress' && !det,
      tabs: [tab('today', 'Today', 'M5 4v16M9.5 4v16M14 4v16M18.5 4v16M2.5 17.5 21.5 6'), tab('train', 'Train', 'M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11'), tab('progress', 'Progress', 'M3 5v15h18M6.5 15.5l4.5-5 3.5 3 5.5-7'), tab('more', 'More', 'M4 6.5h16M4 12h16M4 17.5h16')],
      parts, any, none: !any, begin: go('today'), all: () => this.setState({ parts: { w: true, f: true, t: true, s: true, c: true }, scr: 'today' }), offParts: parts.filter(p => !p.on), hasOff: parts.some(p => !p.on),
      startBg: any ? '#1f3fbf' : '#6b6a5c', startTxt: any ? 'Open my book' : 'Pick at least one',
      date: full(s.d), when: today ? 'Today' : s.d === -1 ? 'Yesterday' : -s.d + ' days ago', notToday: !today, back: S({ d: 0 }), strip, lines, week, showBak: !isNew && today && !s.backed && !s.bakL, toBack: go('more', 'back'), bakNo: () => { this.setState({ bakL: true }); this.say('Hidden until you next open Tally', () => this.setState({ bakL: false })); }, loadB: () => this.say('This would open your files (example)'), toHist: go('progress', 'hist'),
      tip: !any ? 'Nothing is switched on. Pick a line below to start writing.' : isNew ? (D.w == null && D.k == null && !D.fast && !doneSets && !stN && !cdN ? 'Start with any line. The rest can stay empty.' : 'That is your first mark. Come back tomorrow and add another.') : goalT, tipT: isNew ? 'First day' : 'How it is going', seasoned: !isNew, isNew,
      sheet: !!s.sheet, sw: s.sheet === 'w', sf: s.sheet === 'f', close: S({ sheet: null, iw: null, ik: '', ip: '' }), iw: s.iw ?? '', ik: s.ik, ip: s.ip, oiw: e => this.setState({ iw: e.target.value }), oik: e => this.setState({ ik: e.target.value }), oip: e => this.setState({ ip: e.target.value }),
      dwv: s.iw ?? (e.w ? '' : D.w ?? ''), dk: D.k != null ? (e.k ? '≈ ' : '') + n0(D.k) : '0', barC: e.k ? EST : PEN, dleft: left >= 0 ? n0(left) + ' kcal left' : n0(-left) + ' kcal over', targetT: n0(s.target), pct: Math.min(100, (D.k || 0) / s.target * 100) + '%', fNote: e.k ? 'Tally worked this day out. What you add here takes its place.' : `${left >= 0 ? n0(left) + ' kcal left' : n0(-left) + ' kcal over'} of ${n0(s.target)}. A guess is fine, as long as you guess the same way each time.`, tNote: D.fast ? 'This is a fasting day.' : e.k ? 'Tally worked this day out from the days around it.' : isNew ? '2,000 is a common starting point, not your number yet. Tally works out yours after about two weeks.' : 'Worked out from your own logs.',
      saveW: () => { const v = Math.round(N(s.iw ?? (e.w ? '' : D.w)) * 10) / 10; if (v >= 20 && v <= 400) this.put({ w: v }, 'Weight saved'); else this.say(v ? 'That doesn’t look like a weight in kg' : 'Type your weight first'); },
      saveF: () => { const k = Math.round(N(s.ik)), p = Math.round(N(s.ip)), o = {}; if (k) o.k = (e.k ? 0 : D.k || 0) + k; if (p) o.p = (e.p ? 0 : D.p || 0) + p; if (k || p) this.put(o, 'Food added'); else this.say('Type calories or protein first'); },
      minus: S({ iw: (Math.round(((N(s.iw) || D.w || 72.4) - 0.1) * 10) / 10).toString() }), plus: S({ iw: (Math.round(((N(s.iw) || D.w || 72.4) + 0.1) * 10) / 10).toString() }), hasF: D.k != null && !e.k || D.p != null && !e.p, clearF: () => { this.put({ k: null, p: null }, 'Food cleared for this day'); },
      toSize: go('progress', 'size'), fastT: D.fast ? 'Not a fasting day' : 'Fasting day', fast: () => { const old = s.days, y = { ...D, e: { ...e }, fast: !D.fast }; if (y.fast) ['k', 'p'].forEach(f => { if (y.e[f]) { y[f] = null; delete y.e[f]; } }); this.setState({ days: { ...old, [s.d]: y }, sheet: null, ik: '', ip: '' }); this.say(y.fast ? 'Marked as a fasting day' : 'Fasting mark removed', () => this.setState({ days: old })); },
      ex, hasEx: !!s.ex.length, noEx: !s.ex.length, session: s.ex.length ? isNew ? 'My first workout' : 'Push day' : 'No workout yet', lifted: doneSets && !kg ? `${doneSets} ${doneSets === 1 ? 'set' : 'sets'} done.` : doneSets ? `${n0(kg)} kg lifted in ${doneSets} ${doneSets === 1 ? "set" : "sets"}.${cmp}` : 'Tick a set when you finish it. It saves straight away.', toPick: go('train', 'pick'), tools, toRt: go('train', 'rt'),
      restT: mm(s.left ?? s.rest), resting: s.left != null, idle: s.left == null, restGo: () => this.restGo(), restStop: () => { clearInterval(this.tm); this.setState({ left: null }); }, r15: S({ left: Math.max(1, (s.left || 0) - 15) }), r30: S({ left: (s.left || 0) + 30 }), restLen: [60, 90, 120, 180].map(v => ({ t: mm(v), pressed: s.rest === v ? 'true' : 'false', bg: s.rest === v ? '#e3e8fb' : 'transparent', bd: s.rest === v ? '#1f3fbf' : '#8d8a78', tap: S({ rest: v }) })),
      progress, more, chart: { dots, line }, detT: dn, dback: S({ det: null }), backT: { train: 'Train', progress: 'Progress', more: 'More', today: 'Today' }[s.scr],
      isParts: det === 'parts', isKeep: !!keep, keepI: keep ? keep[1] : '', keepL: keep ? keep[2].map(t => ({ t })) : [], isCal: det === 'cal' && !isNew, calNo: det === 'cal' && isNew, isMus: det === 'mus', isHist: det === 'hist', isPlates: det === 'plates', isGym: det === 'gym', isBack: det === 'back', isPick: det === 'pick', isStre: det === 'stretch', isCard: det === 'cardio',
      rates, rec: n0(rec), recDis: s.target === rec, recBg: s.target === rec ? '#e3e8fb' : '#1f3fbf', recFg: s.target === rec ? '#26312c' : '#ffffff', recBtn: s.target === rec ? 'This is your number now' : `Use ${n0(rec)}`, useRec: () => { const o = s.target; this.setState({ target: rec }); this.say('Now aiming for ' + n0(rec), () => this.setState({ target: o })); }, own: s.own, oown: e => this.setState({ own: e.target.value }), useOwn: () => { const o = s.target, v = Math.round(N(s.own)); if (v >= 500 && v <= 10000) { this.setState({ target: v, own: '' }); this.say('Now aiming for ' + n0(v), () => this.setState({ target: o })); } else this.say(v ? 'That doesn’t look like calories for a day' : 'Type a number first'); },
      mus: isNew ? mus.map(m => ({ ...m, n: 0, w: '0%', note: 'none yet' })) : mus, hist, plates: pl, goal: s.goal, ogoal: e => this.setState({ goal: e.target.value }), plNote: N(s.goal) < s.bar ? `The bar alone is ${s.bar} kg.` : need > 0.01 ? `${Math.round(need * 200) / 100} kg can’t be made with these plates.` : 'On each side, biggest plate first.', bars: [20, 15, 10].map(b => ({ t: b + ' kg bar', pressed: s.bar === b ? 'true' : 'false', bg: s.bar === b ? '#e3e8fb' : 'transparent', bd: s.bar === b ? '#1f3fbf' : '#8d8a78', tap: S({ bar: b }) })),
      gym, lib, q: s.q, oq: e => this.setState({ q: e.target.value }), noLib: !lib.length, stre, cdM: s.cd ? 'true' : 'false', cdB: s.cd ? '#1f3fbf' : 'transparent', cdT: s.cd ? '#fff' : '#6b6a5c', cdTap: S({ cd: !s.cd }), backup: () => { this.setState({ backed: true }); this.say('Backup file saved (example)'); }, backL: s.backed ? 'Last saved today.' : 'You have not saved a backup yet.', toTrain: go('train'),
      toast: !!s.toast, toastT: s.toast, toastTop: s.sheet ? '18px' : 'auto', toastB: s.sheet ? 'auto' : inTrain && !DESK && s.ex.length && (!s.det || rest) ? rest ? '146px' : '198px' : '84px', showRest: inTrain && s.ex.length > 0 && !s.det || inTrain && rest, backTools: inTrain && s.ex.length > 0, hasUndo: !!s.undo, undo: () => { if (s.undo) s.undo(); this.setState({ toast: '', undo: null }); }
    };
  }
}
