// Progress for work logged without weight: one more rep, then a harder version.
const working = ex => (ex?.logs || []).filter(l => !l.kind || l.kind === 'working');

// Returns null for weighted work, first-timers, pain last time, or during a return plan.
export function repPlan(exercise, history = []) {
  const last = [...history].reverse().filter(s => !s.returnStage).flatMap(s => s.exercises || []).find(e => e.id === exercise.id && working(e).length);
  if (!last || last.stopped) return null;
  const logs = working(last);
  if (logs.some(l => l.pain || Number(l.weight) > 0)) return null;
  const done = logs.map(l => Number(l.reps)), top = exercise.repsMax, low = exercise.repsMin;
  const ready = done.length >= exercise.sets && done.every(r => r >= top) && logs.every(l => (Number(l.rpe) || 8) <= 8);
  return { done, ready, target: ready ? top : Math.max(low, Math.min(top, Math.min(...done) + 1)) };
}

// The next step up among exercises already filtered by equipment, home setup and injuries.
export function harderThan(exercise, library, used = []) {
  const family = exercise.base || exercise.id, ladder = [family, `${family}-paused`, `${family}-slow-lowering`];
  const free = e => e && !used.includes(e.id);
  const variation = library.find(e => e.id === ladder[ladder.indexOf(exercise.id) + 1]);
  if (free(variation)) return variation;
  return library.filter(e => free(e) && e.muscle === exercise.muscle && e.pattern === exercise.pattern
    && (e.difficulty || 0) > (exercise.difficulty || 0) && e.gear.every(g => g === 'bands' || g === 'bodyweight'))
    .sort((a, b) => a.difficulty - b.difficulty)[0] || null;
}
