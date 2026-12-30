// Turns today's check-in into a rest day or an adjusted session.
import { calculateReadiness } from './recovery.js';
const MUSCLES = { Chest: ['chest'], 'Upper chest': ['chest'], Back: ['back'], Shoulders: ['shoulders'], 'Rear delts': ['shoulders'], Biceps: ['biceps'], Triceps: ['triceps'], Quads: ['quads'], 'Quads / glutes': ['quads', 'glutes'], 'Lower body': ['quads', 'glutes', 'hamstrings'], Hamstrings: ['hamstrings'], Glutes: ['glutes'], Calves: ['calves'], Core: ['core'] };
export const LEVELS = { rest: 'Rest day', recovery: 'Recovery session', reduced: 'Reduced session', normal: 'Planned session' };
export function assessCheckin(check) {
  const { score } = calculateReadiness(check), sleep = Number(check.sleepHours), energy = Number(check.energy), stress = Number(check.stress), pain = Number(check.pain) || 0;
  const level = pain >= 7 || score < 35 || (sleep < 4 && energy <= 1) ? 'rest' : pain >= 4 || score < 50 || sleep < 5 ? 'recovery' : score < 65 || sleep < 6 ? 'reduced' : 'normal';
  const reasons = [sleep < 6 && `${sleep} hours of sleep`, energy <= 2 && 'low energy', stress >= 4 && 'high stress', pain >= 4 && `pain ${pain} of 10`, Object.values(check.soreness || {}).some(v => v >= 6) && 'sore muscles'].filter(Boolean);
  return { level, score, reasons: reasons.length ? reasons : [`check-in score ${score}`], soreness: check.soreness || {} };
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
    let factor = status.level === 'recovery' ? 0.75 : status.level === 'reduced' ? 0.9 : 1;
    if (sore >= 6) factor = Math.min(factor, 0.85);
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
