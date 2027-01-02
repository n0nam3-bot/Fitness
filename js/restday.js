// Mobility or cardio on its own, from Today. Finished sessions go to settings.beyondLog.
import { stepsFor } from './beyond.js';
import { animate } from './session.js';

let ctx, run = null, timer = 0;
const button = (label, attrs, kind = 'secondary') => `<button type="button" class="button button-${kind}" ${attrs}>${label}</button>`;
const today = date => new Date(date).toDateString() === new Date().toDateString();

function limits() {
  const state = ctx.state, check = [...(state.progress.readinessChecks || [])].reverse().find(c => today(c.date));
  const pain = Number(check?.pain) || 0, area = pain ? check.painArea || '' : '';
  return { pain, area, issues: [...(state.profile.issues || []), ...(area ? [area] : [])] };
}

export function showRestDay() {
  if (!ctx) return; // the first render happens before setup; initRestDay draws it then
  clearInterval(timer); timer = 0;
  let panel = document.querySelector('#restDayPanel');
  if (!panel) {
    panel = document.createElement('section');
    panel.className = 'panel prep-card'; panel.id = 'restDayPanel';
    document.querySelector('#todayCheckin').after(panel);
  }
  const { pain, area, issues } = limits(), title = ctx.isRestDay() ? 'Rest day: mobility or cardio' : 'Mobility and cardio';
  if (pain >= 7) { run = null; panel.innerHTML = `<h2>${title}</h2><p>You logged ${pain} of 10 pain today. Rest, and get it checked if it is sharp, swollen or numb.</p>`; return; }
  if (!run) {
    const done = (ctx.state.settings.beyondLog || []).filter(e => today(e.date)).map(e => e.name);
    const choices = ['Mobility', 'Cardio'].map(name => {
      const steps = stepsFor(name, issues), minutes = Math.round(steps.reduce((sum, s) => sum + s.seconds, 0) / 60);
      return steps.length ? button(`${name}, ${minutes} min${done.includes(name) ? ' ✓' : ''}`, `data-rest="${name}"`) : '';
    }).join('');
    panel.innerHTML = `<h2>${title}</h2>${area ? `<p class="muted">Filtered for today’s ${area.replace('_', ' ')} pain. Stop anything that hurts.</p>` : ''}<div class="beyond-list">${choices}</div>${issues.includes('cardio') ? '<p class="muted">Cardio is off because of your heart filter. Check with a doctor first.</p>' : ''}`;
    return;
  }
  const step = run.steps[run.at];
  panel.innerHTML = `<h2>${run.name}</h2><p class="muted">Step ${run.at + 1} of ${run.steps.length}</p><h3>${step.name}</h3><div class="guide-figure" data-move="${step.move}" data-ex=""></div><p>${step.how}</p><div class="beyond-list">${button(`Start ${step.seconds}s timer`, 'data-rest-timer')}${button(run.at === run.steps.length - 1 ? 'Finish' : 'Next step', 'data-rest-next', 'primary')}${button('Stop', 'data-rest-stop')}</div>`;
  animate();
}

export function initRestDay(context) {
  ctx = context;
  document.addEventListener('click', event => {
    const el = event.target.closest('#restDayPanel button');
    if (!el) return;
    if (el.dataset.rest) run = { name: el.dataset.rest, steps: stepsFor(el.dataset.rest, limits().issues), at: 0 };
    else if (el.hasAttribute('data-rest-stop')) run = null;
    else if (el.hasAttribute('data-rest-next')) {
      if (++run.at >= run.steps.length) {
        ctx.state.settings.beyondLog = [...(ctx.state.settings.beyondLog || []), { name: run.name, date: new Date().toISOString() }];
        ctx.persist(); ctx.toast(`${run.name} saved.`); run = null;
      }
    } else {
      if (timer) { clearInterval(timer); timer = 0; el.textContent = 'Restart timer'; return; }
      const end = Date.now() + run.steps[run.at].seconds * 1000;
      timer = setInterval(() => {
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        el.textContent = left ? `${left}s` : 'Time';
        if (!left) { clearInterval(timer); timer = 0; navigator.vibrate?.(200); }
      }, 250);
      return;
    }
    showRestDay();
  });
  showRestDay();
}
