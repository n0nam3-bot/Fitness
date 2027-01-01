export const BACKUP_SCHEMA = 2;

async function digest(state, photos) {
  const bytes = new TextEncoder().encode(JSON.stringify({ state, photos }));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function sealBackup(backup) {
  return { ...backup, schemaVersion: BACKUP_SCHEMA, checksum: await digest(backup.state, backup.photos) };
}

// Validates everything before the caller replaces any local data.
export async function openBackup(data) {
  if (data?.app !== 'Fitness' || !data.state?.profile || !data.state?.sessions) throw new Error('This file is not a valid Unbenched backup.');
  const schema = data.schemaVersion ?? 1;
  if (schema > BACKUP_SCHEMA) throw new Error('This backup is from a newer version. Update the app, then import it.');
  if (schema >= 2 && data.checksum !== await digest(data.state, data.photos)) throw new Error('Backup integrity check failed. The file was changed or damaged.');
  const photos = data.photos ?? [];
  if (!Array.isArray(photos) || photos.some(p => p.dataUrl && !/^data:image\/[\w.+-]+;base64,[A-Za-z0-9+/]*={0,2}$/.test(p.dataUrl))) throw new Error('Backup contains a damaged photo.');
  return { ...data, photos, schemaVersion: BACKUP_SCHEMA };
}

function csv(rows) {
  const cell = value => {
    let text = String(value ?? '');
    if (typeof value === 'string' && /^[=+\-@]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return rows.map(row => row.map(cell).join(',')).join('\r\n');
}

export function workoutCsv(state) {
  const rows = [['logged_at', 'routine', 'exercise', 'muscle', 'set_type', 'weight_kg', 'reps', 'rpe', 'pain', 'pain_before', 'pain_after', 'pain_area']];
  for (const s of state.sessions.history) for (const x of s.exercises || []) for (const l of x.logs?.length ? x.logs : x.stopped ? [{ kind: 'stopped', pain: true }] : []) rows.push([l.loggedAt || s.finishedAt, s.routineName, x.name, x.muscle, l.kind || 'working', l.weight, l.reps, l.rpe, l.pain, s.painBefore, s.painAfter, x.painArea]);
  return csv(rows);
}

export function measurementCsv(state) {
  const byDate = new Map();
  for (const row of [...state.progress.weightLogs, ...state.progress.measurements]) byDate.set(row.date, { ...byDate.get(row.date), ...row });
  const rows = [...byDate.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return csv([['date', 'weight_kg', 'waist_cm', 'chest_cm', 'arm_cm'], ...rows.map(r => [r.date, r.weight, r.waist, r.chest, r.arm])]);
}
