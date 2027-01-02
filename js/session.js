// Inside a workout: warm-up and cool-down, and stopping an exercise that hurts.
import { prepFor } from './beyond.js';
import { repPlan, harderThan } from './reps.js';
import { practiceHtml } from './adapt.js';
import { mountGuide, diagram, patternFor, PATTERNS, GUIDES } from './guides.js';
import { exerciseStatus } from './directory.js';
import { getExerciseSubstitutions, getExerciseLibrary } from './engine.js';
// Close substitutes first, then anything else for the same muscle that is not tagged for the sore area.
const choices = (ex, profile) => [...getExerciseSubstitutions(ex.id, profile), ...getExerciseLibrary(profile).filter(o => o.muscle === ex.muscle && o.id !== ex.id)].filter((o, i, all) => (o.base || o.id) !== (ex.base || ex.id) && all.findIndex(x => (x.base || x.id) === (o.base || o.id)) === i);
const AREAS = { shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist', neck: 'Neck', lower_back: 'Lower back', hip: 'Hip', knee: 'Knee', ankle: 'Ankle' };
let ctx, timer;

export const prepLine = (day, profile) => {
  const { warm, cool } = prepFor(day, profile), list = steps => steps.map(s => s.name).join(', ');
  return `<details><summary>Warm-up and cool-down</summary><p class="muted">Before: ${list(warm)}</p><p class="muted">After: ${list(cool)}</p></details>`;
};
const GEAR = ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'];
const find = id => getExerciseLibrary({ equipmentInventory: GEAR, issues: [] }).find(e => e.id === id);
const stars = ex => `${'★'.repeat(ex.rating || 0)}${'☆'.repeat(5 - (ex.rating || 0))} ${exerciseStatus(ex, ctx.state.profile).level}`;
const figure = (move, id) => `<div class="guide-figure" data-move="${move || ''}" data-ex="${id || ''}"></div>`;
// Small looping figures for warm-up steps and swap choices.
export function animate() {
  const phase = (1 - Math.cos(performance.now() / 600)) / 2;
  document.querySelectorAll('[data-move]').forEach(el => {
    const ex = el.dataset.ex ? find(el.dataset.ex) : undefined;
    if (el.dataset.ex && (!ex || ex.custom)) return;
    const move = ex ? patternFor(ex, GUIDES[ex.id][0]) : el.dataset.move;
    el.innerHTML = diagram(move, phase, ex ? ex.look || ex.id : '', PATTERNS[move].view || [30, 10], ex);
  });
}
const TITLES = { warm: 'Warm-up', cool: 'Cool-down', cardio: 'Cardio (optional)' };
// Steps tagged for an area that hurt today are passed over.
const sore = (session, step) => step.avoid.some(area => Object.values(session.prepPain || {}).includes(area));
const nextStep = (session, steps, from) => { let i = from; while (i < steps.length && sore(session, steps[i])) i++; return i; };
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function prepCard(part, session, open) {
  const steps = prepFor(session, ctx.state.profile)[part], at = session.prep?.[part] || 0;
  if (!steps.length) return '';
  const step = steps[at], pain = session.prepPain || {};
  let body = '';
  if (open) {
    const list = `<div class="step-list">${steps.map((s, i) => button(pain[s.name] ? '✕' : sore(session, s) ? '–' : i < at ? '✓' : String(i + 1), `data-goto="${part}" data-n="${i}" aria-label="${s.name}" aria-current="${i === at}"`, i === at ? 'primary' : 'secondary')).join('')}</div>`;
    const ask = ctx.asking === part && step ? `<p>Where does it hurt?</p><div class="beyond-list">${Object.entries(AREAS).map(([k, v]) => button(v, `data-prep-area="${k}" data-part="${part}"`)).join('')}</div>` : '';
    body = list + (step ? `<p class="muted">Step ${at + 1} of ${steps.length}</p><h4>${step.name}</h4>${step.move === 'practice' ? practiceHtml(session, ctx.state) : `<p>${step.how}</p>`}${pain[step.name] ? `<p>You marked ${AREAS[pain[step.name]].toLowerCase()} pain here. Skip it.</p>` : ''}<div class="prep-guide" data-step-at="${at}"></div>${ask}
      <div class="step-actions">${button(`Start ${clock(step.seconds)} timer`, `data-timer="${step.seconds}"`)}${button('Next step', `data-step="${part}"`, 'primary')}${at ? button('Back', `data-goto="${part}" data-n="${at - 1}"`) : ''}${button('This hurts', `data-prep-hurt="${part}"`)}${button('Skip all', `data-skip="${part}"`)}</div>` : '<p>Done. Tap a step to repeat it.</p>');
  }
  return `<article class="panel prep-card" data-part="${part}"><h3 data-open="${part}">${TITLES[part]}${step ? '' : ' ✓'}</h3>${body}</article>`;
}
function mountStep(box, session) {
  const host = box.querySelector('.prep-guide');
  if (!host) return;
  const part = host.closest('.prep-card').dataset.part, step = prepFor(session, ctx.state.profile)[part][host.dataset.stepAt];
  const practice = step.move === 'practice' && find(session.exercises[0].id);
  if (practice && practice.custom) return;
  mountGuide(practice || { id: 'step', step: true, name: step.name, move: step.move === 'practice' ? 'march' : step.move, muscle: PATTERNS[step.move]?.second || 'Whole body', gear: [], setup: step.how, slow: part === 'cool' }, host);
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
// Bar loading for the weight in the next set, using a standard bar and plates.
function plates(card) {
  const out = card.querySelector('.plate-help p'), unit = card.querySelector('.set-head span:nth-child(2)')?.textContent.trim();
  if (!out) return;
  const lb = unit === 'lb', bar = lb ? 45 : 20, weight = Number(card.querySelector('[data-field="weight"]')?.value);
  if (!(weight >= bar)) { out.textContent = `Enter at least the ${bar} ${unit} bar weight in the next set.`; return; }
  let left = (weight - bar) / 2;
  const side = [];
  for (const p of lb ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]) while (left >= p - 1e-9) { side.push(p); left -= p; }
  const step = lb ? 5 : 2.5, ramp = [[.4, 8], [.6, 5], [.8, 3]].map(([f, reps]) => `${Math.max(bar, Math.round(weight * f / step) * step)} × ${reps}`);
  out.textContent = `Each side: ${side.join(' + ') || 'empty bar'}${left > .01 ? ` (${(left * 2).toFixed(1)} ${unit} short)` : ''}. Warm-up: ${ramp.join(', ')} ${unit}.`;
}
const stepFor = (ex, session) => harderThan(find(ex.id) || ex, getExerciseLibrary(ctx.state.profile), session.exercises.map(e => e.id));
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
      const marked = Object.values(session.prepPain || {}).find(area => (find(ex.id) || ex).avoid?.includes(area));
      if (marked) card.querySelector('.set-list').insertAdjacentHTML('beforebegin', `<p>You marked ${AREAS[marked].toLowerCase()} pain in the warm-up. This exercise may load it. Go very light, or tap This hurts to swap or skip.</p>`);
      card.insertAdjacentHTML('beforeend', button('This hurts', `data-hurt="${i}"`));
      const reps = !session.returnStage && !ex.stepUp && repPlan(ex, ctx.state.sessions.history);
      if (reps) {
        const up = reps.ready && !ex.logs.length && stepFor(ex, session);
        card.querySelector('.set-list').insertAdjacentHTML('beforebegin', `<p>Last time: ${reps.done.join(', ')} reps. ${up ? 'You reached the top of the range. Ready for a harder version?' : reps.ready ? 'You reached the top of the range. Slow each rep down or add a set.' : `Aim for ${reps.target} today.`}</p>${up ? button(`Switch to ${up.name}`, `data-harder="${i}"`, 'primary') : ''}`);
      }
      const lib = find(ex.id);
      if (lib?.gear.includes('barbell') && !/smith/i.test(lib.name)) {
        card.querySelector('.set-list').insertAdjacentHTML('beforebegin', '<details class="plate-help"><summary>Plates and warm-up sets</summary><p></p></details>');
        plates(card);
      }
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
  mountStep(box, session);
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
  document.addEventListener('input', e => { if (e.target.matches('[data-field="weight"]')) plates(e.target.closest('article')); });
  setInterval(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.querySelector('[data-move]')) animate(); }, 90);
  document.addEventListener('click', event => { if (event.target.closest('[data-action="log-set"]')) ctx.open = undefined; }, true);
  document.addEventListener('click', event => {
    const session = ctx.state.sessions.active;
    if (!session) return;
    const el = event.target.closest('[data-hurt],[data-hurt-area],[data-hurt-swap],[data-hurt-skip],[data-effort],[data-step],[data-skip],[data-timer],[data-open],[data-goto],[data-prep-hurt],[data-prep-area],[data-harder]');
    if (!el || (el.matches('article') && event.target.closest('button,input,select,summary,label,a,.guide-figure'))) return;
    const d = el.dataset, list = session.exercises, index = Number(d.hurt ?? d.i), ex = list[index];
    if (d.harder !== undefined) {
      const at = Number(d.harder), old = list[at], up = stepFor(old, session);
      if (!up) return;
      const swap = ex => ({ ...up, sets: ex.sets, repsMin: ex.repsMin, repsMax: ex.repsMax, restSec: ex.restSec, warmupSets: ex.warmupSets, supersetGroup: ex.supersetGroup, targetWeightKg: 0, stepUp: true, progressionNote: 'Harder version. Start at the low end of the rep range.' });
      list[at] = { ...swap(old), logs: [] };
      // Keep it in the plan too, so it is there next time.
      const day = ctx.state.routines.sessions?.[session.dayIndex];
      if (day?.name === session.routineName) day.exercises = day.exercises.map(ex => (ex.id === old.id ? { ...swap(ex), stepUp: false } : ex));
      ctx.persist(); return ctx.render();
    }
    if (d.timer) {
      // One timer at a time. Tapping a running timer stops it.
      const running = timer && timer.el;
      if (timer) { clearInterval(timer.tick); timer.el.textContent = timer.label; timer = null; }
      if (running === el) return;
      const end = Date.now() + d.timer * 1000, label = el.textContent;
      const show = () => {
        const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        el.textContent = s ? `${clock(s)} · tap to stop` : 'Time';
        if (!s || !el.isConnected) { clearInterval(timer.tick); timer = null; if (!s) navigator.vibrate?.(200); }
      };
      timer = { el, label, tick: setInterval(show, 250) };
      show();
      return;
    }
    if (d.prepHurt) { ctx.asking = d.prepHurt; ctx.open = d.prepHurt; ctx.render(); return; }
    ctx.asking = undefined;
    if (d.goto) { session.prep = { ...session.prep, [d.goto]: Number(d.n) }; ctx.open = d.goto; }
    else if (d.prepArea) {
      const part = d.part, steps = prepFor(session, ctx.state.profile)[part], at = session.prep?.[part] || 0;
      session.prepPain = { ...session.prepPain, [steps[at].name]: d.prepArea };
      session.prep = { ...session.prep, [part]: nextStep(session, steps, at + 1) };
      ctx.open = part;
    }
    else if (d.open !== undefined) { const to = /^\d+$/.test(d.open) ? Number(d.open) : d.open; if (ctx.shown === to) return; ctx.open = to; }
    else if (d.step || d.skip) { const part = d.step || d.skip; session.prep = { ...session.prep, [part]: d.skip ? 99 : nextStep(session, prepFor(session, ctx.state.profile)[part], (session.prep?.[part] || 0) + 1) }; ctx.open = d.step && session.prep[part] < prepFor(session, ctx.state.profile)[part].length ? part : undefined; }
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
