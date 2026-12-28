// Quick first-time setup and the phone "More" menu. Both reuse the existing profile form and pages.
function sheet(label, html) {
  const dialog = document.body.appendChild(document.createElement('dialog'));
  dialog.className = 'guide-dialog';
  dialog.setAttribute('aria-label', label);
  dialog.innerHTML = `<form method="dialog"><h2>${label}</h2><button class="button button-secondary">Close</button></form>${html}`;
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  return dialog;
}
export function openSetup() {
  const form = document.querySelector('#profileForm');
  const questions = [['goal', 'What is your goal?'], ['days', 'How many days a week?'], ['equipment', 'What can you train with?'], ['unitSystem', 'Weights in']];
  const dialog = sheet('Set up your plan', `<div class="setup">${questions.map(([name, text]) => `<label>${text}<select data-q="${name}">${form.elements[name].innerHTML}</select></label>`).join('')}
    <fieldset class="setup-issues"><legend>Anything injured or limited?</legend>${[...form.querySelectorAll('input[name="issues"]')].map(box => `<label><input type="checkbox" data-issue="${box.value}" ${box.checked ? 'checked' : ''}> ${box.parentElement.querySelector('b').textContent}</label>`).join('')}</fieldset>
    <p class="muted">This app is not medical advice and cannot promise an exercise is safe for you. Get an injury assessed, and stop if something hurts.</p>
    <button type="button" class="button button-primary" data-build>Build my plan</button></div>`);
  for (const select of dialog.querySelectorAll('[data-q]')) select.value = form.elements[select.dataset.q].value;
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-view]')) return dialog.close();
    if (!event.target.closest('[data-build]')) return;
    // Units go first so the other fields are read in the chosen unit.
    for (const name of ['unitSystem', 'goal', 'days', 'equipment']) {
      const value = dialog.querySelector(`[data-q="${name}"]`).value, field = form.elements[name];
      if (field.value === value) continue;
      field.value = value;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
    for (const box of dialog.querySelectorAll('[data-issue]')) {
      const field = form.querySelector(`input[name="issues"][value="${box.dataset.issue}"]`);
      if (field.checked === box.checked) continue;
      field.checked = box.checked;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
    dialog.close();
    document.querySelector('#generateRoutineBtn').click();
  });
}
if (typeof document !== 'undefined') document.addEventListener('click', event => {
  if (!event.target.closest('[data-more]')) return;
  const pages = [['profile', 'Profile'], ['nutrition', 'Food'], ['tools', 'Tools'], ['backup', 'Settings and backup']];
  const dialog = sheet('More', `<div class="setup">${pages.map(([view, text]) => `<button type="button" class="button button-secondary" data-view="${view}">${text}</button>`).join('')}
    <button type="button" class="button button-secondary" data-directory>Browse all exercises</button>
    <button type="button" class="button button-secondary" data-programs>Ready-made programs</button></div>`);
  dialog.addEventListener('click', e => { if (e.target.closest('.setup button')) dialog.close(); });
});
