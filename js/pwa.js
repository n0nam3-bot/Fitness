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

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  bar('Install Unbenched on this device?', 'Install', () => event.prompt());
});
window.addEventListener('offline', () => bar('You are offline. Your data still saves on this device.'));

if ('serviceWorker' in navigator) {
  let updating = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  navigator.serviceWorker.register('./sw.js').then(reg => {
    const offer = () => {
      if (reg.waiting && navigator.serviceWorker.controller) bar('A new version is ready.', 'Update', () => { updating = true; reg.waiting?.postMessage('skip'); });
    };
    offer();
    reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', offer));
  }).catch(() => {});
}
