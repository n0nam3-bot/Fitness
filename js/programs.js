// Ready-made programs, adapted to the saved equipment and issue filters.
import { getExerciseLibrary, getExerciseSubstitutions } from './engine.js';
import { loadState } from './storage.js';
import { recommendProgram } from './coach.js';
// Each exercise is "id sets reps".
const PROGRAMS = [
  ['start', 'Beginner full body', 5, 'beginner', 'The first program to run: every main movement, three times a week.', {
    A: 'goblet 3 8-12,machine-press 3 8-12,lat-pulldown 3 8-12,db-rdl 2 8-12,deadbug 2 8-12',
    B: 'leg-press 3 10-12,db-ohp 3 8-12,cable-row 3 8-12,glute-bridge 2 10-15,pallof 2 10-12',
    C: 'goblet 3 8-12,db-bench 3 8-12,db-row 3 8-12,leg-curl 2 10-15,calf 2 12-20' }],
  ['ppl', 'Push, pull, legs', 5, 'intermediate', 'Three days. Run it twice a week if you recover well.', {
    Push: 'bench 4 6-10,db-ohp 3 8-12,incline-db 3 8-12,cable-lateral 3 12-15,rope-pressdown 3 10-15',
    Pull: 'lat-pulldown 4 8-12,cable-row 3 8-12,face-pull 3 12-15,bb-curl 3 8-12,hammer-curl 2 10-12',
    Legs: 'squat 4 6-10,rdl 3 8-10,leg-press 3 10-12,leg-curl 3 10-15,machine-calf 4 10-15' }],
  ['ul', 'Upper and lower', 5, 'intermediate', 'Four days, each muscle twice a week.', {
    'Upper heavy': 'bench 4 5-8,cable-row 4 6-10,ohp 3 6-8,lat-pulldown 3 8-10,bb-curl 2 8-12',
    'Lower heavy': 'squat 4 5-8,rdl 3 6-8,leg-curl 3 8-12,machine-calf 3 8-12,plank 3 1-1',
    'Upper volume': 'incline-db 3 10-12,machine-row 3 10-12,cable-lateral 3 12-20,cable-extension 3 10-15,cable-curl 3 10-15',
    'Lower volume': 'front-squat 3 8-10,split-squat 3 8-12,leg-press 3 12-15,pull-through 3 12-15,calf 3 15-20' }],
  ['strength', 'Strength base', 4, 'intermediate', 'Low reps on the big lifts. Keep two reps in reserve.', {
    A: 'squat 5 5-5,bench 5 5-5,cable-row 3 6-8',
    B: 'deadlift 3 5-5,ohp 5 5-5,lat-pulldown 3 6-8',
    C: 'front-squat 4 5-6,close-grip-bench 4 6-8,db-row 3 6-8' }],
  ['dumbbell', 'Dumbbells only', 4, 'beginner', 'Three full-body days at home or in a small gym.', {
    A: 'goblet 3 8-15,db-floor-press 3 8-12,db-row 3 8-12,curl 2 10-15',
    B: 'db-rdl 3 8-12,db-ohp 3 8-12,db-lunge 3 8-12,db-extension 2 10-15',
    C: 'split-squat 3 8-12,pushup 3 8-20,db-row 3 10-12,lateral 3 12-20' }],
  ['none', 'No equipment', 3, 'beginner', 'Legs, pushing and core. It has no pulling moves, so add bands when you can.', {
    A: 'bw-squat 3 12-20,pushup 3 6-20,glute-bridge 3 12-20,deadbug 3 8-12',
    B: 'reverse-lunge 3 8-15,wide-pushup 3 6-20,calf 3 15-25,plank 3 1-1',
    C: 'sit-stand 3 12-20,close-pushup 3 5-15,glute-bridge 3 15-25,deadbug 3 8-12' }],
  ['bands', 'Bands at home', 3, 'beginner', 'Two full-body days with a band and your bodyweight.', {
    A: 'bw-squat 3 12-20,band-row 3 12-20,pushup 3 6-20,band-curl 2 12-20,band-pallof 2 10-15',
    B: 'band-good-morning 3 12-20,band-ohp 3 10-15,band-pulldown 3 12-20,reverse-lunge 3 8-15,band-pressdown 2 12-20' }],
  ['machines', 'Machines only', 4, 'beginner', 'Three gym days with guided movements, easy to learn.', {
    A: 'leg-press 3 10-12,machine-press 3 8-12,machine-row 3 8-12,leg-extension 2 12-15,machine-calf 3 10-15',
    B: 'smith-squat 3 8-12,machine-ohp 3 8-12,lat-pulldown 3 8-12,leg-curl 3 10-15,rope-pressdown 2 10-15',
    C: 'leg-press 3 12-15,incline-machine 3 8-12,cable-row 3 10-12,machine-lateral 3 12-20,cable-curl 2 10-15' }],
  ['express', 'Short sessions', 4, 'beginner', 'Four moves a day for busy weeks.', {
    A: 'goblet 3 8-12,pushup 3 8-20,db-row 3 8-12,deadbug 2 8-12',
    B: 'db-rdl 3 8-12,db-ohp 3 8-12,lat-pulldown 3 8-12,plank 2 1-1' }],
  ['arms', 'Arms and shoulders', 4, 'intermediate', 'An extra day to add to another program.', {
    A: 'db-ohp 3 8-12,cable-lateral 3 12-20,bb-curl 3 8-12,rope-pressdown 3 10-15,db-shrug 2 10-15',
    B: 'machine-ohp 3 8-12,db-front-raise 2 12-15,hammer-curl 3 10-12,cable-extension 3 10-15,face-pull 3 12-15' }],
  ['glutes', 'Glutes and legs', 4, 'intermediate', 'Two lower-body days. Pair with an upper-body program.', {
    A: 'squat 4 6-10,rdl 4 8-10,split-squat 3 8-12,glute-bridge 3 12-15',
    B: 'deadlift 3 5-6,leg-press 3 10-15,reverse-lunge 3 10-12,pull-through 3 12-15,leg-curl 3 10-15' }]
];
function build([key, name, , , , days], profile) {
  const library = getExerciseLibrary(profile), swaps = new Set();
  let skipped = 0;
  const built = Object.entries(days).map(([day, list]) => {
    const exercises = [];
    for (const row of list.split(',')) {
      const [id, sets, range] = row.split(' '), [repsMin, repsMax] = range.split('-').map(Number);
      const free = e => !exercises.some(x => x.id === e.id);
      let ex = library.find(e => e.id === id && free(e));
      if (!ex) {
        ex = getExerciseSubstitutions(id, profile).find(free);
        if (!ex) { skipped++; continue; }
        swaps.add(ex.name);
      }
      exercises.push({ ...ex, sets: Number(sets), repsMin, repsMax, restSec: ['press', 'squat', 'hinge', 'pull'].includes(ex.pattern) ? 120 : 75, warmupSets: 0, supersetGroup: '', targetWeightKg: 0, progressionNote: ex.id === 'plank' ? 'One hold of 20 to 60 seconds per set. Log it as 1 rep.' : 'Add reps first. When every set reaches the top number, add a little weight.' });
    }
    return { name: day, focus: 'Full body', exercises };
  });
  return { template: { id: `program-${key}`, name, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), equipment: profile.equipment, days: built }, swaps: [...swaps], skipped };
}
if (typeof document !== 'undefined') document.addEventListener('click', event => {
  if (!event.target.closest('[data-programs]')) return;
  const profile = loadState().profile || {};
  const dialog = document.body.appendChild(document.createElement('dialog'));
  dialog.className = 'guide-dialog';
  dialog.setAttribute('aria-label', 'Ready-made programs');
  const best = recommendProgram(profile);
  const all = [...PROGRAMS].sort((a, b) => Number(b[0] === best) - Number(a[0] === best)).map(p => ({ p, ...build(p, profile) }));
  dialog.innerHTML = `<form method="dialog"><h2>Programs</h2><button class="button button-secondary">Close</button></form><p class="muted">Stars are this app’s opinion of each program.</p><ul class="directory-list">${all.map(({ p, template, swaps, skipped }, i) => {
    const [, name, stars, level, about] = p, empty = template.days.some(d => !d.exercises.length);
    return `<li>${p[0] === best ? '<span><strong>Recommended for you</strong></span>' : ''}<strong>${name}</strong><span role="img" aria-label="${stars} out of 5 stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span><span class="muted">${template.days.length} days · ${level}</span><span>${about}</span>${swaps.length ? `<span>Swapped in for you: ${swaps.join(', ')}</span>` : ''}${skipped ? `<span>${skipped} exercises left out: nothing suitable with your settings.</span>` : ''}<details><summary>See exercises</summary>${template.days.map(d => `<p><strong>${d.name}:</strong> ${d.exercises.map(e => `${e.name} ${e.sets}×${e.repsMin === e.repsMax ? e.repsMin : `${e.repsMin}–${e.repsMax}`}`).join(', ')}</p>`).join('')}</details><button type="button" class="button button-primary" data-use="${i}" ${empty ? 'disabled' : ''}>Use this program</button></li>`;
  }).join('')}</ul>`;
  dialog.addEventListener('click', e => {
    const use = e.target.closest('[data-use]');
    if (!use) return;
    dialog.close();
    document.dispatchEvent(new CustomEvent('add-program', { detail: all[use.dataset.use].template }));
  });
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
});
