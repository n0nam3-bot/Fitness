// Strength chart, monthly summary, calendar reminder and Strong/Hevy CSV import. All on device.
import { normalizeWeekSchedule } from './schedule.js';
const LB = 0.45359237;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const when = s => new Date(s.finishedAt || s.startedAt);
const work = ex => (ex.logs || []).filter(l => l.kind !== 'warmup');
export function monthSummary(history, now = new Date()) {
  const of = offset => {
    const m = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const list = history.filter(s => when(s).getMonth() === m.getMonth() && when(s).getFullYear() === m.getFullYear());
    const sets = list.flatMap(s => s.exercises.flatMap(work));
    return { workouts: list.length, sets: sets.length, volume: sets.reduce((n, l) => n + l.weight * l.reps, 0) };
  };
  return { now: of(0), last: of(1) };
}
// Best estimated 1RM per workout, from sets of 1 to 12 reps.
export function strengthSeries(history, id) {
  return [...history].sort((a, b) => when(a) - when(b)).flatMap(s => {
    const best = Math.max(0, ...s.exercises.filter(e => e.id === id).flatMap(work).filter(l => l.weight > 0 && l.reps >= 1 && l.reps <= 12 && !l.pain).map(l => l.weight * (1 + l.reps / 30)));
    return best ? [{ date: when(s), value: best }] : [];
  });
}
export function calendarFile(routines, time, now = new Date()) {
  const pad = n => String(n).padStart(2, '0'), [h, m] = time.split(':');
  const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const events = (routines?.sessions?.length ? normalizeWeekSchedule(routines.weekSchedule, routines.sessions.length) : []).flatMap((day, i) => {
    if (day < 0 || !routines.sessions?.[day]) return [];
    const d = new Date(now); d.setDate(d.getDate() + (i - (d.getDay() + 6) % 7 + 7) % 7);
    const name = String(routines.sessions[day].name || 'Workout').replace(/[\\;,]/g, '\\$&');
    return ['BEGIN:VEVENT', `UID:fitness-day${i}@local`, `DTSTAMP:${stamp}`, `DTSTART:${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${h}${m}00`, 'DURATION:PT1H', 'RRULE:FREQ=WEEKLY', `SUMMARY:${name}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${name}`, 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT'];
  });
  return events.length ? ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fitness//EN', ...events, 'END:VCALENDAR', ''].join('\r\n') : null;
}
function rows(text) {
  const clean = text.replace(/^\uFEFF/, ''), first = clean.split('\n')[0];
  const sep = first.split(';').length > first.split(',').length ? ';' : ',';
  const out = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) { if (c !== '"') cell += c; else if (clean[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === sep) { out.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { out.at(-1).push(cell); cell = ''; out.push([]); }
    else if (c !== '\r') cell += c;
  }
  out.at(-1).push(cell);
  return out.filter(r => r.length > 1);
}
const words = name => name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').sort().join(' ');
// Strong and Hevy names that differ from ours.
const ALIASES = Object.entries({ squat: 'Squat (Barbell)', 'front-squat': 'Front Squat (Barbell)', deadlift: 'Deadlift (Barbell)', rdl: 'Romanian Deadlift (Barbell)', 'db-rdl': 'Romanian Deadlift (Dumbbell)',
  ohp: 'Overhead Press (Barbell)', 'db-ohp': 'Overhead Press (Dumbbell)|Shoulder Press (Dumbbell)', 'db-bench': 'Bench Press (Dumbbell)', 'incline-db': 'Incline Bench Press (Dumbbell)', 'incline-bb': 'Incline Bench Press (Barbell)',
  'lat-pulldown': 'Lat Pulldown (Cable)', 'cable-row': 'Seated Row (Cable)|Seated Cable Row', 'bb-row': 'Bent Over Row (Barbell)', 'bb-curl': 'Bicep Curl (Barbell)', curl: 'Bicep Curl (Dumbbell)', 'hammer-curl': 'Hammer Curl (Dumbbell)',
  lateral: 'Lateral Raise (Dumbbell)', 'leg-extension': 'Leg Extension (Machine)', 'leg-curl': 'Seated Leg Curl (Machine)', 'leg-press': 'Leg Press (Machine)', pressdown: 'Triceps Pushdown', 'hip-thrust': 'Hip Thrust (Barbell)' });
// unit is used only when the file does not name one (Strong).
export function parseImport(text, unit, library = []) {
  const [head, ...body] = rows(text);
  const at = (...names) => head?.findIndex(h => names.includes(h.trim().toLowerCase())) ?? -1;
  const date = at('date', 'start_time'), name = at('exercise name', 'exercise_title'), reps = at('reps'), title = at('workout name', 'title');
  const kg = at('weight_kg'), lb = at('weight_lbs'), plain = at('weight'), rpe = at('rpe'), type = at('set_type'), order = at('set order');
  if (date < 0 || name < 0 || reps < 0) throw new Error('This does not look like a Strong or Hevy workout export.');
  const known = new Map(library.map(e => [words(e.name), e]));
  for (const [id, names] of ALIASES) for (const other of names.split('|')) {
    const ours = library.find(e => e.id === id);
    if (ours && !known.has(words(other))) known.set(words(other), ours);
  }
  const sessions = new Map();
  for (const r of body) {
    const stamp = new Date(r[date].includes(',') ? r[date].replace(',', '') : r[date].replace(' ', 'T'));
    const count = Math.round(Number(r[reps]));
    if (!r[name] || !(count > 0) || Number.isNaN(stamp.getTime())) continue;
    const raw = Number(String(r[kg >= 0 ? kg : lb >= 0 ? lb : plain] || 0).replace(',', '.')) || 0;
    const weight = Math.round(raw * (kg < 0 && (lb >= 0 || unit === 'lb') ? LB : 1) * 100) / 100;
    const iso = stamp.toISOString(), key = iso + (r[title] || '');
    if (!sessions.has(key)) sessions.set(key, { id: `import-${key}`, routineName: r[title] || 'Imported workout', focus: 'Imported', startedAt: iso, finishedAt: iso, exercises: [] });
    const session = sessions.get(key), match = known.get(words(r[name]));
    const id = match?.id || `import-${words(r[name]).replaceAll(' ', '-')}`;
    let ex = session.exercises.find(e => e.id === id);
    if (!ex) session.exercises.push(ex = { id, name: match?.name || r[name], muscle: match?.muscle || 'Other', logs: [] });
    const warm = /warm/i.test(r[type] || '') || r[order] === 'W';
    ex.logs.push({ weight, reps: count, rpe: Number(r[rpe]) || 0, pain: false, kind: warm ? 'warmup' : 'working', loggedAt: iso });
  }
  for (const s of sessions.values()) for (const ex of s.exercises) ex.sets = work(ex).length;
  return [...sessions.values()];
}
function download(name, text) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), download: name });
  link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export function initReports({ state, save, toast, library }) {
  const panel = document.querySelector('#reportsPanel');
  let picked = '';
  const render = () => {
    const { settings, sessions } = state(), history = sessions.history;
    const unit = settings.unit === 'lb' ? 'lb' : 'kg', show = v => Math.round(unit === 'lb' ? v / LB : v).toLocaleString();
    const names = new Map(history.flatMap(s => s.exercises.map(e => [e.id, e.name])).filter(([id]) => strengthSeries(history, id).length));
    if (!names.has(picked)) picked = names.keys().next().value || '';
    const series = strengthSeries(history, picked), values = series.map(p => p.value), low = Math.min(...values), span = Math.max(...values) - low || 1;
    const points = values.map((v, i) => `${8 + i * 284 / Math.max(1, values.length - 1)},${92 - (v - low) / span * 80}`);
    const chart = series.length ? `<svg viewBox="0 0 300 100" role="img" aria-label="Estimated one rep max from ${show(values[0])} to ${show(values.at(-1))} ${unit}"><polyline points="${points.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3"/>${points.map(p => `<circle r="3.5" fill="var(--accent)" cx="${p.split(',')[0]}" cy="${p.split(',')[1]}"/>`).join('')}</svg><p>Estimated 1RM: ${show(values[0])} to ${show(values.at(-1))} ${unit} over ${series.length} workout${series.length > 1 ? 's' : ''}.</p>` : '<p class="muted">Log a weighted set of 1 to 12 reps to see your strength chart.</p>';
    const m = monthSummary(history);
    panel.innerHTML = `<h2>This month</h2><p><strong>${m.now.workouts}</strong> workouts, <strong>${m.now.sets}</strong> sets, <strong>${show(m.now.volume)} ${unit}</strong> lifted.</p><p class="muted">Last month: ${m.last.workouts} workouts, ${m.last.sets} sets, ${show(m.last.volume)} ${unit}.</p>
      <h2>Strength</h2>${names.size ? `<label class="field"><span>Exercise</span><select id="reportExercise">${[...names].map(([id, n]) => `<option value="${esc(id)}"${id === picked ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}${chart}
      <h2>Calendar reminders</h2><label class="field"><span>Workout time</span><input type="time" id="reminderTime" value="18:00"></label><button type="button" class="button button-secondary" id="reminderFile">Download calendar file</button><p class="muted">Repeats weekly on your training days. Download again if the schedule changes.</p>
      <h2>Import from Strong or Hevy</h2><label class="field"><span>Weight unit in a Strong file</span><select id="importUnit"><option value="kg">kg</option><option value="lb"${unit === 'lb' ? ' selected' : ''}>lb</option></select></label><label class="field"><span>CSV file</span><input type="file" id="importCsv" accept=".csv,text/csv"></label><p class="muted">Sets without reps, such as timed holds or cardio, are not imported.</p>`;
  };
  panel.addEventListener('click', e => {
    if (e.target.id !== 'reminderFile') return;
    const file = calendarFile(state().routines, panel.querySelector('#reminderTime').value || '18:00');
    if (file) download('workouts.ics', file); else toast('Generate a plan with a weekly schedule first.', true);
  });
  panel.addEventListener('change', async e => {
    if (e.target.id === 'reportExercise') { picked = e.target.value; return render(); }
    if (e.target.id !== 'importCsv' || !e.target.files[0]) return;
    try {
      const have = new Set(state().sessions.history.map(s => s.startedAt));
      const fresh = parseImport(await e.target.files[0].text(), panel.querySelector('#importUnit').value, library()).filter(s => !have.has(s.startedAt));
      const all = [...state().sessions.history, ...fresh].sort((a, b) => when(a) - when(b));
      if (!fresh.length) return toast('No new workouts found in that file.', true);
      if (!confirm(`Import ${fresh.length} workouts?${all.length > 250 ? ` Only the newest 250 are kept, so ${all.length - 250} of the oldest will be dropped. Export a backup first if you need them.` : ''}`)) return;
      state().sessions.history = all.slice(-250); save(); location.reload();
    } catch (error) { toast(error.message, true); }
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-view="progress"]')) render(); });
  render();
}

// Nudge after three workouts when nothing has been backed up for 14 days.
export function needsBackup(settings, history, now = Date.now()) {
  const seen = Math.max(0, ...[settings.lastBackupAt, settings.backupSnoozedAt].map(v => Date.parse(v) || 0));
  return history.length >= 3 && now - seen > 14 * 864e5;
}
export function initBackupReminder({ state, save }) {
  const box = document.querySelector('#backupNotice');
  const render = () => { box.hidden = !needsBackup(state().settings, state().sessions.history); };
  box.addEventListener('click', event => {
    if (event.target.closest('[data-snooze]')) { state().settings.backupSnoozedAt = new Date().toISOString(); save(); render(); }
  });
  document.addEventListener('click', event => { if (event.target.closest('[data-view="overview"]')) render(); });
  render();
}
