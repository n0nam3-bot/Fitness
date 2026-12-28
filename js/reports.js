// Strength chart, monthly summary, and calendar reminder. All on device.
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
  return events.length ? ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Unbenched//EN', ...events, 'END:VCALENDAR', ''].join('\r\n') : null;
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
      <h2>Calendar reminders</h2><label class="field"><span>Workout time</span><input type="time" id="reminderTime" value="18:00"></label><button type="button" class="button button-secondary" id="reminderFile">Download calendar file</button><p class="muted">Repeats weekly on your training days. Download again if the schedule changes.</p>`;
  };
  panel.addEventListener('click', e => {
    if (e.target.id !== 'reminderFile') return;
    const file = calendarFile(state().routines, panel.querySelector('#reminderTime').value || '18:00');
    if (file) download('workouts.ics', file); else toast('Generate a plan with a weekly schedule first.', true);
  });
  panel.addEventListener('change', e => {
    if (e.target.id === 'reportExercise') { picked = e.target.value; render(); }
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
