// Turns two user colors (background, accent) into the CSS tokens.
export const DEFAULT_COLORS = { bg: '#111214', accent: '#b5102c' };
const HEX = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i;
export function cleanHex(value) {
  const m = HEX.exec(String(value || '').trim());
  if (!m) return null;
  return '#' + (m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]).toLowerCase();
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const lum = h => rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
export const contrast = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
const readable = (color, on, toward) => { let c = color; for (let t = 0; contrast(c, on) < 4.6 && t <= 1; t += .05) c = mix(color, toward, t); return c; };
export function palette(colors = {}) {
  let bg = cleanHex(colors.bg) || DEFAULT_COLORS.bg;
  const fill = cleanHex(colors.accent) || DEFAULT_COLORS.accent;
  const dark = contrast(bg, '#ffffff') > contrast(bg, '#000000');
  const far = dark ? '#000000' : '#ffffff', text = dark ? '#f3f4f5' : '#111214';
  for (let i = 0; i < 20 && contrast(bg, text) < 11; i++) bg = mix(bg, far, .12); // keep text readable
  const panel2 = mix(bg, text, .075);
  return { dark, tokens: {
    '--bg': bg, '--panel': mix(bg, text, .035), '--panel-2': panel2, '--line': mix(bg, text, .16),
    '--text': text, '--muted': readable(mix(text, bg, .3), mix(bg, text, .16), text),
    '--crimson': fill, '--on-accent': contrast(fill, '#ffffff') >= contrast(fill, '#000000') ? '#ffffff' : '#000000',
    '--accent': readable(fill, panel2, text), '--green': readable(fill, panel2, text), '--red': dark ? '#e5837c' : '#9c1f18'
  } };
}
export function applyTheme(colors) {
  const { dark, tokens } = palette(colors), root = document.documentElement;
  Object.entries(tokens).forEach(([k, v]) => root.style.setProperty(k, v));
  root.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens['--bg']);
  for (const key of ['bg', 'accent']) {
    const value = cleanHex(colors?.[key]) || DEFAULT_COLORS[key];
    document.querySelectorAll(`[data-color="${key}"]`).forEach(el => { if (el !== document.activeElement) el.value = value; });
    document.querySelectorAll(`[data-${key}]`).forEach(el => el.setAttribute('aria-pressed', String(el.dataset[key] === value)));
  }
}
export function bindThemeControls(change) {
  const panel = document.querySelector('#appearancePanel');
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'resetColors') change({ ...DEFAULT_COLORS });
    else change(b.dataset.bg ? { bg: b.dataset.bg } : { accent: b.dataset.accent });
  });
  const pick = e => {
    const key = e.target.dataset.color, value = cleanHex(e.target.value);
    if (!key) return;
    if (value) change({ [key]: value });
    if (e.type === 'change') panel.querySelector('#colorNote').textContent = value ? 'Saved. Very mid-tone backgrounds are adjusted so text stays readable.' : 'Enter a hex code like #1f6b45.';
  };
  panel.addEventListener('input', pick); panel.addEventListener('change', pick);
}
