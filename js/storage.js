import { currentId } from './engine.js';
import { STORAGE_KEYS, DEFAULT_STATE, APP_VERSION, EQUIPMENT_PRESETS, EQUIPMENT_ITEMS } from './constants.js';

// A record that cannot be read is copied aside before anything can save over it.
const locked = new Set();
function keep(key, raw) {
  let copy = `${key}.damaged`;
  const old = localStorage.getItem(copy);
  if (old === raw) return;
  if (old !== null) copy += `.${Date.now()}`;
  try { localStorage.setItem(copy, raw); } catch { locked.add(key); } // no room for a copy: never overwrite the original
}
function read(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return structuredClone(fallback);
  try {
    const value = JSON.parse(raw);
    const lists = ['history', 'weightLogs', 'measurements', 'readinessChecks'];
    if (value && typeof value === 'object' && lists.every(n => value[n] === undefined || Array.isArray(value[n]))) return value;
  } catch { /* kept below */ }
  keep(key, raw);
  return structuredClone(fallback);
}
export const damagedCopies = () => Object.keys(localStorage).filter(k => k.includes('.damaged'));

export function loadState() {
  const profile = read(STORAGE_KEYS.profile, DEFAULT_STATE.profile);
  const routines = read(STORAGE_KEYS.routines, DEFAULT_STATE.routines);
  const sessions = read(STORAGE_KEYS.sessions, DEFAULT_STATE.sessions);
  const progress = read(STORAGE_KEYS.progress, DEFAULT_STATE.progress);
  const settings = read(STORAGE_KEYS.settings, DEFAULT_STATE.settings);
  for (const d of [...(routines?.sessions || []), ...(routines?.customTemplates || []).flatMap(t => t.days || [])]) for (const e of d.exercises || []) e.id = currentId(e.id);
  const mergedSettings = { ...structuredClone(DEFAULT_STATE.settings), ...settings };
  const mergedProfile = { ...structuredClone(DEFAULT_STATE.profile), ...profile, issues: Array.isArray(profile?.issues) ? profile.issues : [] };
  const validGear = new Set(EQUIPMENT_ITEMS.map(item => item.id));
  mergedProfile.equipmentInventory = Array.isArray(profile?.equipmentInventory)
    ? [...new Set(profile.equipmentInventory.filter(item => validGear.has(item)))]
    : [...(EQUIPMENT_PRESETS[mergedProfile.equipment] || EQUIPMENT_PRESETS.gym)];
  mergedSettings.unit = mergedSettings.unit === 'lb' ? 'lb' : 'kg';
  mergedSettings.progressionStyle = ['balanced', 'hypertrophy', 'conservative'].includes(mergedSettings.progressionStyle) ? mergedSettings.progressionStyle : 'balanced';
  mergedSettings.effortCap = Number(mergedSettings.effortCap) === 7 ? 7 : 8;
  mergedSettings.deloadNext = Boolean(mergedSettings.deloadNext);
  return {
    profile: mergedProfile,
    routines,
    sessions: { ...structuredClone(DEFAULT_STATE.sessions), ...sessions, history: Array.isArray(sessions?.history) ? sessions.history : [] },
    progress: { ...structuredClone(DEFAULT_STATE.progress), ...progress, weightLogs: Array.isArray(progress?.weightLogs) ? progress.weightLogs : [], measurements: Array.isArray(progress?.measurements) ? progress.measurements : [], readinessChecks: Array.isArray(progress?.readinessChecks) ? progress.readinessChecks : [] },
    settings: mergedSettings
  };
}

export function saveState(state) {
  const put = (key, value) => { if (!locked.has(key)) localStorage.setItem(key, value); };
  localStorage.setItem(STORAGE_KEYS.schema, APP_VERSION);
  put(STORAGE_KEYS.profile, JSON.stringify(state.profile));
  put(STORAGE_KEYS.routines, JSON.stringify(state.routines));
  put(STORAGE_KEYS.sessions, JSON.stringify(state.sessions));
  put(STORAGE_KEYS.progress, JSON.stringify(state.progress));
  put(STORAGE_KEYS.settings, JSON.stringify(state.settings));
}

export function clearState() {
  locked.clear();
  [...Object.values(STORAGE_KEYS), ...damagedCopies()].forEach(key => localStorage.removeItem(key));
}

const DB_NAME = 'fitness-local-media';
const DB_VERSION = 1;
const STORE_NAME = 'progress-photos';

export function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB is not available in this browser.'));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open local photo storage.'));
  });
}

export async function savePhoto(record) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => { db.close(); resolve(record); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Could not save photo.')); };
  });
}

export async function getPhotos() {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result || []).sort((a,b) => b.createdAt.localeCompare(a.createdAt)));
    request.onerror = () => reject(request.error || new Error('Could not read photos.'));
    tx.oncomplete = () => db.close();
  });
}

export async function deletePhoto(id) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Could not delete photo.')); };
  });
}

export async function clearPhotos() {
  if (!('indexedDB' in window)) return;
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Could not clear photos.')); };
  });
}

export function compressImage(file, maxDimension = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return reject(new Error('Image compression is not supported.'));
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not compress this image.')), 'image/jpeg', quality);
    };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That image could not be opened.')); };
    image.src = url;
  });
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Could not read photo for backup.'));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl) {
  const [meta, payload] = String(dataUrl).split(',');
  const mime = /data:([^;]+)/.exec(meta || '')?.[1] || 'image/jpeg';
  const binary = atob(payload || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
