// Inside a workout: warm-up and cool-down, and stopping an exercise that hurts.
import { prepFor, runSession } from './beyond.js';
import { getExerciseSubstitutions, getExerciseLibrary } from './engine.js';
// Close substitutes first, then anything else for the same muscle that is not tagged for the sore area.
const choices = (ex, profile) => [...getExerciseSubstitutions(ex.id, profile), ...getExerciseLibrary(profile).filter(o => o.muscle === ex.muscle && o.id !== ex.id)].filter((o, i, all) => (o.base || o.id) !== (ex.base || ex.id) && all.findIndex(x => (x.base || x.id) === (o.base || o.id)) === i);
const AREAS = { shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist', neck: 'Neck', lower_back: 'Lower back', hip: 'Hip', knee: 'Knee', ankle: 'Ankle' };
let ctx;

export const prepLine = (day, profile) => {
  const { warm, cool } = prepFor(day, profile), list = steps => steps.map(s => s.name).join(', ');
  return `<details><summary>Warm-up and cool-down</summary><p class="muted">Before: ${list(warm)}</p><p class="muted">After: ${list(cool)}</p></details>`;
};
export function openPrep(part) {
  const session = ctx.state.sessions.active, steps = session && prepFor(session, ctx.state.profile)[part];
  if (steps?.length) runSession(part === 'warm' ? 'Warm-up' : 'Cool-down', steps, () => {}, part === 'warm' ? 'Skip to lifts' : 'Close');
}
const button = (label, attrs, kind = 'secondary') => `<button type="button" class="button button-${kind}" ${attrs}>${label}</button>`;
const swaps = (ex, index) => {
  if (!ex.painArea) return `<p>Stop this exercise. Where does it hurt?</p><div class="beyond-list">${Object.entries(AREAS).map(([k, v]) => button(v, `data-hurt-area="${k}" data-i="${index}"`)).join('')}</div>`;
  const issues = [...new Set([...(ctx.state.profile.issues || []), ex.painArea])];
  const used = ctx.state.sessions.active.exercises.map(e => e.id);
  const options = choices(ex, { ...ctx.state.profile, issues }).filter(o => !used.includes(o.id) && !o.avoid?.includes(ex.painArea)).slice(0, 3);
  return `<p>Stopped: ${AREAS[ex.painArea].toLowerCase()} pain. ${options.length ? 'These may be easier on it. Try one very light, or skip.' : 'No safer swap found. Skip it.'} Sharp pain, swelling or numbness: stop the workout and get it checked.</p><div class="beyond-list">${options.map(o => button(o.name, `data-hurt-swap="${o.id}" data-i="${index}"`)).join('')}</div>`;
};
export function decorate(box, session) {
  if (box.querySelector('[data-prep]')) return;
  box.insertAdjacentHTML('afterbegin', `<div class="beyond-list">${button('Warm-up', 'data-prep="warm"')}${button('Cool-down', 'data-prep="cool"')}</div>`);
  box.querySelectorAll('article.workout-exercise').forEach((card, i) => {
    const ex = session.exercises[i];
    if (!ex.stopped) return card.insertAdjacentHTML('beforeend', button('This hurts', `data-hurt="${i}"`));
    card.querySelectorAll('input, select, button:not(.guide-open)').forEach(el => { el.disabled = true; });
    if (!ex.swapped) card.insertAdjacentHTML('beforeend', swaps(ex, i));
  });
}
export function stopExercise(ex) {
  const logged = kind => ex.logs.filter(l => (l.kind === 'warmup') === kind).length;
  ex.plannedSets ??= ex.sets;
  ex.stopped = true; ex.warmupSets = logged(true); ex.sets = logged(false);
}
export function initSession(context) {
  ctx = context;
  document.addEventListener('click', event => {
    const el = event.target.closest('[data-prep],[data-hurt],[data-hurt-area],[data-hurt-swap]');
    if (!el) return;
    if (el.dataset.prep) return openPrep(el.dataset.prep);
    const list = ctx.state.sessions.active.exercises, index = Number(el.dataset.hurt ?? el.dataset.i), ex = list[index];
    if (el.dataset.hurt) stopExercise(ex);
    else if (el.dataset.hurtArea) ex.painArea = el.dataset.hurtArea;
    else {
      const next = choices(ex, ctx.state.profile).find(o => o.id === el.dataset.hurtSwap);
      if (!next) return;
      ex.swapped = true;
      const { repsMin, repsMax, restSec } = ex;
      list.splice(index + 1, 0, { ...next, repsMin, repsMax, restSec, warmupSets: 0, sets: Math.max(1, ex.plannedSets - ex.sets), targetWeightKg: 0, logs: [], fromPain: true, progressionNote: 'Swapped in for pain. Start very light and stop if it hurts.' });
    }
    ctx.persist(); ctx.render();
  });
}
