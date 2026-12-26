// Corrections to logged sets, for active and finished workouts.
export function upcomingKind(ex, offset) {
  const done = kind => ex.logs.filter(log => (log.kind || 'working') === kind).length;
  const warm = Math.max(0, Math.min(4, Number(ex.warmupSets) || 0) - done('warmup'));
  const work = Math.max(0, ex.sets - done('working'));
  return offset < warm ? 'warmup' : offset < warm + work ? 'working' : 'drop';
}

export const clampRest = value => Math.max(15, Math.min(600, Math.round(Number(value)) || 90));

export function deleteSet(session, exercise, set) {
  session.exercises[exercise]?.logs.splice(set, 1);
  return session.exercises.some(ex => ex.logs.length);
}

export function editSetDialog(log, unit, shownWeight, save) {
  const dialog = document.createElement('dialog');
  dialog.className = 'panel edit-dialog';
  const option = (value, label, on) => `<option value="${value}"${on ? ' selected' : ''}>${label}</option>`;
  dialog.innerHTML = `<form method="dialog" class="tool-form"><h2>Edit set</h2>
    <label class="field"><span>Weight (${unit})</span><input name="weight" type="number" min="0" step="any" required></label>
    <label class="field"><span>Reps</span><input name="reps" type="number" min="1" max="1000" step="1" required></label>
    <label class="field"><span>RPE</span><select name="rpe">${[5,6,7,8,9,10].map(n => option(n, n, n === Number(log.rpe))).join('')}</select></label>
    <label class="field"><span>Pain?</span><select name="pain">${option('no', 'No', !log.pain)}${option('yes', 'Yes', log.pain)}</select></label>
    <button class="button button-primary" value="save">Save set</button><button class="button button-quiet" value="cancel" formnovalidate>Cancel</button></form>`;
  const form = dialog.querySelector('form');
  form.elements.weight.value = shownWeight;
  form.elements.reps.value = log.reps;
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'save') save({ weight: Number(form.elements.weight.value), reps: Number(form.elements.reps.value), rpe: Number(form.elements.rpe.value), pain: form.elements.pain.value === 'yes' });
    dialog.remove();
  });
  document.body.append(dialog);
  dialog.showModal();
}
