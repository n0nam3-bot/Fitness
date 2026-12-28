// Warm-up, mobility and cardio sessions. Saved in settings.beyondLog.
const S = (name, seconds, avoid = []) => ({ name, seconds, avoid });
export const SESSIONS = {
  'Warm-up': [S('March in place', 60, ['ankle']), S('Arm circles, both directions', 45, ['shoulder']), S('Hip circles', 45, ['hip']), S('Bodyweight good mornings', 45, ['lower_back']), S('Shallow squats', 60, ['knee', 'hip', 'ankle']), S('Wall push-ups', 45, ['shoulder', 'wrist'])],
  Mobility: [S('Neck turns, slow and small', 40, ['neck']), S('Doorway chest stretch', 60, ['shoulder']), S('Cat and cow on hands and knees', 60, ['wrist', 'knee']), S('Kneeling hip flexor stretch, switch halfway', 80, ['knee', 'hip']), S('Seated hamstring stretch, switch halfway', 80, ['lower_back']), S('Calf stretch at a wall, switch halfway', 60, ['ankle']), S('Slow breathing', 60)],
  Cardio: [S('Easy walk or bike', 180), S('Steady pace: you can still talk in short sentences', 600), S('Easy cool-down', 180)]
};
export const stepsFor = (name, issues = []) => name === 'Cardio' && issues.includes('cardio') ? [] : SESSIONS[name].filter(s => !s.avoid.some(a => issues.includes(a)));
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function initBeyond({ state, save, toast }) {
  const card = document.querySelector('#beyondPanel');
  const render = () => {
    const week = (state().settings.beyondLog || []).filter(e => Date.now() - Date.parse(e.date) < 7 * 864e5).length;
    card.innerHTML = `<h2>Beyond lifting</h2><p class="muted">${week} saved in the last 7 days</p><div class="beyond-list">${Object.keys(SESSIONS).map(n => `<button type="button" class="button button-secondary" data-beyond="${n}">${n}</button>`).join('')}</div>`;
  };
  card.addEventListener('click', event => {
    const name = event.target.closest('[data-beyond]')?.dataset.beyond;
    if (!name) return;
    const steps = stepsFor(name, state().profile.issues);
    if (!steps.length) return toast('Cardio is off because a heart or circulation restriction is flagged. Check with a doctor first.', true);
    const dialog = document.body.appendChild(document.createElement('dialog'));
    dialog.className = 'guide-dialog';
    let index = 0, end = 0, left = steps[0].seconds, timer = 0;
    dialog.innerHTML = `<form method="dialog"><h2>${name}</h2><button class="button button-secondary">Close</button></form><p class="muted" data-count></p><p class="guide-cue" data-step aria-live="polite"></p><p class="beyond-time" data-time></p><div class="beyond-list"><button type="button" class="button button-primary" data-go>Start</button><button type="button" class="button button-secondary" data-next></button></div><p class="muted">Stop if you feel pain, dizziness or chest discomfort.</p>`;
    const q = s => dialog.querySelector(s);
    const show = () => {
      q('[data-count]').textContent = `Step ${index + 1} of ${steps.length}`;
      q('[data-step]').textContent = steps[index].name;
      q('[data-time]').textContent = clock(left);
      q('[data-go]').textContent = timer ? 'Pause' : 'Start';
      q('[data-next]').textContent = index === steps.length - 1 ? 'Save session' : 'Next step';
    };
    const stop = () => { clearInterval(timer); timer = 0; };
    q('[data-go]').onclick = () => {
      if (timer) stop();
      else {
        end = Date.now() + left * 1000;
        timer = setInterval(() => { left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (!left) { stop(); navigator.vibrate?.(200); } show(); }, 250);
      }
      show();
    };
    q('[data-next]').onclick = () => {
      stop();
      if (index < steps.length - 1) { left = steps[++index].seconds; return show(); }
      const log = state().settings.beyondLog || [];
      state().settings.beyondLog = [...log, { name, date: new Date().toISOString() }].slice(-200);
      save(); render(); dialog.close(); toast(`${name} saved.`);
    };
    dialog.addEventListener('close', () => { stop(); dialog.remove(); });
    show(); dialog.showModal();
  });
  render();
}
