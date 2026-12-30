// Inside a workout: warm-up and cool-down, and stopping an exercise that hurts.
import { prepFor } from './beyond.js';
import { mountGuide, diagram, patternFor, PATTERNS, GUIDES } from './guides.js';
import { exerciseStatus } from './directory.js';
import { getExerciseSubstitutions, getExerciseLibrary } from './engine.js';
// Close substitutes first, then anything else for the same muscle that is not tagged for the sore area.
const choices = (ex, profile) => [...getExerciseSubstitutions(ex.id, profile), ...getExerciseLibrary(profile).filter(o => o.muscle === ex.muscle && o.id !== ex.id)].filter((o, i, all) => (o.base || o.id) !== (ex.base || ex.id) && all.findIndex(x => (x.base || x.id) === (o.base || o.id)) === i);
const AREAS = { shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist', neck: 'Neck', lower_back: 'Lower back', hip: 'Hip', knee: 'Knee', ankle: 'Ankle' };
let ctx;

export const prepLine = (day, profile) => {
  const { warm, cool } = prepFor(day, profile), list = steps => steps.map(s => s.name).join(', ');
  return `<details><summary>Warm-up and cool-down</summary><p class="muted">Before: ${list(warm)}</p><p class="muted">After: ${list(cool)}</p></details>`;
};
const GEAR = ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'];
const find = id => getExerciseLibrary({ equipmentInventory: GEAR, issues: [] }).find(e => e.id === id);
const stars = ex => `${'★'.repeat(ex.rating || 0)}${'☆'.repeat(5 - (ex.rating || 0))} ${exerciseStatus(ex, ctx.state.profile).level}`;
const figure = (move, id) => `<div class="guide-figure" data-move="${move || ''}" data-ex="${id || ''}"></div>`;
// Small looping figures for warm-up steps and swap choices.
function animate() {
  const phase = (1 - Math.cos(performance.now() / 600)) / 2;
  document.querySelectorAll('[data-move]').forEach(el => {
    const ex = el.dataset.ex ? find(el.dataset.ex) : undefined;
    if (el.dataset.ex && (!ex || ex.custom)) return;
    const move = ex ? patternFor(ex, GUIDES[ex.id][0]) : el.dataset.move;
    el.innerHTML = diagram(move, phase, ex ? ex.look || ex.id : '', PATTERNS[move].view || [30, 10], ex);
  });
}
const TITLES = { warm: 'Warm-up', cool: 'Cool-down', cardio: 'Cardio (optional)' };
function prepCard(part, session, open) {
  const steps = prepFor(session, ctx.state.profile)[part], at = session.prep?.[part] || 0;
  if (!steps.length) return '';
  const step = steps[at];
  const body = !open ? '' : step ? `<p class="muted">Step ${at + 1} of ${steps.length}</p><h4>${step.name}</h4>${step.move === 'practice' ? figure('', session.exercises[0].id) : figure(step.move)}<p>${step.how}</p><div class="beyond-list">${button(`Start ${step.seconds}s timer`, `data-timer="${step.seconds}"`)}${button('Next step', `data-step="${part}"`, 'primary')}${button('Skip', `data-skip="${part}"`)}</div>` : '';
  return `<article class="panel prep-card"><h3 data-open="${part}">${TITLES[part]}${step ? '' : ' ✓'}</h3>${body}</article>`;
}
const button = (label, attrs, kind = 'secondary') => `<button type="button" class="button button-${kind}" ${attrs}>${label}</button>`;
const swaps = (ex, index) => {
  if (!ex.painArea) return `<p>Stop this exercise. Where does it hurt?</p><div class="beyond-list">${Object.entries(AREAS).map(([k, v]) => button(v, `data-hurt-area="${k}" data-i="${index}"`)).join('')}</div>`;
  const issues = [...new Set([...(ctx.state.profile.issues || []), ex.painArea])];
  const used = ctx.state.sessions.active.exercises.map(e => e.id);
  const options = choices(ex, { ...ctx.state.profile, issues }).filter(o => !used.includes(o.id) && !o.avoid?.includes(ex.painArea)).slice(0, 3);
  const skip = button('Skip this exercise', `data-hurt-skip data-i="${index}"`);
  return `<p>Stopped: ${AREAS[ex.painArea].toLowerCase()} pain. ${options.length ? 'These may be easier on it. Try one very light, or skip.' : 'No safer swap found. Skip it.'} Sharp pain, swelling or numbness: stop the workout and get it checked.</p><div class="beyond-list">${options.map(o => `<div><h4>${o.name}</h4><p>${stars(o)}</p>${figure('', o.id)}${button('Use this', `data-hurt-swap="${o.id}" data-i="${index}"`, 'primary')}</div>`).join('')}${skip}</div>`;
};
export function decorate(box, session) {
  if (box.querySelector('.prep-card')) return;
  const cards = [...box.querySelectorAll('article.workout-exercise')];
  const done = ex => ex.stopped ? ex.swapped : ex.logs.length >= (Number(ex.warmupSets) || 0) + ex.sets;
  const left = part => (session.prep?.[part] || 0) < prepFor(session, ctx.state.profile)[part].length;
  const next = session.exercises.findIndex(ex => !done(ex));
  const current = left('warm') && !session.exercises.some(ex => ex.logs.length) ? 'warm' : next >= 0 ? next : 'cool';
  const open = ctx.open ?? current;
  cards[0]?.insertAdjacentHTML('beforebegin', prepCard('warm', session, open === 'warm'));
  cards.at(-1)?.insertAdjacentHTML('afterend', prepCard('cool', session, open === 'cool') + prepCard('cardio', session, open === 'cardio'));
  cards.forEach((card, i) => {
    const ex = session.exercises[i];
    card.querySelector('.guide-open')?.remove();
    card.dataset.open = i;
    card.classList.toggle('collapsed', open !== i);
    if (done(ex) && !ex.stopped) card.insertAdjacentHTML('beforeend', `<div class="keep beyond-list"><span>How hard was it?</span>${[[6, 'Easy'], [8, 'Good'], [9, 'Hard']].map(([v, t]) => button(t, `data-effort="${v}" data-i="${i}" aria-pressed="${ex.effort === v}"`, ex.effort === v ? 'primary' : 'secondary')).join('')}</div>`);
    if (ex.stopped) {
      card.querySelectorAll('input, select, button:not([data-effort])').forEach(el => { el.disabled = true; });
      if (!ex.swapped && open === i) card.insertAdjacentHTML('beforeend', swaps(ex, i));
    } else if (open === i) {
      card.insertAdjacentHTML('beforeend', button('This hurts', `data-hurt="${i}"`));
      const lib = find(ex.id);
      if (lib && !lib.custom) {
        const host = document.createElement('div');
        card.querySelector('.set-list').before(host);
        mountGuide(lib, host, exerciseStatus(lib, ctx.state.profile).level);
        // Setup and tips go under the set logger so logging stays close to the figure.
        const more = document.createElement('div');
        card.querySelector('.set-list').after(more);
        for (let node = host.querySelector('h3'); node;) { const after = node.nextSibling; more.append(node); node = after; }
      }
    }
  });
  animate();
  if (ctx.shown !== undefined && ctx.shown !== open) box.querySelector('article:not(.collapsed) [data-timer], article.workout-exercise:not(.collapsed)')?.closest('article').scrollIntoView({ block: 'start' });
  ctx.shown = open;
}
export function stopExercise(ex) {
  const logged = kind => ex.logs.filter(l => (l.kind === 'warmup') === kind).length;
  ex.plannedSets ??= ex.sets;
  ex.stopped = true; ex.warmupSets = logged(true); ex.sets = logged(false);
}
export function initSession(context) {
  ctx = context;
  setInterval(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.querySelector('[data-move]')) animate(); }, 90);
  document.addEventListener('click', event => { if (event.target.closest('[data-action="log-set"]')) ctx.open = undefined; }, true);
  document.addEventListener('click', event => {
    const session = ctx.state.sessions.active;
    if (!session) return;
    const el = event.target.closest('[data-hurt],[data-hurt-area],[data-hurt-swap],[data-hurt-skip],[data-effort],[data-step],[data-skip],[data-timer],[data-open]');
    if (!el || (el.matches('article') && event.target.closest('button,input,select,summary,label,a,.guide-figure'))) return;
    const d = el.dataset, list = session.exercises, index = Number(d.hurt ?? d.i), ex = list[index];
    if (d.timer) {
      const end = Date.now() + d.timer * 1000, tick = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); el.textContent = s ? `${s}s` : 'Time'; if (!s || !el.isConnected) { clearInterval(tick); if (!s) navigator.vibrate?.(200); } }, 250);
      return;
    }
    if (d.open !== undefined) { const to = /^\d+$/.test(d.open) ? Number(d.open) : d.open; if (ctx.shown === to) return; ctx.open = to; }
    else if (d.step || d.skip) { const part = d.step || d.skip; session.prep = { ...session.prep, [part]: d.skip ? 99 : (session.prep?.[part] || 0) + 1 }; ctx.open = d.step && session.prep[part] < prepFor(session, ctx.state.profile)[part].length ? part : undefined; }
    else if (d.effort) { ex.effort = Number(d.effort); for (const log of ex.logs) if (log.kind !== 'warmup') log.rpe = ex.effort; }
    else if (d.hurt) { stopExercise(ex); ctx.open = index; }
    else if (d.hurtArea) ex.painArea = d.hurtArea;
    else if (d.hurtSkip !== undefined) { ex.swapped = true; ctx.open = undefined; }
    else {
      const next = choices(ex, ctx.state.profile).find(o => o.id === d.hurtSwap);
      if (!next) return;
      ex.swapped = true; ctx.open = undefined;
      const { repsMin, repsMax, restSec } = ex;
      list.splice(index + 1, 0, { ...next, repsMin, repsMax, restSec, warmupSets: 0, sets: Math.max(1, ex.plannedSets - ex.sets), targetWeightKg: 0, logs: [], fromPain: true, progressionNote: 'Swapped in for pain. Start very light and stop if it hurts.' });
    }
    ctx.persist(); ctx.render();
  });
}
