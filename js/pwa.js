function bar(text, action, run) {
  document.querySelector('.pwa-bar')?.remove();
  const el = document.createElement('div');
  el.className = 'pwa-bar panel';
  el.setAttribute('role', 'status');
  const label = document.createElement('span');
  label.textContent = text;
  el.append(label);
  const button = (name, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'button button-secondary'; b.textContent = name;
    b.onclick = () => { el.remove(); fn?.(); };
    el.append(b);
  };
  if (action) button(action, run);
  button('Dismiss');
  document.body.append(el);
}

// Header button that stays until the update is applied, even if the banner is dismissed.
const chip = document.createElement('button');
chip.type = 'button'; chip.className = 'button button-primary update-chip'; chip.hidden = true;
chip.setAttribute('aria-live', 'polite');
document.querySelector('.topbar-actions')?.prepend(chip);
function mark(text, run) { chip.textContent = text; chip.disabled = !run; chip.onclick = run || null; chip.hidden = !text; }

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  // An update matters more than installing, so never cover its banner.
  if (chip.hidden) bar('Install Unbenched on this device?', 'Install', () => event.prompt());
});
window.addEventListener('offline', () => bar('You are offline. Your data still saves on this device.'));

if ('serviceWorker' in navigator) {
  let updating = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  navigator.serviceWorker.register('./sw.js').then(reg => {
    const apply = () => { updating = true; reg.waiting?.postMessage('skip'); };
    const offer = () => {
      if (!navigator.serviceWorker.controller) return;
      if (reg.waiting) {
        mark('Update', apply);
        document.querySelector('.pwa-bar')?.remove(); // an install banner would cover the button
      } else mark(reg.installing ? 'Getting update…' : '');
    };
    const watch = () => { reg.installing?.addEventListener('statechange', offer); offer(); };
    watch();
    reg.addEventListener('updatefound', watch);
    // Look for a new version without a manual refresh.
    const check = () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); };
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
    setInterval(check, 15 * 60 * 1000);
  }).catch(() => {});
}
