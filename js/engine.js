import { riskTags } from './safety.js';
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
  {id:'plank',name:'Forearm plank',muscle:'Core',focus:'core',equipment:'home',avoid:['lower_back'],pattern:'core'},
  {id:'db-fly',name:'Dumbbell chest fly',muscle:'Chest',focus:'push',equipment:'dumbbells',avoid:['shoulder'],pattern:'push',extra:true},
  {id:'side-plank',name:'Side plank',muscle:'Core',focus:'core',equipment:'home',avoid:['shoulder'],pattern:'core',extra:true}
];
const EQUIPMENT_COMPAT = { gym:['gym','dumbbells','home'], dumbbells:['dumbbells','home'], home:['home'] };
const REQUIRED_GEAR = {
  bench:['barbell','bench','rack'], 'machine-press':['machines'], 'db-floor-press':['dumbbells'], 'db-fly':['dumbbells','bench'], 'side-plank':['bodyweight'], pushup:['bodyweight'], 'incline-db':['dumbbells','bench'],
  'lat-pulldown':['cables'], 'chest-row':['machines'], 'db-row':['dumbbells'], 'band-row':['bands'], ohp:['barbell','rack'], lateral:['dumbbells'], 'face-pull':['cables'],
  squat:['barbell','rack'], 'leg-press':['machines'], goblet:['dumbbells'], 'split-squat':['dumbbells'], 'sit-stand':['bodyweight'], rdl:['barbell'], 'db-rdl':['dumbbells'],
  'glute-bridge':['bodyweight'], 'leg-curl':['machines'], calf:['bodyweight'], curl:['dumbbells'], 'cable-curl':['cables'], pressdown:['cables'], 'db-extension':['dumbbells'],
  deadbug:['bodyweight'], pallof:['cables'], plank:['bodyweight']
};
const STARS = {'bench':5,'machine-press':4,'db-floor-press':3,'pushup':4,'incline-db':5,'lat-pulldown':5,'chest-row':5,'db-row':5,'band-row':3,'ohp':5,'lateral':4,'face-pull':4,'squat':5,'leg-press':4,'goblet':4,'split-squat':4,'sit-stand':3,'rdl':5,'db-rdl':5,'glute-bridge':3,'leg-curl':4,'calf':3,'curl':4,'cable-curl':4,'pressdown':4,'db-extension':4,'deadbug':4,'pallof':4,'plank':3};
for (const e of EXERCISES) e.rating = STARS[e.id];
// New entries copy muscle, focus and issue screening from a similar exercise. id|name|copy of|gear|stars|setup
const MORE = `db-bench|Dumbbell bench press|bench|dumbbells bench|5|Lie on the bench, weights over your chest, feet planted.
close-grip-bench|Close-grip bench press|bench|barbell bench rack|4|Grip about shoulder width, elbows close.
incline-bb|Incline barbell press|incline-db|barbell bench rack|4|Bench at about 30 degrees, bar over your upper chest.
incline-machine|Incline machine press|incline-db|machines|4|Set the seat so handles meet your upper chest.
close-pushup|Close-grip push-up|pushup|bodyweight|4|Hands just inside shoulder width.
wide-pushup|Wide push-up|pushup|bodyweight|3|Hands a little wider than a normal push-up.
front-squat|Front squat|squat|barbell rack|5|Bar across the front of your shoulders, elbows high.
bw-squat|Bodyweight squat|goblet|bodyweight|3|Feet shoulder width, arms in front for balance.
smith-squat|Smith machine squat|squat|machines|4|Bar on your upper back, feet slightly forward.
single-leg-press|Single-leg press|leg-press|machines|4|One foot mid platform, hips flat.
reverse-lunge|Reverse lunge|split-squat|bodyweight|4|Stand tall, then step one foot back.
db-lunge|Dumbbell lunge|split-squat|dumbbells|4|Weights at your sides, long stride.
deadlift|Barbell deadlift|rdl|barbell|5|Bar over mid foot, flat back, grip outside your legs.
good-morning|Good morning|rdl|barbell rack|3|Bar on your upper back, knees soft. Start light.
band-good-morning|Band good morning|rdl|bands|3|Stand on the band, loop it behind your shoulders.
pull-through|Cable pull-through|rdl|cables|3|Face away from a low pulley, rope between your legs.
db-ohp|Dumbbell shoulder press|ohp|dumbbells|5|Weights at shoulder height, ribs down.
arnold-press|Arnold press|ohp|dumbbells|4|Start palms facing you and turn them as you press.
machine-ohp|Machine shoulder press|ohp|machines|4|Back on the pad, handles at shoulder height.
band-ohp|Band shoulder press|ohp|bands|3|Stand on the band, hands at shoulders.
close-pulldown|Close-grip pulldown|lat-pulldown|cables|4|Thighs under the pad, narrow handle.
band-pulldown|Band pulldown|lat-pulldown|bands|3|Anchor the band high and sit or kneel below it.
cable-row|Seated cable row|chest-row|cables|5|Sit tall, knees soft, arms reaching forward.
machine-row|Machine row|chest-row|machines|4|Chest on the pad, grip the handles.
band-face-pull|Band face pull|face-pull|bands|3|Anchor at face height and step back.
cable-lateral|Cable lateral raise|lateral|cables|5|Stand side-on to a low pulley.
machine-lateral|Machine lateral raise|lateral|machines|4|Pads on your upper arms.
band-lateral|Band lateral raise|lateral|bands|3|Stand on the band, ends in your hands.
bb-curl|Barbell curl|curl|barbell|4|Palms up, elbows at your ribs.
hammer-curl|Hammer curl|curl|dumbbells|4|Palms facing each other.
band-curl|Band curl|curl|bands|3|Stand on the band, palms up.
rope-pressdown|Rope pressdown|pressdown|cables|5|High pulley with a rope, elbows at your sides.
band-pressdown|Band pressdown|pressdown|bands|3|Anchor the band high.
cable-extension|Cable overhead extension|db-extension|cables|5|Face away from the pulley, rope behind your head.
band-extension|Band overhead extension|db-extension|bands|3|Anchor low behind you.
db-calf|Dumbbell calf raise|calf|dumbbells|4|Weights at your sides.
machine-calf|Machine calf raise|calf|machines|5|Shoulders under the pads, balls of feet on the step.
pull-up|Pull-up|lat-pulldown|bodyweight rack|5|Grip a little wider than your shoulders.
bb-row|Barbell bent-over row|chest-row|barbell|5|Bar over mid foot.
hip-thrust|Barbell hip thrust|glute-bridge|barbell bench|5|Bench at about knee height.
leg-extension|Leg extension|leg-press|machines|4|Pad just above your ankles.
bb-shrug|Barbell shrug|lateral|barbell|3|Grip just outside your thighs.
db-shrug|Dumbbell shrug|lateral|dumbbells|3|Weights at your sides.
db-front-raise|Dumbbell front raise|lateral|dumbbells|3|Palms down.
cable-front-raise|Cable front raise|lateral|cables|3|Face away from a low pulley.
band-pallof|Band Pallof press|pallof|bands|4|Anchor at chest height and stand side-on.`;
for (const row of MORE.split('\n')) {
  const [id,name,base,gear,rating,setup] = row.split('|');
  const like = EXERCISES.find(e => e.id === base), list = gear.split(' ');
  const equipment = gear === 'bodyweight' ? 'home' : list.every(g => g === 'dumbbells' || g === 'bench') ? 'dumbbells' : 'gym';
  const avoid = id === 'front-squat' ? [...like.avoid,'wrist'] : [...like.avoid];
  EXERCISES.push({ ...like, id, name, base, setup, gear:list, rating:Number(rating), equipment, avoid, extra:true });
}
// Variations grouped under the exercise they move like. Names from talktofit-3d-exercises (MIT). copy of|gear|stars|names
const VARIATIONS = `squat|barbell rack|4|Pause Squat;Barbell Box Squats
squat|machines|4|Machine Hack Squat
goblet|dumbbells|4|Dumbbell Squat;Dumbbell Sumo Squat;Dumbbell Front Squat
bw-squat|bodyweight bench|3|Bodyweight Box Squat
smith-squat|machines|3|Smith Machine Front Squat
split-squat|barbell rack|4|Barbell Split Squat;Barbell Reverse Lunge;Barbell Walking Lunge
split-squat|dumbbells|4|Dumbbell Goblet Split Squat;Dumbbell Reverse Lunge;Dumbbell Walking Lunges;Dumbbell Alternating Forward Lunge
split-squat|bodyweight|3|Forward Lunge;Walking Lunge
leg-press|machines|4|Machine Horizontal Leg Press
rdl|barbell|4|Barbell Stiff Leg Deadlifts
deadlift|barbell|4|Sumo Deadlift;Snatch-Grip Deadlift
rdl|barbell rack|4|Barbell Rack Pull
db-rdl|dumbbells|4|Dumbbell Stiff Leg Deadlift;Dumbbell Deadlift;Dumbbell Good Morning
band-good-morning|bands|3|Band Romanian Deadlift
pull-through|bands|3|Band Pull Through
glute-bridge|barbell|4|Barbell Glute Bridge
glute-bridge|bands bodyweight|3|Band Glute Bridge
hip-thrust|machines|5|Machine Hip Thrust
calf|machines|4|Smith Machine Calf Raise;Standing Calf Raise (Machine)
calf|bodyweight|3|Single-Leg Standing Calf Raise
bench|barbell bench rack|3|Wide-Grip Barbell Bench Press;Reverse-Grip Barbell Bench Press
bench|machines bench|4|Smith Machine Bench Press
close-grip-bench|machines bench|3|Smith Machine Close Grip Bench Press
db-floor-press|barbell rack|3|Barbell Floor Press
db-bench|dumbbells bench|4|Neutral-Grip Dumbbell Bench Press;Dumbbell Single Arm Chest Press
bench|cables bench|3|Cable Bench Press
incline-bb|machines bench|4|Smith Machine Incline Bench Press
incline-bb|barbell bench rack|3|Barbell High Incline Bench Press
incline-db|cables bench|3|Cable Incline Bench Press
close-pushup|bodyweight|4|Diamond Push Ups
ohp|barbell rack bench|4|Seated Barbell Military Press
machine-ohp|machines bench|4|Smith Machine Seated Overhead Press
db-ohp|dumbbells|4|Dumbbell Seated Overhead Press;Standing Neutral Grip Dumbbell Overhead Press;Single-Arm Dumbbell Overhead Press
ohp|cables|3|Cable Overhead Press
lateral|dumbbells bench|4|Dumbbell Seated Lateral Raises
cable-lateral|cables|4|Cable Low Single Arm Lateral Raise
band-lateral|bands|3|Band Single Arm Lateral Raise
bb-curl|barbell|4|Close-Grip Barbell Curl;Wide-Grip Barbell Curl;Reverse Grip Barbell Curl
curl|dumbbells|4|Seated Dumbbell Curl
hammer-curl|dumbbells|4|Alternating Hammer Curl;Cross-Body Hammer Curl;Zottman Curl
cable-curl|cables|4|Cable Bar Curl;Cable Bar Reverse Grip Curl;Cable Rope Hammer Curl
pressdown|cables|4|Cable Bar Pushdown;Reverse-Grip Tricep Pushdown;Cable Single Arm Rope Pushdown
db-extension|dumbbells bench|4|Dumbbell Seated Overhead Tricep Extension
cable-extension|cables|4|Cable Overhead Straight Bar Extensions;Single-Arm Overhead Cable Extension
bb-row|barbell|4|Underhand Barbell Row;Pendlay Row;Yates Row
bb-row|machines|4|Smith Machine Bent-Over Row
bb-row|dumbbells|4|Dumbbell Row Bilateral
cable-row|cables|4|Wide-Grip Seated Cable Row;Cable Seated Single Arm Row
machine-row|machines|4|Machine Neutral Row;Machine Underhand Row;Hammer Strength Iso-Lateral Row
band-face-pull|bands|3|Band High Face Pull
pull-up|bodyweight rack|5|Wide-Grip Pull-Up;Neutral-Grip Pull-Up;Chin Ups
pull-up|bands rack|4|Band Assisted Pull-Up
pull-up|machines|4|Machine Assisted Pull Up
lat-pulldown|cables|4|Wide-Grip Lat Pulldown;Neutral-Grip Lat Pulldown;Single-Arm Lat Pulldown
lat-pulldown|machines|4|Machine Pulldown
band-pulldown|bands|3|Band Kneeling Pulldown
deadbug|dumbbells|3|Dead Bug Weighted
plank|bodyweight|4|RKC Plank
db-shrug|bands|2|Band Shrug
bb-shrug|machines|3|Smith Machine Standing Shrugs
db-front-raise|barbell|3|Barbell Front Raise`;
for (const row of VARIATIONS.split('\n')) {
  const [copy, gear, stars, names] = row.split('|');
  const like = EXERCISES.find(e => e.id === copy), list = gear.split(' ');
  for (const name of names.split(';')) {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    if (EXERCISES.some(e => e.id === id || e.name.toLowerCase() === name.toLowerCase())) continue;
    const equipment = list.every(g => g === 'bodyweight') ? 'home' : list.every(g => g === 'dumbbells' || g === 'bench') ? 'dumbbells' : 'gym';
    EXERCISES.push({ ...like, id, name, gear: list, equipment, avoid: [...like.avoid], rating: Number(stars), base: like.base || like.id, look: like.id, extra: true,
      setup: `Set up as for the ${like.name.toLowerCase()}, then adjust as the name says.` });
  }
}
for (const e of EXERCISES) e.avoid = [...new Set([...e.avoid, ...riskTags(e.name)])];
const GEAR_LABELS = { barbell:'Barbell', dumbbells:'Dumbbells', machines:'Machines', cables:'Cables', bench:'Bench', rack:'Rack', bands:'Bands', bodyweight:'Bodyweight' };
for (const exercise of EXERCISES) exercise.gear = exercise.gear || REQUIRED_GEAR[exercise.id] || (exercise.equipment==='gym'?['machines']:exercise.equipment==='dumbbells'?['dumbbells']:['bodyweight']);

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

function pickForFocus(focus, profile, limit) {
  const pool = getExerciseLibrary(profile).sort((a, b) => Number(Boolean(a.extra)) - Number(Boolean(b.extra)));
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
  const isProgressionSet = log => !log.kind || log.kind === 'working';
  const logs = completed.flatMap(session => (session.exercises.find(ex => ex.id === exerciseId)?.logs || []).filter(isProgressionSet));
  const valid = logs.filter(log => Number.isFinite(Number(log.weight)) && Number(log.weight) > 0);
  const latestExercise = completed.at(-1)?.exercises.find(ex => ex.id === exerciseId);
  const latestAllLogs = latestExercise?.logs || [];
  const latestSessionLogs = latestAllLogs.filter(isProgressionSet);
  const latest = valid.at(-1);
  if (latestAllLogs.some(log => log.pain)) {
    const cautionLoad = Number(latest?.weight || latestAllLogs.at(-1)?.weight || 0);
    return { weight: Math.max(0, cautionLoad * 0.9), note: 'Pain was reported in the latest session. Stop or replace the painful movement and seek qualified guidance; do not use this load suggestion as clearance.', volumeDelta: -1, caution: true };
  }
  if (settings.deloadNext) {
    const lastLoad = valid.at(-1)?.weight || 0;
    return { weight: lastLoad ? lastLoad * 0.92 : 0, note: 'Lighter week scheduled: use approximately 8% less load and one fewer working set while keeping technique comfortable.', volumeDelta: -1, deload: true };
  }
  if (!valid.length) return { weight: 0, note: 'Start with a repeatable baseline. Leave a few reps in reserve and record your effort.', volumeDelta: 0 };

  const recentSessions = completed.slice(-2);
  const sessionStats = recentSessions.map(session => {
    const exercise = session.exercises.find(item => item.id === exerciseId);
    const workingLogs = (exercise?.logs || []).filter(isProgressionSet);
    const effortLogs = workingLogs;
    return {
      exercise,
      averageRpe: effortLogs.length ? effortLogs.reduce((sum, log) => sum + (Number(log.rpe) || 7), 0) / effortLogs.length : 0,
      allTop: Boolean(exercise && workingLogs.length >= Math.max(1, exercise.sets) && workingLogs.every(log => log.reps >= exercise.repsMax && (Number(log.rpe) || 8) <= effortCap && !log.pain)),
      fatigue: Boolean(exercise && effortLogs.length && (effortLogs.some(log => (Number(log.rpe) || 0) >= 9) || effortLogs.some(log => log.reps < exercise.repsMin)))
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
    const picked = pickForFocus(focus,profile,exerciseLimit);
    const exercises = picked.map(item => {
      const target = estimateNextTarget(item.id,sessions,profile.goal,settings);
      return { ...item, sets:Math.max(2,prescription.sets+target.volumeDelta), warmupSets:0, supersetGroup:'', repsMin:prescription.min, repsMax:prescription.max, restSec:prescription.rest, targetWeightKg:Math.round(target.weight*2)/2, progressionNote:target.note };
    });
    return { id:`day-${index+1}`, name, focus, exercises };
  });
  return { version:1, generatedAt:new Date().toISOString(), goal:profile.goal, experience:profile.experience, equipment:profile.equipment, days, issues:[...issues], deloadApplied:Boolean(settings.deloadNext), progressionStyle:settings.progressionStyle||'balanced', sessions:sessionsOut };
}

export function makeActiveWorkout(day) {
  return {
    id:crypto.randomUUID(), routineName:day.name, focus:day.focus, startedAt:new Date().toISOString(),
    dayIndex: Number.isInteger(day.dayIndex) ? day.dayIndex : null,
    exercises:day.exercises.map(ex => ({...ex, warmupSets:Math.max(0,Math.min(4,Number(ex.warmupSets)||0)), supersetGroup:['A','B','C'].includes(ex.supersetGroup)?ex.supersetGroup:'', logs:[]}))
  };
}

export function calculateEnergy(profile, assumptions={}) {
  const age = Number(profile.age), height = Number(profile.heightCm), weight = Number(profile.weightKg);
  if (![age,height,weight].every(Number.isFinite) || age < 13 || height <= 0 || weight <= 0) return null;
  const sexOffset = profile.sex === 'male' ? 5 : profile.sex === 'female' ? -161 : -78;
  const bmr = 10*weight + 6.25*height - 5*age + sexOffset;
  const tdee = bmr*(Number(profile.activity)||1.2);
  let adjustment = profile.goal === 'fatloss' ? -300 : profile.goal === 'hypertrophy' ? 200 : profile.goal === 'strength' ? 100 : 0;
  let perKg = 1.8;
  if (age >= 18) {
    const custom = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
    if (custom(assumptions.adjustment)) adjustment = Math.max(-500,Math.min(500,Number(assumptions.adjustment)));
    if (custom(assumptions.proteinPerKg)) perKg = Math.max(1.2,Math.min(2.2,Number(assumptions.proteinPerKg)));
  }
  const protein = weight*perKg;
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
  const perSide=(Number(target)-Number(bar))/2;
  if (!Number.isFinite(perSide)||perSide<0) throw new Error('Target total must be at least the bar weight.');
  if (perSide>1000) throw new Error('Enter a smaller target.');
  const limit=Math.floor(perSide*1000+1e-6);
  const stock=available.map(item=>typeof item==='number'?{plate:item,pairs:Infinity}:item).filter(item=>item.plate>=0.1).sort((a,b)=>b.plate-a.plate);
  let reach=new Map([[0,{total:0,result:[]}]]);
  for (const {plate,pairs} of stock) {
    const size=Math.round(plate*1000), next=new Map(reach);
    for (const [sum,used] of reach) for (let count=1;count<=pairs&&sum+count*size<=limit;count++) {
      const key=sum+count*size, total=used.total+count;
      if (!next.has(key)||total<next.get(key).total) next.set(key,{total,result:[...used.result,{plate,count}]});
    }
    reach=next;
  }
  let best=0;
  for (const key of reach.keys()) if (key>best) best=key;
  return {result:reach.get(best).result,remaining:Math.round((perSide-best/1000)*1000)/1000,perSide};
}

export function getIssueWarning(issues) {
  if (!issues?.length) return 'No issue flags selected. Keep using movements that feel controlled and symptom-free.';
  const labels=issues.map(item=>ISSUE_LABELS[item]||item).join(', ');
  return `Active screening flags: ${labels}. Flagged exercises are filtered from the generated plan where tags are available. This cannot determine whether an alternative is safe; get individualized guidance for active injuries or health restrictions.`;
}

export function profileSummary(profile) {
  return `${GOAL_LABELS[profile.goal]||'Fitness'} · ${EXPERIENCE_LABELS[profile.experience]||'Beginner'} · ${EQUIPMENT_LABELS[profile.equipment]||'Full gym'}`;
}


// Rebuilds the user's own exercises. Input may come from an imported backup, so it is cleaned here.
export function registerCustomExercises(list) {
  for (let i = EXERCISES.length - 1; i >= 0; i--) if (EXERCISES[i].custom) EXERCISES.splice(i, 1);
  for (const item of Array.isArray(list) ? list : []) {
    const like = EXERCISES.find(e => !e.extra && e.muscle === item?.muscle);
    const name = String(item?.name || '').replace(/'/g, '’').replace(/[<>&"`]/g, '').trim().slice(0, 60);
    const gear = ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'].find(g => g === item?.gear);
    if (!like || !name || !gear || !/^custom-[a-z0-9-]+$/.test(item.id)) continue;
    const equipment = gear === 'bodyweight' ? 'home' : gear === 'dumbbells' || gear === 'bench' ? 'dumbbells' : 'gym';
    EXERCISES.push({ ...like, id: item.id, name, gear: [gear], equipment, avoid: riskTags(name), rating: Math.min(5, Math.max(1, Math.round(item.rating) || 3)), base: like.id, extra: true, custom: true });
  }
}
export function getExerciseLibrary(profile = {}) {
  const equipment = profile.equipment || 'gym';
  const legacyPermitted = EQUIPMENT_COMPAT[equipment] || EQUIPMENT_COMPAT.gym;
  const inventory = Array.isArray(profile.equipmentInventory)
    ? new Set(profile.equipmentInventory)
    : null;
  const issues = Array.isArray(profile.issues) ? profile.issues : [];
  return EXERCISES
    .filter(exercise => {
      const gearAvailable = inventory
        ? exercise.gear.every(item => inventory.has(item))
        : legacyPermitted.includes(exercise.equipment);
      return gearAvailable && !exercise.avoid.some(tag => issues.includes(tag));
    })
    .map(exercise => ({ ...exercise, avoid: [...exercise.avoid], gear: [...exercise.gear] }))
    .sort((a, b) => a.muscle.localeCompare(b.muscle) || a.name.localeCompare(b.name));
}

export function getExerciseLibraryReview(profile = {}) {
  const issues = Array.isArray(profile.issues) ? profile.issues : [];
  const available = new Set(getExerciseLibrary(profile).map(item => item.id));
  let equipmentExcluded = 0;
  let issueExcluded = 0;
  let bothExcluded = 0;
  for (const exercise of EXERCISES) {
    const gearAvailable = Array.isArray(profile.equipmentInventory)
      ? exercise.gear.every(item => profile.equipmentInventory.includes(item))
      : (EQUIPMENT_COMPAT[profile.equipment || 'gym'] || EQUIPMENT_COMPAT.gym).includes(exercise.equipment);
    const issueBlocked = exercise.avoid.some(tag => issues.includes(tag));
    if (!gearAvailable && issueBlocked) bothExcluded += 1;
    else if (!gearAvailable) equipmentExcluded += 1;
    else if (issueBlocked) issueExcluded += 1;
  }
  return { total: EXERCISES.length, available: available.size, equipmentExcluded, issueExcluded, bothExcluded };
}

export function getExerciseSubstitutions(exerciseId, profile = {}) {
  const original = EXERCISES.find(item => item.id === exerciseId);
  if (!original) return [];
  return getExerciseLibrary(profile)
    .filter(item => item.id !== exerciseId && item.focus === original.focus && (item.pattern === original.pattern || item.muscle === original.muscle))
    .map(item => {
      const reason = item.muscle === original.muscle
        ? `Same muscle group · ${item.gear.map(key => GEAR_LABELS[key] || key).join(' + ')}`
        : `Same movement focus · ${item.gear.map(key => GEAR_LABELS[key] || key).join(' + ')}`;
      return { ...item, reason };
    })
    .sort((a, b) => (a.muscle === original.muscle ? 0 : 1) - (b.muscle === original.muscle ? 0 : 1) || a.name.localeCompare(b.name));
}

export function getExerciseGearLabel(exercise) {
  const canonical = exercise?.gear ? exercise : EXERCISES.find(item => item.id === exercise?.id);
  return (canonical?.gear || []).map(item => GEAR_LABELS[item] || item).join(' + ') || 'Bodyweight';
}
