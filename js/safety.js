// Injury and comfort filter by movement name, run again before a workout starts.
// Rules only ever add restrictions. Name matching can miss things.
const RULES = {
  lower_back: /bent.over|barbell row|pendlay|yates|row bilateral|seated.*row|deadlift|good morning|rack pull|squat|^(?!.*(seated|machine)).*(overhead press|shoulder press)/,
  shoulder: /overhead|military|shoulder press|arnold|(?<!calf )raise|shrug|pull.?up|chin.?up|fly|back squat|good morning|(barbell|smith).*squat/,
  neck: /back squat|(barbell|smith).*(squat|lunge)|pause squat|good morning|shrug|overhead press|military|shoulder press/,
  wrist: /overhead press|military|shoulder press|barbell.*(curl|press)|front squat|push.?up/,
  elbow: /(?<!leg )curl|(?<!leg )extension|push.?down|press.?down|pull.?up|chin.?up|close.?grip|diamond/,
  knee: /(?<!romanian |stiff leg )deadlift|squat|lunge|leg press|leg extension|leg curl|sit.to.stand/,
  hip: /squat|lunge|deadlift|hip thrust|glute bridge|good morning|leg press|pull.?through|rack pull|bent.over|pendlay|sit.to.stand/,
  ankle: /squat|lunge|calf|deadlift|leg press/
};
export const riskTags = name => Object.keys(RULES).filter(tag => RULES[tag].test(String(name).toLowerCase()));

// Swaps out anything flagged or painful last time, and eases the loading when any restriction is set.
export function safeDay(day, issues, history, library, substitutes) {
  const recent = [...history].sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)));
  const last = id => recent.flatMap(s => s.exercises.filter(e => e.id === id && (e.logs?.length || e.stopped)))[0];
  const painful = id => { const e = last(id); return !!e && (e.stopped || e.logs.some(log => log.pain)); };
  const flagged = ex => (library.find(e => e.id === ex.id) || ex).avoid?.some(tag => issues.includes(tag));
  const exercises = [], swapped = [], removed = [];
  for (const ex of day.exercises) {
    let pick = { ...ex };
    if (flagged(ex) || painful(ex.id)) {
      const next = substitutes(ex.id).find(s => !flagged(s) && !painful(s.id) && ![...exercises, ...day.exercises].some(o => o.id === s.id));
      if (!next) { removed.push(ex.name); continue; }
      const { sets, repsMin, repsMax, restSec, warmupSets, supersetGroup } = ex;
      pick = { ...next, sets, repsMin, repsMax, restSec, warmupSets, supersetGroup, targetWeightKg: 0 };
      swapped.push(`${ex.name} → ${next.name}`);
    }
    if (issues.length) {
      pick.sets = Math.min(pick.sets, 3);
      if (pick.repsMin < 8) {
        pick.targetWeightKg = Math.round((pick.targetWeightKg || last(pick.id)?.logs?.[0]?.weight || 0) * 1.6) / 2;
        pick.repsMin = 8; pick.repsMax = Math.max(12, pick.repsMax);
      }
      pick.progressionNote = 'Injury filter on: keep pain at 3 out of 10 or less and leave 3 reps in reserve.';
    }
    exercises.push(pick);
  }
  return { day: { ...day, exercises }, swapped, removed };
}
