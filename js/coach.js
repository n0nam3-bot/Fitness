// Training review, five-week training blocks and program advice, all from local data.
import { score, lastSets } from './records.js';
const DAY = 864e5;
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export function blockWeek(block, now = Date.now()) {
  const week = Math.floor(Math.max(0, now - Date.parse(block.startedAt)) / (7 * DAY)) % 5 + 1;
  return { week, lighter: week === 5 };
}
export const lighten = (day, history) => ({ ...day, exercises: day.exercises.map(ex => ({ ...ex, sets: Math.max(1, ex.sets - 1),
  targetWeightKg: Math.round((ex.targetWeightKg || lastSets(history, ex.id)[0]?.weight || 0) * 1.8) / 2, progressionNote: 'Lighter week: one set fewer and about 10% less weight.' })) });
export function weeklyReview(history, now = Date.now()) {
  const lifts = new Map(), pain = new Set();
  const sorted = [...history].sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
  for (const session of sorted) for (const ex of session.exercises) {
    const recent = now - Date.parse(session.startedAt) < 7 * DAY;
    const logs = (ex.logs || []).filter(l => l.kind !== 'warmup');
    if (recent && logs.some(l => l.pain)) pain.add(ex.name);
    const good = logs.filter(l => !l.pain);
    if (session.lighter || !good.length) continue;
    if (!lifts.has(ex.id)) lifts.set(ex.id, { name: ex.name, marks: [] });
    lifts.get(ex.id).marks.push({ value: Math.max(...good.map(score)), recent });
  }
  const improved = [], stalled = [];
  for (const { name, marks } of lifts.values()) {
    const last = marks.at(-1), before = marks.slice(0, -1);
    if (!last.recent || !before.length) continue;
    if (last.value > Math.max(...before.map(m => m.value)) + 1e-9) improved.push(name);
    else if (marks.length >= 3 && Math.max(last.value, marks.at(-2).value) <= marks.at(-3).value + 1e-9) stalled.push(name);
  }
  return { sessions: history.filter(s => now - Date.parse(s.startedAt) < 7 * DAY).length, improved, stalled, pain: [...pain] };
}
export function recommendProgram(profile) {
  const gear = profile.equipmentInventory || ['barbell', 'rack', 'dumbbells'];
  if (!gear.includes('barbell') || !gear.includes('rack')) return gear.includes('dumbbells') ? 'dumbbell' : gear.includes('bands') ? 'bands' : 'none';
  if (!profile.experience || profile.experience === 'beginner') return 'start';
  if (profile.experience === 'advanced') return profile.goal === 'strength' ? 'power' : Number(profile.days) >= 6 ? 'ppl6' : Number(profile.days) === 5 ? 'split' : 'ul';
  if (profile.goal === 'strength') return 'strength';
  return Number(profile.days) >= 4 ? 'ul' : 'ppl';
}
export function coachPanel(state) {
  const review = weeklyReview(state.sessions.history), block = state.routines?.block;
  const row = (label, names, advice = '') => names.length ? `<p><strong>${label}:</strong> ${esc(names.join(', '))}. ${advice}</p>` : '';
  let plan = '';
  if (block) {
    const { week, lighter } = blockWeek(block);
    plan = `<p><strong>Week ${week} of 5.</strong> ${lighter ? 'Lighter week: new workouts use one set fewer and less weight.' : 'Build week. Week 5 is lighter.'}</p><button type="button" class="button button-secondary" data-block="end">End training block</button>`;
  } else if (state.routines?.sessions?.length && state.sessions.history.length >= 4 && !state.settings.returnPlan) plan = '<p>A training block runs four build weeks, then one lighter week, and repeats.</p><button type="button" class="button button-secondary" data-block="start">Start training block</button>';
  const body = state.sessions.history.length ? `<p>${review.sessions} workout${review.sessions === 1 ? '' : 's'} in the last 7 days.</p>${row('Improved', review.improved)}${row('Stalled', review.stalled, 'Lower the weight about 5% and build reps back up, or swap the exercise.')}${row('Pain reported', review.pain, 'Swap it for now, and get it checked if it continues.')}` : '<p>Finish a workout to get your first training review.</p>';
  if (!state.sessions.history.length && !state.routines?.sessions?.length) return '';
  const care = state.profile?.issues?.length ? '<p><strong>Skip if it hurts:</strong> 0 to 3 out of 10 that fades fast is usually OK. 4 to 6, go easier. 7 or more, swelling or numbness: stop and get it checked.</p>' : '';
  return `<h2>Coach</h2>${care}${body}${plan}`;
}
