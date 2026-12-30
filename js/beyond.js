// Warm-up, mobility and cardio sessions with how-to text. Saved in settings.beyondLog.
const S = (name, seconds, area, how, avoid = []) => ({ name, seconds, area, how, avoid });
export const SESSIONS = {
  'Warm-up': [
    S('March in place', 60, 'all', 'Stand tall. Lift your knees in turn and swing your arms.', ['ankle']),
    S('Seated marching', 60, 'all', 'Sit tall. Lift your knees in turn and swing your arms.'),
    S('Arm circles, both directions', 45, 'upper', 'Arms out to the sides. Draw small circles, then bigger ones.', ['shoulder']),
    S('Shoulder blade squeezes', 45, 'upper', 'Arms relaxed. Draw your shoulder blades together, hold 2 seconds, release.'),
    S('Wall push-ups', 45, 'upper', 'Hands on a wall at chest height. Bend your elbows to bring your chest in, then push away.', ['shoulder', 'wrist']),
    S('Hip circles', 45, 'lower', 'Hands on hips, feet apart. Circle your hips slowly each way.', ['hip']),
    S('Bodyweight good mornings', 45, 'lower', 'Soft knees. Push your hips back with a flat back, then stand.', ['lower_back']),
    S('Shallow squats', 60, 'lower', 'Sit back a short way, heels down, then stand.', ['knee', 'hip', 'ankle'])],
  Mobility: [
    S('Neck turns, slow and small', 40, 'upper', 'Look a little left, return, then right.', ['neck']),
    S('Doorway chest stretch', 60, 'upper', 'Forearm on a door frame. Step through gently until your chest stretches.', ['shoulder']),
    S('Cat and cow on hands and knees', 60, 'all', 'Round your back up as you breathe out, let it dip as you breathe in.', ['wrist', 'knee']),
    S('Kneeling hip flexor stretch, switch halfway', 80, 'lower', 'One knee down. Tuck your hips under and shift forward.', ['knee', 'hip']),
    S('Seated hamstring stretch, switch halfway', 80, 'lower', 'Sit on a chair edge, one heel out. Lean forward from the hips.', ['lower_back']),
    S('Calf stretch at a wall, switch halfway', 60, 'lower', 'Hands on a wall, back heel down. Bend the front knee.', ['ankle']),
    S('Slow breathing', 60, 'all', 'In through your nose for 4, out for 6.')],
  Cardio: [
    S('Easy walk or bike', 180, 'all', 'Start gently.'),
    S('Steady pace', 600, 'all', 'You can still talk in short sentences.'),
    S('Easy cool-down', 180, 'all', 'Slow right down until your breathing settles.')]
};
export const stepsFor = (name, issues = []) => name === 'Cardio' && issues.includes('cardio') ? [] : SESSIONS[name].filter(s => !s.avoid.some(a => issues.includes(a)));

// Steps matched to a training day: its body areas, your injury filter and your goal.
export function prepFor(day, profile) {
  const text = (day.exercises || []).map(e => `${e.muscle} ${e.focus}`).join(' ').toLowerCase();
  const lower = /quad|ham|glute|calf|calves|leg|lower/.test(text), upper = /chest|back|shoulder|delt|bicep|tricep|push|pull|upper/.test(text);
  const fits = s => s.area === 'all' || (s.area === 'upper' && upper) || (s.area === 'lower' && lower);
  const issues = profile.issues || [];
  let warm = stepsFor('Warm-up', issues).filter(fits);
  if (warm.some(s => s.name === 'March in place')) warm = warm.filter(s => s.name !== 'Seated marching');
  const first = day.exercises?.[0]?.name;
  if (first) warm.push(S(`Practice sets: ${first}`, profile.goal === 'strength' ? 240 : 120, 'all', profile.goal === 'strength' ? 'Three light sets, adding weight each time. Stop well short of effort.' : 'One or two light, easy sets.'));
  const cool = stepsFor('Mobility', issues).filter(fits);
  if (profile.goal === 'fatloss') cool.push(...stepsFor('Cardio', issues));
  return { warm, cool };
}

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function runSession(name, steps, onSave, closeLabel = 'Close') {
  const dialog = document.body.appendChild(document.createElement('dialog'));
  dialog.className = 'guide-dialog';
  let index = 0, end = 0, left = steps[0].seconds, timer = 0;
  dialog.innerHTML = `<form method="dialog"><h2>${name}</h2><button class="button button-secondary">${closeLabel}</button></form><p class="muted" data-count></p><p class="guide-cue" data-step aria-live="polite"></p><p data-how></p><p class="beyond-time" data-time></p><div class="beyond-list"><button type="button" class="button button-primary" data-go></button><button type="button" class="button button-secondary" data-next></button></div>`;
  const q = s => dialog.querySelector(s);
  const show = () => {
    q('[data-count]').textContent = `Step ${index + 1} of ${steps.length}`;
    q('[data-step]').textContent = steps[index].name;
    q('[data-how]').textContent = steps[index].how;
    q('[data-time]').textContent = clock(left);
    q('[data-go]').textContent = timer ? 'Pause' : 'Start';
    q('[data-next]').textContent = index === steps.length - 1 ? 'Done' : 'Next step';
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
    dialog.close(); onSave();
  };
  dialog.addEventListener('close', () => { stop(); dialog.remove(); });
  show(); dialog.showModal();
}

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
    runSession(name, steps, () => {
      state().settings.beyondLog = [...(state().settings.beyondLog || []), { name, date: new Date().toISOString() }].slice(-200);
      save(); render(); toast(`${name} saved.`);
    });
  });
  render();
}
