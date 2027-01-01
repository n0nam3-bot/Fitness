// Unit conversions use kg and cm as the canonical internal storage units.
export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;

export function kgToLb(value) {
  return Number(value) / KG_PER_LB;
}

export function lbToKg(value) {
  return Number(value) * KG_PER_LB;
}

export function cmToIn(value) {
  return Number(value) / CM_PER_IN;
}

export function inToCm(value) {
  return Number(value) * CM_PER_IN;
}

export function feetInchesToCm(feet, inches = 0) {
  const totalInches = Number(feet) * 12 + Number(inches);
  return Number.isFinite(totalInches) && totalInches > 0 ? inToCm(totalInches) : NaN;
}

export function cmToFeetInches(value) {
  const totalInches = cmToIn(value);
  if (!Number.isFinite(totalInches) || totalInches <= 0) return { feet: 0, inches: 0 };
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round((totalInches - feet * 12) * 10) / 10;
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

// Turns a suggested load into one you can actually set up. Takes and returns kg.
// Barbells move in pairs of your smallest plate; everything else in 5 lb or 2.5 kg.
export function loadable(kg, lastKg, exercise, settings = {}) {
  if (!(kg > 0)) return 0;
  const lb = settings.unit === 'lb', show = v => (lb ? kgToLb(v) : v), barbell = Boolean(exercise?.gear?.includes('barbell'));
  const plates = String(settings.plates?.[lb ? 'lb' : 'kg'] || '').split(/[,;\n]+/).map(parseFloat).filter(n => n > 0);
  const step = barbell && plates.length ? 2 * Math.min(...plates) : lb ? 5 : 2.5;
  const want = show(kg), last = lastKg > 0 ? show(lastKg) : 0;
  if (last && Math.abs(want - last) < 0.05) return lastKg; // unchanged: keep what you lifted
  let out;
  if (last && want > last) out = Math.max(Math.round(want / step) * step, Math.floor(last / step + 1e-6) * step + step);
  else out = Math.floor(want / step + 1e-6) * step; // lighter or unknown: round down
  const bar = lb ? 45 : 20;
  if (barbell && out < bar && (!last || last >= bar)) out = bar;
  if (!out) return kg;
  return lb ? lbToKg(out) : out;
}
