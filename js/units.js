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
