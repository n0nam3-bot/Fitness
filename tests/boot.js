// Starts the real app against a stand-in DOM with saved data, so a render crash fails the audit.
import { generateRoutine, makeActiveWorkout } from '../js/engine.js';
import { STORAGE_KEYS, DEFAULT_STATE } from '../js/constants.js';

function fake() {
  const own = {};
  return new Proxy(function () {}, {
    get(_, key) {
      if (key in own) return own[key];
      if (key === 'then') return undefined;
      if (key === Symbol.toPrimitive) return () => '';
      if (key === Symbol.iterator) return function* () {};
      if (key === 'length') return 0;
      if (['value', 'innerHTML', 'textContent'].includes(key)) return '';
      if (['forEach', 'querySelectorAll'].includes(key)) return () => [];
      return (own[key] = fake());
    },
    set(_, key, value) { own[key] = value; return true; },
    apply: () => fake(),
    construct: () => fake()
  });
}

export async function checkBoot() {
  const names = ['document', 'window', 'navigator', 'localStorage', 'matchMedia', 'requestAnimationFrame', 'setTimeout', 'setInterval', 'FormData', 'getComputedStyle'];
  const before = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  const plan = generateRoutine(DEFAULT_STATE.profile, DEFAULT_STATE.sessions, DEFAULT_STATE.settings);
  const finished = { ...makeActiveWorkout(plan.sessions[0]), finishedAt: new Date().toISOString() };
  finished.exercises[0].logs = [{ kind: 'working', weight: 20, reps: 8, loggedAt: finished.finishedAt }];
  const scenarios = {
    'new user': {},
    'saved plan': { routines: plan, sessions: { active: null, history: [finished] } },
    'workout in progress': { routines: plan, sessions: { active: makeActiveWorkout(plan.sessions[0]), history: [finished] } }
  };
  const failures = [];
  let run = 0;
  for (const [label, saved] of Object.entries(scenarios)) {
    const store = new Map(Object.entries(saved).map(([key, value]) => [STORAGE_KEYS[key], JSON.stringify(value)]));
    const page = fake();
    set('document', page);
    set('window', fake());
    set('navigator', {});
    set('localStorage', { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) });
    set('matchMedia', () => fake());
    set('requestAnimationFrame', () => 0);
    set('setTimeout', () => 0);
    set('setInterval', () => 0);
    set('FormData', fake());
    set('getComputedStyle', () => fake());
    try { await import(`../js/app.js?boot=${++run}`); }
    catch (error) { failures.push(`${label}: ${error.message}`); }
  }
  for (const [name, descriptor] of before) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete globalThis[name];
  }
  return failures;
}
