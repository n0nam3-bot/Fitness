// Exercise directory: every exercise, filtered and checked against the saved profile.
import { getExerciseLibrary, getExerciseSubstitutions } from './engine.js';
import { loadState } from './storage.js';
import { EQUIPMENT_PRESETS, ISSUE_LABELS } from './constants.js';
const GEAR = ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'];
const LEVELS = ['beginner', 'intermediate', 'advanced'];
// Editorial rating by skill needed. Anything not listed is beginner.
const HARDER = { bench: 1, squat: 1, rdl: 1, ohp: 1, 'db-row': 1, 'db-rdl': 1, 'split-squat': 1, 'incline-db': 1, 'close-grip-bench': 1, 'incline-bb': 1, 'front-squat': 2, deadlift: 1, 'good-morning': 2, 'db-ohp': 1, 'arnold-press': 1, 'db-lunge': 1, 'single-leg-press': 1, 'pull-up': 2, 'bb-row': 1, 'hip-thrust': 1 };
const cap = s => s[0].toUpperCase() + s.slice(1);
export function exerciseStatus(ex, profile) {
  const owned = profile.equipmentInventory || EQUIPMENT_PRESETS[profile.equipment] || GEAR;
  const reasons = [];
  const missing = ex.gear.filter(g => !owned.includes(g));
  if (missing.length) reasons.push(`Needs ${missing.join(' and ')}`);
  const flags = ex.avoid.filter(a => (profile.issues || []).includes(a));
  if (flags.length) reasons.push(`Screened out for: ${flags.map(f => ISSUE_LABELS[f] || f).join(', ')}`);
  const level = LEVELS[HARDER[ex.id] ?? HARDER[ex.look] ?? 0];
  if (LEVELS.indexOf(level) > Math.max(0, LEVELS.indexOf(profile.experience))) reasons.push('Above your experience level');
  return { level, reasons };
}
if (typeof document !== 'undefined') document.addEventListener('click', event => {
  if (!event.target.closest('[data-directory]')) return;
  const profile = loadState().profile || {};
  let all = getExerciseLibrary({ equipmentInventory: GEAR, issues: [] });
  const select = (name, label, values) => `<label>${label}<select name="${name}"><option value="">All</option>${values.map(v => `<option value="${v}">${cap(v)}</option>`).join('')}</select></label>`;
  const dialog = document.body.appendChild(document.createElement('dialog'));
  dialog.className = 'guide-dialog';
  dialog.setAttribute('aria-label', 'Exercise directory');
  dialog.innerHTML = `<form method="dialog"><h2>Exercises</h2><button class="button button-secondary">Close</button></form>
    <div class="directory-filters"><label>Search<input name="q" type="search"></label>${select('muscle', 'Body part', [...new Set(all.map(e => e.muscle))])}${select('level', 'Difficulty', LEVELS)}${select('gear', 'Equipment used', GEAR)}<label class="directory-check"><input name="ready" type="checkbox"> Only what I can do</label><label class="directory-check"><input name="fav" type="checkbox"> Favorites only</label></div>
    <details><summary>Add your own exercise</summary><div class="directory-filters"><label>Name<input name="own-name" maxlength="60"></label><label>Body part<select name="own-muscle">${[...new Set(all.filter(e => !e.extra).map(e => e.muscle))].map(m => `<option>${m}</option>`).join('')}</select></label><label>Equipment<select name="own-gear">${GEAR.map(g => `<option value="${g}">${cap(g)}</option>`).join('')}</select></label><label>Your rating<select name="own-rating">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></label></div><button type="button" class="button button-primary" data-add>Add exercise</button></details>
    <p class="muted">Stars are this app’s opinion of value for strength and muscle: muscle worked, room to add load and stability. Highest first.</p><p class="muted" role="status"></p><ul class="directory-list"></ul>`;
  const value = name => dialog.querySelector(`[name="${name}"]`).value;
  const render = () => {
    const ready = dialog.querySelector('[name="ready"]').checked, onlyFav = dialog.querySelector('[name="fav"]').checked;
    const favorites = loadState().settings.favorites || [], liked = e => favorites.includes(e.id);
    all = getExerciseLibrary({ equipmentInventory: GEAR, issues: [] });
    const rows = all.map(ex => ({ ex, ...exerciseStatus(ex, profile) })).filter(({ ex, level, reasons }) =>
      ex.name.toLowerCase().includes(value('q').trim().toLowerCase()) && (!value('muscle') || ex.muscle === value('muscle'))
      && (!value('level') || level === value('level')) && (!value('gear') || ex.gear.includes(value('gear'))) && (!ready || !reasons.length) && (!onlyFav || liked(ex))).sort((a, b) => Number(liked(b.ex)) - Number(liked(a.ex)) || b.ex.rating - a.ex.rating || a.ex.name.localeCompare(b.ex.name));
    dialog.querySelector('[role="status"]').textContent = rows.length ? `${rows.length} of ${all.length} exercises` : 'No matches. Clear a filter to see more.';
    dialog.querySelector('ul').innerHTML = rows.map(({ ex, level, reasons }) => {
      const swap = reasons.length && getExerciseSubstitutions(ex.id, profile).find(s => !exerciseStatus(s, profile).reasons.length);
      return `<li><strong>${ex.name}</strong><span role="img" aria-label="${ex.rating} out of 5 stars">${'★'.repeat(ex.rating)}${'☆'.repeat(5 - ex.rating)}</span><span class="muted">${ex.muscle} · ${cap(level)} · ${ex.gear.join(' + ')}</span><span>${reasons.length ? reasons.join('. ') : '✓ You can do this'}</span>${swap ? `<span>Try instead: ${swap.name}</span>` : ''}<button type="button" class="button button-secondary" data-guide="${ex.id}">How to do it</button><button type="button" class="button button-secondary" data-fav="${ex.id}" aria-pressed="${liked(ex)}">${liked(ex) ? '♥ Favorite' : '♡ Add to favorites'}</button>${ex.custom ? `<button type="button" class="button button-quiet" data-remove="${ex.id}">Delete my exercise</button>` : ''}</li>`;
    }).join('');
  };
  dialog.addEventListener('input', render);
  const send = (type, detail) => { document.dispatchEvent(new CustomEvent(type, { detail })); render(); };
  dialog.addEventListener('click', e => {
    const fav = e.target.closest('[data-fav]'), remove = e.target.closest('[data-remove]');
    if (fav) send('exercise-favorite', fav.dataset.fav);
    if (remove && confirm('Delete this exercise? Past workouts keep it.')) send('exercise-custom', { remove: remove.dataset.remove });
    const name = dialog.querySelector('[name="own-name"]');
    if (e.target.closest('[data-add]') && name.value.trim()) {
      send('exercise-custom', { id: `custom-${Date.now().toString(36)}`, name: name.value, muscle: value('own-muscle'), gear: value('own-gear'), rating: Number(value('own-rating')) });
      name.value = '';
      render();
    }
  });
  dialog.addEventListener('close', () => dialog.remove());
  render();
  dialog.showModal();
});
