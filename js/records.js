// Last session and personal bests, worked out from saved logs. Nothing extra is stored.
// Weighted sets compare by estimated 1RM (reps capped at 12); bodyweight sets compare by reps.
export const score = log => log.weight > 0 ? log.weight * (1 + Math.min(log.reps, 12) / 30) : log.reps / 1000;
const counts = log => log.kind !== 'warmup' && !log.pain;
const past = (history, id) => [...history].sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)))
  .map(s => s.exercises.filter(e => e.id === id).flatMap(e => e.logs || []).filter(l => l.kind !== 'warmup')).filter(sets => sets.length);
export const lastSets = (history, id) => past(history, id)[0] || [];
export function bestSet(history, id) {
  return past(history, id).flat().filter(counts).sort((a, b) => score(b) - score(a))[0] || null;
}
// True when set number i beats every earlier set. A first-ever session does not count.
export function isRecord(history, exercise, i) {
  const log = exercise.logs[i], best = bestSet(history, exercise.id);
  if (!log || !best || !counts(log)) return false;
  return [best, ...exercise.logs.slice(0, i).filter(counts)].every(other => score(log) > score(other) + 1e-9);
}
// Totals for the finish screen. History must not yet include the session.
export function sessionSummary(history, session) {
  const work = session.exercises.flatMap(ex => ex.logs.filter(log => log.kind !== 'warmup'));
  const records = session.exercises.flatMap(ex => {
    const i = ex.logs.reduce((found, _, n) => isRecord(history, ex, n) ? n : found, -1);
    return i < 0 ? [] : [{ name: ex.name, weight: ex.logs[i].weight, reps: ex.logs[i].reps }];
  });
  return { minutes: Math.max(1, Math.round((Date.parse(session.finishedAt) - Date.parse(session.startedAt)) / 6e4)),
    sets: work.length, volume: work.reduce((sum, log) => sum + log.weight * log.reps, 0), records };
}
// Weeks in a row (Monday start) with at least one workout, so rest days never break it.
export function weekStreak(history, now = new Date()) {
  const week = value => { const d = new Date(value); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return Math.round(d.getTime() / 6048e5); };
  const trained = new Set(history.map(s => week(s.finishedAt || s.startedAt)));
  let at = week(now), count = 0;
  if (!trained.has(at)) at--;
  while (trained.has(at - count)) count++;
  return count;
}
// The best set of every exercise ever logged, newest record first.
export function allRecords(history) {
  const best = new Map();
  for (const session of history) for (const ex of session.exercises) for (const log of ex.logs || []) {
    if (!counts(log)) continue;
    const held = best.get(ex.id);
    if (!held || score(log) > score(held)) best.set(ex.id, { name: ex.name, weight: log.weight, reps: log.reps, date: session.finishedAt || session.startedAt });
  }
  return [...best.values()].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
