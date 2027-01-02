// Pain history by body area, built from check-ins and workouts already saved.
const DAY = 864e5;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tally = names => Object.entries(names.reduce((n, name) => ({ ...n, [name]: (n[name] || 0) + 1 }), {}))
  .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, n]) => `${esc(name)}${n > 1 ? ` (${n})` : ''}`).join(', ');

export function painHistory(history = [], checks = [], now = Date.now()) {
  const key = (session, e) => `${session.startedAt}|${e.name}`;
  const events = [], loads = (e, area) => Boolean(area) && e.avoid?.includes(area) && e.logs?.length;
  for (const session of history) {
    const earlier = [];
    for (const ex of session.exercises || []) {
      if (ex.painArea || ex.logs?.some(l => l.pain)) {
        const area = ex.painArea || '';
        events.push({ at: Date.parse(session.startedAt), area, during: ex.name, before: earlier.filter(e => loads(e, area)).map(e => key(session, e)) });
      }
      earlier.push(ex);
    }
  }
  for (const check of checks) {
    if (!(Number(check.pain) > 0)) continue;
    const at = Date.parse(check.date), area = check.painArea || '';
    const recent = history.filter(s => { const gap = at - Date.parse(s.startedAt); return gap > 0 && gap <= 2 * DAY; });
    events.push({ at, area, score: Number(check.pain), before: recent.flatMap(s => (s.exercises || []).filter(e => loads(e, area)).map(e => key(s, e))) });
  }
  const areas = new Map();
  for (const event of events) {
    if (!(now - event.at < 56 * DAY)) continue;
    if (!areas.has(event.area)) areas.set(event.area, []);
    areas.get(event.area).push(event);
  }
  return [...areas].map(([area, list]) => {
    const days = from => new Set(list.filter(e => (now - e.at < 28 * DAY) === from).map(e => new Date(e.at).toDateString())).size;
    const scores = list.filter(e => e.score).map(e => e.score);
    return { area, recent: days(true), earlier: days(false), last: Math.max(...list.map(e => e.at)),
      score: scores.length ? Math.round(scores.reduce((a, b) => a + b) / scores.length * 10) / 10 : null,
      during: list.map(e => e.during).filter(Boolean), // one count per workout, however many reports followed it
      before: [...new Set(list.flatMap(e => e.before))].map(k => k.slice(k.indexOf('|') + 1)) };
  }).sort((a, b) => b.recent - a.recent || b.last - a.last);
}

export function painPanel(history, checks) {
  const rows = painHistory(history, checks).map(r => {
    const label = r.area ? r.area.replace('_', ' ').replace(/^./, c => c.toUpperCase()) : 'Area not recorded';
    const date = new Date(r.last).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    return `<h3>${esc(label)}</h3><p>Days with pain: ${r.recent} in the last 4 weeks, ${r.earlier} in the 4 before. Last: ${date}.${r.score ? ` Check-in average ${r.score} of 10.` : ''}</p>`
      + `${r.during.length ? `<p class="muted">Reported during: ${tally(r.during)}</p>` : ''}${r.before.length ? `<p class="muted">Done beforehand: ${tally(r.before)}</p>` : ''}`;
  }).join('');
  return `<h2>Pain history</h2>${rows ? `${rows}<p class="muted">Coming before pain does not show an exercise caused it.</p>` : '<p class="muted">No pain logged in the last 8 weeks.</p>'}`;
}
