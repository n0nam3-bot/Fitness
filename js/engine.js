import { ISSUE_LABELS, GOAL_LABELS, EXPERIENCE_LABELS, EQUIPMENT_LABELS } from './constants.js';

const EXERCISES = [
  {id:'bench',name:'Barbell bench press',muscle:'Chest',focus:'push',equipment:'gym',avoid:['shoulder','wrist'],pattern:'press'},
  {id:'machine-press',name:'Machine chest press',muscle:'Chest',focus:'push',equipment:'gym',avoid:['shoulder'],pattern:'press'},
  {id:'db-floor-press',name:'Dumbbell floor press',muscle:'Chest',focus:'push',equipment:'dumbbells',avoid:['shoulder','wrist'],pattern:'press'},
  {id:'pushup',name:'Push-up',muscle:'Chest',focus:'push',equipment:'home',avoid:['shoulder','wrist'],pattern:'press'},
  {id:'incline-db',name:'Incline dumbbell press',muscle:'Upper chest',focus:'push',equipment:'dumbbells',avoid:['shoulder','wrist'],pattern:'press'},
  {id:'lat-pulldown',name:'Lat pulldown',muscle:'Back',focus:'pull',equipment:'gym',avoid:['shoulder'],pattern:'pull'},
  {id:'chest-row',name:'Chest-supported row',muscle:'Back',focus:'pull',equipment:'gym',avoid:['shoulder'],pattern:'pull'},
  {id:'db-row',name:'Single-arm dumbbell row',muscle:'Back',focus:'pull',equipment:'dumbbells',avoid:['shoulder','lower_back'],pattern:'pull'},
  {id:'band-row',name:'Resistance-band row',muscle:'Back',focus:'pull',equipment:'home',avoid:['shoulder'],pattern:'pull'},
  {id:'ohp',name:'Overhead press',muscle:'Shoulders',focus:'push',equipment:'gym',avoid:['shoulder','neck'],pattern:'press'},
  {id:'lateral',name:'Dumbbell lateral raise',muscle:'Shoulders',focus:'push',equipment:'dumbbells',avoid:['shoulder'],pattern:'raise'},
  {id:'face-pull',name:'Cable face pull',muscle:'Rear delts',focus:'pull',equipment:'gym',avoid:['shoulder','neck'],pattern:'pull'},
  {id:'squat',name:'Barbell back squat',muscle:'Quads',focus:'legs',equipment:'gym',avoid:['knee','lower_back'],pattern:'squat'},
  {id:'leg-press',name:'Leg press',muscle:'Quads',focus:'legs',equipment:'gym',avoid:['knee','lower_back'],pattern:'squat'},
  {id:'goblet',name:'Goblet squat',muscle:'Quads',focus:'legs',equipment:'dumbbells',avoid:['knee','lower_back'],pattern:'squat'},
  {id:'split-squat',name:'Split squat',muscle:'Quads / glutes',focus:'legs',equipment:'dumbbells',avoid:['knee','lower_back'],pattern:'squat'},
  {id:'sit-stand',name:'Controlled sit-to-stand',muscle:'Lower body',focus:'legs',equipment:'home',avoid:['knee'],pattern:'squat'},
  {id:'rdl',name:'Romanian deadlift',muscle:'Hamstrings',focus:'legs',equipment:'gym',avoid:['lower_back'],pattern:'hinge'},
  {id:'db-rdl',name:'Dumbbell hip hinge',muscle:'Hamstrings',focus:'legs',equipment:'dumbbells',avoid:['lower_back'],pattern:'hinge'},
  {id:'glute-bridge',name:'Glute bridge',muscle:'Glutes',focus:'legs',equipment:'home',avoid:[],pattern:'hinge'},
  {id:'leg-curl',name:'Seated leg curl',muscle:'Hamstrings',focus:'legs',equipment:'gym',avoid:[],pattern:'curl'},
  {id:'calf',name:'Standing calf raise',muscle:'Calves',focus:'legs',equipment:'home',avoid:[],pattern:'calf'},
  {id:'curl',name:'Dumbbell curl',muscle:'Biceps',focus:'arms',equipment:'dumbbells',avoid:['elbow','wrist'],pattern:'curl'},
  {id:'cable-curl',name:'Cable curl',muscle:'Biceps',focus:'arms',equipment:'gym',avoid:['elbow','wrist'],pattern:'curl'},
  {id:'pressdown',name:'Cable triceps pressdown',muscle:'Triceps',focus:'arms',equipment:'gym',avoid:['elbow','wrist'],pattern:'extension'},
  {id:'db-extension',name:'Dumbbell triceps extension',muscle:'Triceps',focus:'arms',equipment:'dumbbells',avoid:['elbow','shoulder'],pattern:'extension'},
  {id:'deadbug',name:'Dead bug',muscle:'Core',focus:'core',equipment:'home',avoid:[],pattern:'core'},
  {id:'pallof',name:'Pallof press',muscle:'Core',focus:'core',equipment:'gym',avoid:[],pattern:'core'},
  {id:'plank',name:'Forearm plank',muscle:'Core',focus:'core',equipment:'home',avoid:['lower_back'],pattern:'core'}
];
const EQUIPMENT_COMPAT = { gym:['gym','dumbbells','home'], dumbbells:['dumbbells','home'], home:['home'] };
const SPLIT_NAMES = {
  2:[['Full Body A','Full body'],['Full Body B','Full body']],
  3:[['Full Body A','Full body'],['Full Body B','Full body'],['Full Body C','Full body']],
  4:[['Upper A','Upper body'],['Lower A','Lower body'],['Upper B','Upper body'],['Lower B','Lower body']],
  5:[['Push','Push'],['Pull','Pull'],['Lower A','Lower body'],['Upper','Upper body'],['Lower B','Lower body']],
  6:[['Push','Push'],['Pull','Pull'],['Legs','Lower body'],['Push B','Push'],['Pull B','Pull'],['Legs B','Lower body']]
};

function goalPrescription(goal, experience) {
  const base = goal === 'strength' ? {sets:4,min:3,max:6,rest:150} : goal === 'fatloss' ? {sets:3,min:10,max:15,rest:75} : goal === 'general' ? {sets:3,min:8,max:12,rest:90} : {sets:3,min:8,max:12,rest:90};
  if (experience === 'beginner') return {...base, sets: Math.min(3,base.sets), rest: Math.max(75,base.rest-15)};
  if (experience === 'advanced') return {...base, sets: Math.min(5,base.sets+1)};
  return base;
}

function pickForFocus(focus, equipment, issues, limit) {
  const permitted = EQUIPMENT_COMPAT[equipment] || EQUIPMENT_COMPAT.gym;
  const pool = EXERCISES.filter(ex => permitted.includes(ex.equipment) && !ex.avoid.some(tag => issues.includes(tag)));
  const groups = focus === 'Upper body' ? ['push','pull','arms'] : focus === 'Lower body' ? ['legs','core'] : focus === 'Push' ? ['push','arms'] : focus === 'Pull' ? ['pull','arms'] : focus === 'Lower' ? ['legs','core'] : focus === 'Full body' ? ['push','pull','legs','core'] : ['push','pull','legs'];
  const chosen = [];
  const seen = new Set();
  for (const group of groups) {
    const candidates = pool.filter(ex => ex.focus === group && !seen.has(ex.id));
    const targetCount = group === 'arms' || group === 'core' ? 1 : 2;
    for (const item of candidates.slice(0,targetCount)) { chosen.push(item); seen.add(item.id); }
    if (chosen.length >= limit) break;
  }
  if (chosen.length < limit) {
    for (const item of pool) {
      if (!seen.has(item.id)) { chosen.push(item); seen.add(item.id); }
      if (chosen.length >= limit) break;
    }
  }
  return chosen.slice(0,limit);
}

export function estimateNextTarget(exerciseId, sessions, goal, settings = {}) {
  const style = ['balanced', 'hypertrophy', 'conservative'].includes(settings.progressionStyle) ? settings.progressionStyle : 'balanced';
  const effortCap = Number(settings.effortCap) === 7 ? 7 : 8;
  const completed = (sessions?.history || [])
    .filter(session => session?.exercises?.some(ex => ex.id === exerciseId))
    .sort((a, b) => new Date(a.finishedAt || a.startedAt) - new Date(b.finishedAt || b.startedAt))
    .slice(-3);
  const logs = completed.flatMap(session => session.exercises.find(ex => ex.id === exerciseId)?.logs || []);
  const valid = logs.filter(log => Number.isFinite(Number(log.weight)) && Number(log.weight) > 0);
  const latestSessionLogs = completed.at(-1)?.exercises.find(ex => ex.id === exerciseId)?.logs || [];
  const latestExercise = completed.at(-1)?.exercises.find(ex => ex.id === exerciseId);

  if (settings.deloadNext) {
    const lastLoad = valid.at(-1)?.weight || 0;
    return { weight: lastLoad ? lastLoad * 0.92 : 0, note: 'Lighter week scheduled: use approximately 8% less load and one fewer working set while keeping technique comfortable.', volumeDelta: -1, deload: true };
  }
  if (!valid.length) return { weight: 0, note: 'Start with a repeatable baseline. Leave a few reps in reserve and record your effort.', volumeDelta: 0 };

  const latest = valid.at(-1);
  if (latestSessionLogs.some(log => log.pain)) {
    return { weight: Math.max(0, latest.weight * 0.9), note: 'Pain was reported in the latest session. Stop or replace the painful movement and seek qualified guidance; do not use this load suggestion as clearance.', volumeDelta: -1, caution: true };
  }

  const recentSessions = completed.slice(-2);
  const sessionStats = recentSessions.map(session => {
    const exercise = session.exercises.find(item => item.id === exerciseId);
    const sessionLogs = exercise?.logs || [];
    return {
      exercise,
      averageRpe: sessionLogs.length ? sessionLogs.reduce((sum, log) => sum + (Number(log.rpe) || 7), 0) / sessionLogs.length : 0,
      allTop: Boolean(exercise && sessionLogs.length >= Math.max(1, exercise.sets) && sessionLogs.every(log => log.reps >= exercise.repsMax && (Number(log.rpe) || 8) <= effortCap && !log.pain)),
      fatigue: Boolean(exercise && sessionLogs.length && (sessionLogs.some(log => (Number(log.rpe) || 0) >= 9) || sessionLogs.some(log => log.reps < exercise.repsMin)))
    };
  });
  const latestStats = sessionStats.at(-1);
  const repeatedFatigue = sessionStats.length === 2 && sessionStats.every(item => item.fatigue || item.averageRpe >= 8.5);
  if ((latestStats && latestStats.averageRpe >= 9) || repeatedFatigue) {
    return { weight: latest.weight * 0.95, note: 'Effort has been repeatedly high or reps fell below target. Reduce load around 5%, remove one working set, and reassess recovery before progressing.', volumeDelta: -1, deload: repeatedFatigue };
  }

  const hitTopTwice = sessionStats.length === 2 && sessionStats.every(item => item.allTop);
  if (hitTopTwice) {
    const increment = style === 'conservative' ? 0.01 : style === 'hypertrophy' ? 0.02 : (goal === 'strength' ? 0.02 : 0.025);
    const nextWeight = Math.round((latest.weight + Math.max(0.5, latest.weight * increment)) * 2) / 2;
    const addSet = style === 'hypertrophy' && sessionStats.every(item => item.averageRpe <= 7.5) && (latestExercise?.sets || 0) < 4;
    return {
      weight: nextWeight,
      note: addSet
        ? 'Two sessions reached the top of the rep range with controlled effort. Add one working set before increasing load further.'
        : `Top reps completed in two sessions at RPE ${effortCap} or lower. Try a small ${style === 'conservative' ? 'conservative' : 'progressive'} load increase.`,
      volumeDelta: addSet ? 1 : 0
    };
  }

  const latestAverageRpe = latestSessionLogs.length ? latestSessionLogs.reduce((sum, log) => sum + (Number(log.rpe) || 7), 0) / latestSessionLogs.length : 0;
  if (latestAverageRpe > effortCap) {
    return { weight: latest.weight, note: `Effort exceeded your RPE ${effortCap} progression cap. Keep the load steady and build cleaner reps before increasing it.`, volumeDelta: 0 };
  }
  return { weight: latest.weight, note: 'Keep the current load and add reps within the prescribed range. Increase weight only after two successful sessions.', volumeDelta: 0 };
}

export function generateRoutine(profile, sessions, settings = {}) {
  const days = Math.min(6,Math.max(2,Number(profile.days)||4));
  const split = SPLIT_NAMES[days] || SPLIT_NAMES[4];
  const prescription = goalPrescription(profile.goal,profile.experience);
  const issues = Array.isArray(profile.issues) ? profile.issues : [];
  const exerciseLimit = profile.experience === 'beginner' ? 4 : profile.experience === 'advanced' ? 6 : 5;
  const sessionsOut = split.map(([name,focus],index) => {
    const picked = pickForFocus(focus,profile.equipment,issues,exerciseLimit);
    const exercises = picked.map(item => {
      const target = estimateNextTarget(item.id,sessions,profile.goal,settings);
      return { ...item, sets:Math.max(2,prescription.sets+target.volumeDelta), repsMin:prescription.min, repsMax:prescription.max, restSec:prescription.rest, targetWeightKg:Math.round(target.weight*2)/2, progressionNote:target.note };
    });
    return { id:`day-${index+1}`, name, focus, exercises };
  });
  return { version:1, generatedAt:new Date().toISOString(), goal:profile.goal, experience:profile.experience, equipment:profile.equipment, days, issues:[...issues], deloadApplied:Boolean(settings.deloadNext), progressionStyle:settings.progressionStyle||'balanced', sessions:sessionsOut };
}

export function makeActiveWorkout(day) {
  return {
    id:crypto.randomUUID(), routineName:day.name, focus:day.focus, startedAt:new Date().toISOString(),
    exercises:day.exercises.map(ex => ({...ex, logs:[]}))
  };
}

export function calculateEnergy(profile) {
  const age = Number(profile.age), height = Number(profile.heightCm), weight = Number(profile.weightKg);
  if (![age,height,weight].every(Number.isFinite) || age < 13 || height <= 0 || weight <= 0) return null;
  const sexOffset = profile.sex === 'male' ? 5 : profile.sex === 'female' ? -161 : -78;
  const bmr = 10*weight + 6.25*height - 5*age + sexOffset;
  const tdee = bmr*(Number(profile.activity)||1.2);
  const adjustment = profile.goal === 'fatloss' ? -300 : profile.goal === 'hypertrophy' ? 200 : profile.goal === 'strength' ? 100 : 0;
  const protein = weight*1.8;
  return {bmr:Math.round(bmr),tdee:Math.round(tdee),calories:Math.round(tdee+adjustment),protein:Math.round(protein),proteinLow:Math.round(weight*1.6),proteinHigh:Math.round(weight*2.2),adjustment};
}

export function estimateWorkoutCalories(weightKg, met, minutes, intensity=1) {
  const values=[weightKg,met,minutes,intensity].map(Number);
  if (values.some(value => !Number.isFinite(value) || value <= 0)) return null;
  return Math.round((values[1]*3.5*values[0]/200)*values[2]*values[3]);
}

export function calculateWarmup(workingWeight) {
  const weight=Number(workingWeight);
  if (!Number.isFinite(weight) || weight<=0) throw new Error('Enter a working weight above zero.');
  return [{percent:40,reps:8},{percent:60,reps:5},{percent:75,reps:3}].map(set => ({...set,weight:Math.round(weight*set.percent/100*2)/2}));
}

export function estimateOneRm(weight,reps,formula='epley') {
  const w=Number(weight), r=Number(reps);
  if (!Number.isFinite(w)||!Number.isInteger(r)||w<=0||r<1||r>30) throw new Error('Enter a positive weight and 1–30 reps.');
  if (r===1) return w;
  return formula==='brzycki' ? w*36/(37-r) : w*(1+r/30);
}

export function calculatePlates(target,bar,available) {
  const remaining=(Number(target)-Number(bar))/2;
  if (!Number.isFinite(remaining)||remaining<0) throw new Error('Target total must be at least the bar weight.');
  const plates=[...available].sort((a,b)=>b-a);
  let rest=remaining; const result=[];
  for (const plate of plates) {
    const count=Math.floor((rest+1e-8)/plate);
    if (count>0) {result.push({plate,count});rest=Math.round((rest-count*plate)*1000)/1000;}
  }
  return {result,remaining:rest,perSide:remaining};
}

export function getIssueWarning(issues) {
  if (!issues?.length) return 'No issue flags selected. Keep using movements that feel controlled and symptom-free.';
  const labels=issues.map(item=>ISSUE_LABELS[item]||item).join(', ');
  return `Active screening flags: ${labels}. Flagged exercises are filtered from the generated plan where tags are available. This cannot determine whether an alternative is safe; get individualized guidance for active injuries or health restrictions.`;
}

export function profileSummary(profile) {
  return `${GOAL_LABELS[profile.goal]||'Fitness'} · ${EXPERIENCE_LABELS[profile.experience]||'Beginner'} · ${EQUIPMENT_LABELS[profile.equipment]||'Full gym'}`;
}


export function getExerciseLibrary(profile = {}) {
  const equipment = profile.equipment || 'gym';
  const permitted = EQUIPMENT_COMPAT[equipment] || EQUIPMENT_COMPAT.gym;
  const issues = Array.isArray(profile.issues) ? profile.issues : [];
  return EXERCISES
    .filter(exercise => permitted.includes(exercise.equipment) && !exercise.avoid.some(tag => issues.includes(tag)))
    .map(exercise => ({ ...exercise, avoid: [...exercise.avoid] }))
    .sort((a, b) => a.muscle.localeCompare(b.muscle) || a.name.localeCompare(b.name));
}
