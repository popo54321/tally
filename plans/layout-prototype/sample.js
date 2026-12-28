// Made-up sample data, kept in memory only: nothing typed in the prototype is stored or sent.
// #new-person opens it as someone new, with the welcome letter and tour. The sample's dates are moved to end today.
(function () {
  const new_ = location.hash === '#new-person', m = new Map();
  const put = (k, v) => m.set(k, v);
  if (new_) put('tally:seenVersion:v1', '9999');
  else {
    const src = window.TALLY_SAMPLE, day = 864e5, iso = d => { const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
    const days = JSON.parse(src['tally:entries:v1']), last = days[days.length - 1].date, now = new Date(); now.setHours(12, 0, 0, 0);
    const by = Math.ceil(Math.round((now - new Date(last + 'T12:00:00')) / day) / 7) * 7;   // whole weeks, so weekdays still match the routines
    const move = s => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + by); return iso(d); }, today = iso(now);
    for (const k in src) put(k, src[k].replace(/\b20\d\d-\d\d-\d\d\b/g, move));
    const kept = days.map(e => Object.assign({}, e, { date: move(e.date) })).filter(e => e.date < today);
    put('tally:entries:v1', JSON.stringify(kept));
    put('tally:aboutSeen:v1', '1'); put('tally:tourSeen:v1', '1'); put('tally:seenVersion:v1', '9999');
  }
  window.storage = {
    async get(k) { return m.has(k) ? { value: m.get(k) } : null; }, async set(k, v) { m.set(k, v); }, async delete(k) { m.delete(k); },
    async list(p) { return { keys: [...m.keys()].filter(k => !p || k.startsWith(p)) }; },
  };
  try { localStorage.setItem('tally:seenVersion:v1', '9999'); } catch (e) { /* no storage in this frame: fine */ }
})();
