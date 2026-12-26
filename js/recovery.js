export const RECOVERY_MUSCLES = Object.freeze([
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'triceps', label: 'Triceps' },
  { id: 'quads', label: 'Quads' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'calves', label: 'Calves' },
  { id: 'core', label: 'Core' }
]);

const DAY_MS = 86400000;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function muscleIds(value) {
  const text = String(value || '').toLowerCase();
  const result = [];
  if (text.includes('chest')) result.push('chest');
  if (text.includes('back')) result.push('back');
  if (text.includes('shoulder') || text.includes('delt')) result.push('shoulders');
  if (text.includes('bicep')) result.push('biceps');
  if (text.includes('tricep')) result.push('triceps');
  if (text.includes('quad') || text.includes('lower body')) result.push('quads');
  if (text.includes('hamstring') || text.includes('lower body')) result.push('hamstrings');
  if (text.includes('glute') || text.includes('lower body')) result.push('glutes');
  if (text.includes('calf')) result.push('calves');
  if (text.includes('core')) result.push('core');
  return [...new Set(result)];
}

function validDate(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function average(values) {
  const valid = values.map(Number).filter(value => Number.isFinite(value));
  return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : 0;
}

export function calculateReadiness({ sleepHours, energy, stress, soreness = {} } = {}) {
  const sleep = clamp(Number(sleepHours) || 0, 0, 12);
  const energyValue = clamp(Number(energy) || 1, 1, 5);
  const stressValue = clamp(Number(stress) || 5, 1, 5);
  const sorenessValues = Object.values(soreness || {}).map(Number).filter(value => Number.isFinite(value) && value >= 0 && value <= 10);
  const meanSoreness = sorenessValues.length ? average(sorenessValues) : 0;
  const components = {
    sleep: Math.round(clamp(sleep / 8, 0, 1) * 100),
    energy: Math.round(((energyValue - 1) / 4) * 100),
    stress: Math.round(((5 - stressValue) / 4) * 100),
    soreness: Math.round(100 - meanSoreness * 10)
  };
  const score = Math.round(components.sleep * 0.35 + components.energy * 0.30 + components.stress * 0.20 + components.soreness * 0.15);
  const status = score >= 80 ? 'Higher self-reported readiness' : score >= 60 ? 'Moderate self-reported readiness' : 'Lower self-reported readiness';
  return { score, status, components, meanSoreness: Math.round(meanSoreness * 10) / 10 };
}

export function buildRecoveryHeatmap(sessions = [], readinessChecks = [], now = new Date()) {
  const current = new Date(now);
  const cutoff = new Date(current.getTime() - 7 * DAY_MS);
  const checks = (Array.isArray(readinessChecks) ? readinessChecks : [])
    .filter(check => validDate(check.date || check.createdAt))
    .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
  const latestCheck = checks[0] || null;
  const sorenessIsRecent = latestCheck && current.getTime() - new Date(latestCheck.date || latestCheck.createdAt).getTime() <= 4 * DAY_MS;
  const counts = new Map(RECOVERY_MUSCLES.map(muscle => [muscle.id, { sets: 0, lastTrainedAt: null }]));

  for (const session of (Array.isArray(sessions) ? sessions : [])) {
    const sessionDate = validDate(session.finishedAt || session.startedAt);
    if (!sessionDate || sessionDate < cutoff || sessionDate > current) continue;
    for (const exercise of (Array.isArray(session.exercises) ? session.exercises : [])) {
      const ids = muscleIds(exercise.muscle);
      const setCount = Array.isArray(exercise.logs) ? exercise.logs.filter(log => log.kind !== 'warmup').length : 0;
      for (const id of ids) {
        const item = counts.get(id);
        item.sets += setCount;
        if (setCount && (!item.lastTrainedAt || sessionDate > item.lastTrainedAt)) item.lastTrainedAt = sessionDate;
      }
    }
  }

  return RECOVERY_MUSCLES.map(muscle => {
    const workload = counts.get(muscle.id);
    const soreness = sorenessIsRecent && Number.isFinite(Number(latestCheck.soreness?.[muscle.id]))
      ? clamp(Number(latestCheck.soreness[muscle.id]), 0, 10)
      : null;
    const loadLevel = workload.sets >= 10 ? 'high' : workload.sets >= 5 ? 'moderate' : workload.sets > 0 ? 'light' : 'none';
    const heatLevel = soreness !== null && soreness >= 7 ? 'high' : (soreness !== null && soreness >= 4) || workload.sets >= 10 ? 'moderate' : workload.sets > 0 ? 'light' : 'quiet';
    const daysSince = workload.lastTrainedAt ? Math.floor((current - workload.lastTrainedAt) / DAY_MS) : null;
    return {
      ...muscle,
      sets7d: workload.sets,
      daysSinceLastTrained: daysSince,
      soreness,
      loadLevel,
      heatLevel,
      label: muscle.label,
      sorenessLabel: soreness === null ? (workload.sets ? 'No soreness report' : 'No recent exposure') : soreness >= 7 ? 'High reported soreness' : soreness >= 4 ? 'Some reported soreness' : 'Low reported soreness'
    };
  });
}

export function recentPainFlag(sessions = [], now = new Date()) {
  const cutoff = new Date(new Date(now).getTime() - 72 * 60 * 60 * 1000);
  return (Array.isArray(sessions) ? sessions : []).some(session =>
    (Array.isArray(session.exercises) ? session.exercises : []).some(exercise =>
      (Array.isArray(exercise.logs) ? exercise.logs : []).some(log => {
        if (!log.pain) return false;
        const date = validDate(log.loggedAt || session.finishedAt || session.startedAt);
        return date && date >= cutoff;
      })
    )
  );
}

export function assessFatigueTrend(sessions = []) {
  const recent = (Array.isArray(sessions) ? sessions : [])
    .filter(session => session && (session.finishedAt || session.startedAt))
    .sort((a, b) => new Date(b.finishedAt || b.startedAt) - new Date(a.finishedAt || a.startedAt))
    .slice(0, 3);
  const metrics = recent.map(session => {
    const allLogs = (session.exercises || []).flatMap(exercise => exercise.logs || []);
    const workingLogs = allLogs.filter(log => !log.kind || log.kind === 'working');
    return {
      averageRpe: average(workingLogs.map(log => Number(log.rpe) || 0)),
      pain: allLogs.some(log => Boolean(log.pain)),
      sets: workingLogs.length
    };
  }).filter(item => item.sets > 0);
  const latestTwo = metrics.slice(0, 2);
  const repeatedHighEffort = latestTwo.length === 2 && latestTwo.every(item => item.averageRpe >= 8.5);
  const painReported = latestTwo.some(item => item.pain);
  return {
    sessionsReviewed: metrics.length,
    repeatedHighEffort,
    painReported,
    suggestDeloadReview: repeatedHighEffort,
    message: painReported
      ? 'A recent pain flag was logged. Review the movement and do not train through pain.'
      : repeatedHighEffort
        ? 'Two recent sessions averaged RPE 8.5 or higher. Consider scheduling a lighter week and reviewing sleep and recovery.'
        : 'No repeated high-effort pattern detected in the latest logged sessions.'
  };
}
