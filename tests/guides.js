// Opens every exercise guide against a stand-in DOM.
import { getExerciseLibrary } from '../js/engine.js';
export async function checkGuides() {
  let click;
  const node = () => ({ setAttribute() {}, addEventListener() {}, querySelector: node, showModal() {}, setPointerCapture() {} });
  globalThis.document = { addEventListener: (type, fn) => { click = fn; }, createElement: node, body: { appendChild: el => el }, querySelector: node };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.requestAnimationFrame = () => 0;
  globalThis.cancelAnimationFrame = () => {};
  await import('../js/guides.js?check');
  const all = getExerciseLibrary({ equipmentInventory: ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'] });
  const broken = [];
  for (const ex of all) {
    try { await click({ target: { closest: s => s === '[data-guide]' ? { dataset: { guide: ex.id } } : null } }); }
    catch (error) { broken.push(`${ex.id}: ${error.message}`); }
  }
  delete globalThis.document;
  return broken;
}
