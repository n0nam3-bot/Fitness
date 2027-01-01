// Ready-made programs, adapted to the saved equipment and issue filters.
import { getExerciseLibrary, getExerciseSubstitutions } from './engine.js';
import { loadState } from './storage.js';
import { recommendProgram } from './coach.js';
// Each exercise is "id sets reps".
export const PROGRAMS = [
  ['start', 'Beginner full body', 5, 'beginner', 'The first program to run: every main movement, three times a week.', {
    A: 'goblet 3 8-12,machine-press 3 8-12,lat-pulldown 3 8-12,db-rdl 2 8-12,deadbug 2 8-12',
    B: 'leg-press 3 10-12,db-ohp 3 8-12,cable-row 3 8-12,glute-bridge 2 10-15,pallof 2 10-12',
    C: 'goblet 3 8-12,db-bench 3 8-12,db-row 3 8-12,leg-curl 2 10-15,calf 2 12-20' }],
  ['gentle', 'Gentle start', 4, 'beginner', 'For a first month or a return after a long break. Easy movements, short days.', {
    A: 'sit-stand 2 8-12,incline-pushup 2 6-12,chest-db-row 2 10-12,glute-bridge 2 10-15,bird-dog 2 6-10',
    B: 'leg-press 2 10-15,machine-press 2 10-12,neutral-pulldown 2 10-12,farmer-carry 2 20-40,deadbug 2 6-10' }],
  ['split', 'Bodybuilding split', 5, 'advanced', 'Five days, one or two muscle groups each. For experienced lifters who recover well.', {
    Chest: 'bench 4 6-10,incline-db 4 8-12,pec-deck 3 12-15,cable-crossover 3 12-15,dip 3 8-12',
    Back: 'chin-up 4 6-10,t-bar-row 4 8-12,neutral-cable-row 3 10-12,straight-arm-pulldown 3 12-15,reverse-pec-deck 3 15-20',
    Legs: 'squat 4 6-10,rdl 4 8-10,leg-press 3 10-15,lying-leg-curl 3 10-15,leg-extension 3 12-15,seated-calf 4 12-20',
    Shoulders: 'ohp 4 6-10,cable-lateral 4 12-20,rear-delt-fly 3 12-20,db-shrug 3 10-15,hanging-leg-raise 3 8-15',
    Arms: 'ez-curl 4 8-12,skull-crusher 4 8-12,incline-curl 3 10-12,rope-pressdown 3 10-15,machine-preacher 2 12-15,cable-crunch 3 12-15' }],
  ['ppl6', 'Push, pull, legs, six days', 4, 'advanced', 'Each muscle twice a week with high volume. Needs good sleep and food.', {
    'Push A': 'bench 4 5-8,db-ohp 3 8-12,incline-fly 3 10-15,cable-lateral 4 12-20,skull-crusher 3 8-12',
    'Pull A': 'deadlift 3 4-6,chin-up 3 6-10,chest-db-row 3 8-12,face-pull 3 15-20,ez-curl 3 8-12',
    'Legs A': 'squat 4 5-8,rdl 3 8-10,leg-extension 3 12-15,lying-leg-curl 3 10-15,machine-calf 4 8-12',
    'Push B': 'incline-db 4 8-12,machine-ohp 3 10-12,pec-deck 3 12-15,machine-lateral 4 12-20,rope-pressdown 3 12-15',
    'Pull B': 'lat-pulldown 4 10-12,seal-row 3 8-12,straight-arm-pulldown 3 12-15,reverse-pec-deck 3 15-20,incline-curl 3 10-12',
    'Legs B': 'pendulum-squat 3 8-12,bulgarian-split 3 8-12,leg-curl 3 12-15,hip-abduction 3 15-20,seated-calf 4 15-20' }],
  ['power', 'Powerbuilding', 4, 'advanced', 'Heavy main lift first, then muscle-building work. Keep a rep or two in reserve.', {
    Squat: 'squat 5 3-5,leg-press 3 10-12,leg-curl 3 10-12,cable-crunch 3 10-15',
    Bench: 'bench 5 3-5,pin-press 3 4-6,incline-db 3 8-12,rope-pressdown 3 10-15',
    Deadlift: 'deadlift 4 2-4,deficit-deadlift 2 5-6,t-bar-row 4 8-10,lat-pulldown 3 10-12',
    Press: 'ohp 5 4-6,chin-up 4 6-10,cable-lateral 3 12-20,ez-curl 3 8-12' }],
  ['ppl', 'Push, pull, legs', 5, 'intermediate', 'Three days. Run it twice a week if you recover well.', {
    Push: 'bench 4 6-10,db-ohp 3 8-12,incline-db 3 8-12,cable-lateral 3 12-15,rope-pressdown 3 10-15,pallof 2 10-12',
    Pull: 'lat-pulldown 4 8-12,cable-row 3 8-12,face-pull 3 12-15,bb-curl 3 8-12,hammer-curl 2 10-12',
    Legs: 'squat 4 6-10,rdl 3 8-10,leg-press 3 10-12,leg-curl 3 10-15,machine-calf 4 10-15,cable-crunch 3 10-15' }],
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
    B: 'hip-abduction 2 12-20,smith-squat 3 8-12,machine-ohp 3 8-12,lat-pulldown 3 8-12,leg-curl 3 10-15,rope-pressdown 2 10-15',
    C: 'pec-deck 2 12-15,leg-press 3 12-15,incline-machine 3 8-12,cable-row 3 10-12,machine-lateral 3 12-20,cable-curl 2 10-15' }],
  ['express', 'Short sessions', 4, 'beginner', 'Four moves a day for busy weeks.', {
    A: 'goblet 3 8-12,pushup 3 8-20,db-row 3 8-12,deadbug 2 8-12',
    B: 'db-rdl 3 8-12,db-ohp 3 8-12,lat-pulldown 3 8-12,plank 2 1-1' }],
  ['arms', 'Arms and shoulders', 4, 'intermediate', 'An extra day to add to another program.', {
    A: 'db-ohp 3 8-12,cable-lateral 3 12-20,ez-curl 3 8-12,rope-pressdown 3 10-15,reverse-pec-deck 3 15-20',
    B: 'machine-ohp 3 8-12,db-front-raise 2 12-15,hammer-curl 3 10-12,cable-extension 3 10-15,face-pull 3 12-15' }],
  ['glutes', 'Glutes and legs', 4, 'intermediate', 'Two lower-body days. Pair with an upper-body program.', {
    A: 'squat 4 6-10,rdl 4 8-10,split-squat 3 8-12,glute-bridge 3 12-15,hip-abduction 3 15-20',
    B: 'deadlift 3 5-6,leg-press 3 10-15,reverse-lunge 3 10-12,pull-through 3 12-15,leg-curl 3 10-15' }]
];
export function build([key, name, , level, , days], profile) {
  const library = getExerciseLibrary(profile), swaps = new Set();
  let skipped = 0;
  const built = Object.entries(days).map(([day, list]) => {
    const exercises = [];
    for (const row of list.split(',')) {
      const [id, sets, range] = row.split(' '), [repsMin, repsMax] = range.split('-').map(Number);
      const free = e => !exercises.some(x => x.id === e.id) && (level === 'advanced' || e.difficulty !== 2);
      let ex = library.find(e => e.id === id && free(e));
      if (!ex) {
        ex = getExerciseSubstitutions(id, profile).find(free);
        // Nothing close fits: keep the day full with another safe movement of the same kind.
        const wanted = getExerciseLibrary({ ...profile, equipment: 'gym', equipmentInventory: ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'], issues: [] }).find(e => e.id === id);
        const lower = wanted?.focus === 'legs' || /Quad|Ham|Glute|Calv|Lower/.test(wanted?.muscle);
        ex ||= library.find(e => free(e) && (e.focus === wanted?.focus || (lower && /Glutes|Hamstrings/.test(e.muscle))))
          || library.find(e => free(e) && e.focus === 'core');
        if (!ex) { skipped++; continue; }
        swaps.add(ex.name);
      }
      exercises.push({ ...ex, sets: Number(sets), repsMin, repsMax, restSec: ['press', 'squat', 'hinge', 'pull'].includes(ex.pattern) ? 120 : 75, warmupSets: 0, supersetGroup: '', targetWeightKg: 0, progressionNote: /plank/.test(ex.id) ? 'One hold of 20 to 60 seconds per set. Log it as 1 rep.' : 'Add reps first. When every set reaches the top number, add a little weight.' });
    }
    const legs = exercises.filter(e => /Quad|Ham|Glute|Calv|Lower/.test(e.muscle)).length;
    return { name: day, focus: !legs ? 'Upper body' : legs >= exercises.length - 1 ? 'Lower body' : 'Full body', exercises };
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
