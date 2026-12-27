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
