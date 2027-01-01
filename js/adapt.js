// Turns today's check-in into a rest day or an adjusted session.
import { calculateReadiness } from './recovery.js';
const MUSCLES = { Chest: ['chest'], 'Upper chest': ['chest'], Back: ['back'], Shoulders: ['shoulders'], 'Rear delts': ['shoulders'], Biceps: ['biceps'], Triceps: ['triceps'], Quads: ['quads'], 'Quads / glutes': ['quads', 'glutes'], 'Lower body': ['quads', 'glutes', 'hamstrings'], Hamstrings: ['hamstrings'], Glutes: ['glutes'], Calves: ['calves'], Core: ['core'] };
export const LEVELS = { rest: 'Rest day', recovery: 'Recovery session', reduced: 'Reduced session', normal: 'Planned session' };
export function assessCheckin(check) {
  const { score } = calculateReadiness(check), sleep = Number(check.sleepHours), energy = Number(check.energy), stress = Number(check.stress), pain = Number(check.pain) || 0;
  const area = pain > 0 ? check.painArea || '' : '';
  let level = pain >= 7 || score < 35 || (sleep < 4 && energy <= 1) ? 'rest' : (pain >= 4 && !area) || score < 50 || sleep < 5 ? 'recovery' : score < 65 || sleep < 6 ? 'reduced' : 'normal';
  if (area && pain >= 4 && level === 'normal') level = 'reduced';
  const reasons = [sleep < 6 && `${sleep} hours of sleep`, energy <= 2 && 'low energy', stress >= 4 && 'high stress', (pain >= 4 || area) && `${area ? area.replace('_', ' ') + ' ' : ''}pain ${pain} of 10`, Object.values(check.soreness || {}).some(v => v >= 6) && 'sore muscles'].filter(Boolean);
  return { level, score, area, pain, reasons: reasons.length ? reasons : [`check-in score ${score}`], soreness: check.soreness || {} };
}
const lighter = (kg, factor) => kg ? Math.round(kg * factor * 2) / 2 : kg;
const rank = e => ['machines', 'bodyweight', 'bands', 'dumbbells', 'cables'].findIndex(g => e.gear?.includes(g)) + 1 || 9;
export function adaptDay(day, status, substitutes) {
  const changes = [], used = new Set(day.exercises.map(e => e.id)), exercises = [];
  for (const original of day.exercises) {
    let ex = { ...original };
    const sore = Math.max(0, ...(MUSCLES[ex.muscle] || []).map(m => Number(status.soreness[m]) || 0));
    if (sore >= 9) { changes.push(`${ex.name}: left out, ${ex.muscle.toLowerCase()} very sore`); continue; }
    const notes = [];
    if (status.area && ex.avoid?.includes(status.area)) {
      if (status.pain >= 4) {
        const safe = substitutes(ex.id).find(e => !e.avoid?.includes(status.area) && e.difficulty !== 2 && !used.has(e.id) && !e.name.includes(','));
        if (!safe) { changes.push(`${ex.name}: left out to protect your ${status.area.replace('_', ' ')}`); continue; }
        used.add(safe.id);
        notes.push(`swapped to ${safe.name} to protect your ${status.area.replace('_', ' ')}`);
        const { look, base, extra, ...kept } = ex;
        ex = { ...kept, ...safe, targetWeightKg: 0 };
      } else notes.push(`stop if ${status.area.replace('_', ' ')} pain rises`);
    }
    let factor = status.level === 'recovery' ? 0.75 : status.level === 'reduced' ? 0.9 : 1;
    if (sore >= 6) factor = Math.min(factor, 0.85);
    if (status.area && original.avoid?.includes(status.area)) factor = Math.min(factor, status.pain >= 4 ? 0.75 : 0.9);
    if (status.level === 'recovery') {
      // Same kind of movement first, then the easiest equipment. Comma names are tempo variants.
      const kind = ex.name.split(' ').at(-1).toLowerCase(), order = e => (e.name.toLowerCase().includes(kind) ? 0 : 10) + rank(e);
      const option = substitutes(ex.id).filter(e => !e.gear?.includes('barbell') && !used.has(e.id) && !e.name.includes(',')).sort((a, b) => order(a) - order(b))[0];
      if (option) {
        notes.push(`swapped to ${option.name}`);
        used.add(option.id);
        const { look, base, extra, ...kept } = ex;
        ex = { ...kept, ...option, targetWeightKg: 0 };
      }
      ex.repsMin = Math.max(ex.repsMin, 10); ex.repsMax = Math.max(ex.repsMax, 15); ex.restSec = (ex.restSec || 60) + 30;
      notes.push(`${ex.repsMin} to ${ex.repsMax} easy reps`);
    }
    const sets = status.level === 'recovery' ? Math.min(ex.sets, 2) : status.level === 'reduced' || sore >= 6 ? Math.max(Math.min(ex.sets, 2), ex.sets - 1) : ex.sets;
    if (sets !== ex.sets) notes.push(`${sets} sets instead of ${ex.sets}`);
    if (factor < 1) notes.push(`about ${Math.round((1 - factor) * 100)}% less weight`);
    ex = { ...ex, sets, targetWeightKg: lighter(ex.targetWeightKg, factor) };
    if (notes.length) changes.push(`${original.name}: ${notes.join(', ')}`);
    exercises.push(ex);
  }
  return { day: { ...day, exercises }, changes };
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function flagHtml({ level, reasons, changes }) {
  const rest = level === 'rest';
  return `<div class="checkin-flag" role="status"><strong>⚑ Check-in: ${rest || level !== 'normal' ? LEVELS[level] : 'Sore muscles adjusted'}</strong><p>Because of ${esc(reasons.join(', '))}.</p>${rest ? '<p>Skip lifting today. If pain is sharp or worsening, or you have chest pain or dizziness, get medical care.</p>' : `<details><summary>What changed (${changes.length})</summary><ul>${changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>`}</div>`;
}

// Practice sets before the first exercise: weight and reps, lowered only when something is clearly off.
const LB = 0.45359237;
export function practicePlan({ settings = {}, goal, exercise = {}, check }) {
  const imperial = settings.unit === 'lb', unit = imperial ? 'lb' : 'kg', standard = imperial ? 5 : 2.5;
  const stored = Number(settings.warmupKg);
  const base = settings.warmupKg != null && stored >= 0 ? Math.round((imperial ? stored / LB : stored) * 4) / 4 : standard;
  const status = check ? assessCheckin(check) : null;
  const sore = Math.max(0, ...(MUSCLES[exercise.muscle] || []).map(m => Number(status?.soreness[m]) || 0));
  const low = status?.level === 'recovery' || status?.level === 'rest' || sore >= 8;
  const step = standard / 2;
  const weight = low && base > 0 ? Math.min(base, Math.max(step, Math.floor(base / 2 / step) * step)) : base;
  const strength = goal === 'strength';
  const reps = low ? (strength ? [8, 8] : [8]) : strength ? [10, 6, 3] : [10, 10];
  const gear = exercise.gear || [];
  const load = gear.includes('barbell') ? (weight ? `a ${weight} ${unit} plate on each side` : 'the empty bar, no plates')
    : gear.includes('dumbbells') ? (weight ? `${weight} ${unit} in each hand` : 'no weight')
    : gear.includes('machines') || gear.includes('cables') ? (weight ? `about ${weight} ${unit} on the machine or cable` : 'the lightest setting')
    : gear.includes('bands') ? 'your lightest band' : 'bodyweight only';
  const loaded = /barbell|dumbbells|machines|cables/.test(gear.join());
  return { weight, base, unit, reps, load, note: low ? `⚑ Check-in: ${loaded && weight < base ? `weight lowered from ${base} to ${weight} ${unit}, ` : ''}fewer practice reps.` : '' };
}
export function practiceHtml(session, state) {
  const day = new Date(session.startedAt).toDateString();
  const plan = practicePlan({ settings: state.settings, goal: state.profile.goal, exercise: session.exercises[0], check: state.progress.readinessChecks.find(c => new Date(c.date).toDateString() === day) });
  return `<ol>${plan.reps.map((n, i) => `<li>Set ${i + 1}: ${n} reps with ${i && plan.reps.length > 2 ? 'a little more weight than the set before' : esc(plan.load)}</li>`).join('')}</ol><p>Rest about 45 seconds between sets. Stop well short of effort.</p>${plan.note ? `<div class="checkin-flag">${esc(plan.note)}</div>` : ''}<p class="muted">Change the warm-up weight on the Plan tab.</p>`;
}
export function bindWarmupSetting({ state, save }) {
  const input = document.querySelector('#warmupWeight');
  const fill = () => {
    const { weight, base, unit } = practicePlan({ settings: state().settings });
    input.value = base ?? weight;
    document.querySelector('#warmupUnit').textContent = unit;
  };
  input.addEventListener('change', () => {
    const value = Number(input.value), settings = state().settings;
    if (input.value !== '' && value >= 0 && value <= 200) settings.warmupKg = settings.unit === 'lb' ? value * LB : value;
    else delete settings.warmupKg;
    save(); fill();
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-view="plan"]')) fill(); });
  fill();
}
