export const APP_VERSION = '0.22.5';
export const STORAGE_KEYS = Object.freeze({
  schema: 'fitness.v1.schema',
  profile: 'fitness.v1.profile',
  routines: 'fitness.v1.routines',
  sessions: 'fitness.v1.sessions',
  progress: 'fitness.v1.progress',
  settings: 'fitness.v1.settings'
});
export const EQUIPMENT_ITEMS = Object.freeze([
  { id: 'barbell', label: 'Barbell & plates' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'machines', label: 'Weight machines' },
  { id: 'cables', label: 'Cable station' },
  { id: 'bench', label: 'Adjustable bench' },
  { id: 'rack', label: 'Squat rack' },
  { id: 'bands', label: 'Resistance bands' },
  { id: 'bodyweight', label: 'Bodyweight / floor space' }
]);
export const EQUIPMENT_PRESETS = Object.freeze({
  gym: ['barbell','dumbbells','machines','cables','bench','rack','bands','bodyweight'],
  dumbbells: ['dumbbells','bench','bands','bodyweight'],
  home: ['bands','bodyweight']
});
export const DEFAULT_STATE = Object.freeze({
  profile: { age: 28, sex: 'male', heightCm: 175, weightKg: 80, targetWeightKg: 75, activity: 1.55, goal: 'hypertrophy', experience: 'beginner', equipment: 'gym', equipmentInventory: [...EQUIPMENT_PRESETS.gym], days: 4, issues: [] },
  routines: null,
  sessions: { active: null, history: [] },
  progress: { weightLogs: [], measurements: [], readinessChecks: [] },
  settings: { unit: 'kg', restSeconds: 90, progressionStyle: 'balanced', effortCap: 8, deloadNext: false }
});
export const ISSUE_LABELS = Object.freeze({ lower_back:'Lower back', shoulder:'Shoulders / rotator cuff', knee:'Knees', wrist:'Wrists', elbow:'Elbows', neck:'Neck', hip:'Hips', ankle:'Ankles / feet', cardio:'Blood pressure / cardio limits' });
export const GOAL_LABELS = Object.freeze({ hypertrophy:'Hypertrophy / Bodybuilding', strength:'Strength', fatloss:'Fat loss / Conditioning', recomp:'Recomposition', general:'General fitness' });
export const EXPERIENCE_LABELS = Object.freeze({ beginner:'Beginner', intermediate:'Intermediate', advanced:'Advanced' });
export const EQUIPMENT_LABELS = Object.freeze({ gym:'Full gym', dumbbells:'Dumbbells only', home:'Bodyweight / home' });
