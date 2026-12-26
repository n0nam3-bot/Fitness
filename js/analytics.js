const DAY_MS = 86400000;

function dateKey(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function mondayStart(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}

function epley(weightKg, reps) {
  const weight = Number(weightKg);
  const count = Number(reps);
  if (!Number.isFinite(weight) || weight <= 0 || !Number.isInteger(count) || count < 1 || count > 12) return null;
  return weight * (1 + count / 30);
}

export function buildTrainingAnalytics(sessions = [], now = new Date()) {
  const history = (Array.isArray(sessions) ? sessions : [])
    .filter(session => session && (session.finishedAt || session.startedAt))
    .sort((a, b) => new Date(a.finishedAt || a.startedAt) - new Date(b.finishedAt || b.startedAt));
  const today = new Date(now);
  const weekStart = mondayStart(today);
  const recentCutoff = new Date(today.getTime() - 7 * DAY_MS);
  const monthCutoff = new Date(today.getTime() - 30 * DAY_MS);
  const weekly = [];
  for (let offset = 7; offset >= 0; offset -= 1) {
    const start = new Date(weekStart.getTime() - offset * 7 * DAY_MS);
    weekly.push({ start: dateKey(start), label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), sets: 0, sessions: 0 });
  }

  const muscleMap = new Map();
  const exercises = new Map();
  let totalSets30d = 0;
  let estimatedVolume30dKg = 0;
  let sessions30d = 0;
  for (const session of history) {
    const sessionDate = new Date(session.finishedAt || session.startedAt);
    if (!Number.isFinite(sessionDate.getTime())) continue;
    const sessionDay = dateKey(sessionDate);
    const week = weekly.find(item => {
      const start = new Date(`${item.start}T00:00:00`);
      const end = new Date(start.getTime() + 7 * DAY_MS);
      return sessionDate >= start && sessionDate < end;
    });
    if (week) week.sessions += 1;
    const isRecentWeek = sessionDate >= recentCutoff;
    const isRecentMonth = sessionDate >= monthCutoff;
    if (isRecentMonth) sessions30d += 1;

    for (const exercise of (Array.isArray(session.exercises) ? session.exercises : [])) {
      const logs = Array.isArray(exercise.logs) ? exercise.logs.filter(log => log.kind !== 'warmup') : [];
      const exerciseId = String(exercise.id || exercise.name || 'unknown');
      const exerciseName = String(exercise.name || exerciseId);
      const muscle = String(exercise.muscle || 'Other');
      const item = exercises.get(exerciseId) || { id: exerciseId, name: exerciseName, muscle, sessions: 0, sets: 0, bestEstimated1RmKg: 0, lastDate: '' };
      if (logs.length) item.sessions += 1;
      item.sets += logs.length;
      if (sessionDay > item.lastDate) item.lastDate = sessionDay;
      for (const log of logs) {
        const weight = Number(log.weight) || 0;
        const reps = Number(log.reps) || 0;
        const estimate = epley(weight, reps);
        if (estimate && estimate > item.bestEstimated1RmKg) item.bestEstimated1RmKg = estimate;
        if (isRecentMonth) {
          totalSets30d += 1;
          estimatedVolume30dKg += weight * Math.max(0, reps);
        }
      }
      exercises.set(exerciseId, item);
      if (isRecentWeek && logs.length) {
        const current = muscleMap.get(muscle) || { muscle, sets: 0, sessions: 0 };
        current.sets += logs.length;
        current.sessions += 1;
        muscleMap.set(muscle, current);
      }
    }
    if (week) {
      week.sets += (session.exercises || []).reduce((sum, exercise) => sum + (exercise.logs || []).filter(log => log.kind !== 'warmup').length, 0);
    }
  }

  return {
    sessionsTotal: history.length,
    sessions30d,
    totalSets30d,
    estimatedVolume30dKg: Math.round(estimatedVolume30dKg * 10) / 10,
    weekly,
    muscleVolume7d: [...muscleMap.values()].sort((a, b) => b.sets - a.sets || a.muscle.localeCompare(b.muscle)),
    exercises: [...exercises.values()].sort((a, b) => a.name.localeCompare(b.name))
  };
}

export function getExerciseHistory(sessions = [], exerciseId = '') {
  const rows = [];
  for (const session of (Array.isArray(sessions) ? sessions : [])) {
    const exercise = (session.exercises || []).find(item => String(item.id || item.name) === String(exerciseId));
    if (!exercise || !Array.isArray(exercise.logs) || !exercise.logs.length) continue;
    const logs = exercise.logs.filter(log => log.kind !== 'warmup');
    if (!logs.length) continue;
    const bestLoadKg = Math.max(...logs.map(log => Number(log.weight) || 0));
    const bestEstimated1RmKg = Math.max(0, ...logs.map(log => epley(log.weight, log.reps) || 0));
    rows.push({
      date: session.finishedAt || session.startedAt,
      sessionName: String(session.routineName || 'Workout'),
      sets: logs.length,
      reps: logs.reduce((sum, log) => sum + (Number(log.reps) || 0), 0),
      bestLoadKg,
      bestEstimated1RmKg,
      averageRpe: logs.reduce((sum, log) => sum + (Number(log.rpe) || 0), 0) / logs.length,
      painReported: logs.some(log => Boolean(log.pain))
    });
  }
  return rows.sort((a, b) => new Date(a.date) - new Date(b.date));
}
