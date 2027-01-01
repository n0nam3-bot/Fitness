export const WEEKDAY_LABELS = Object.freeze(['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);

const DEFAULT_LAYOUTS = Object.freeze({
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 5],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5]
});

export function localDateKey(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function defaultWeekSchedule(sessionCount) {
  const count = Math.max(0, Math.min(6, Math.trunc(Number(sessionCount) || 0)));
  const result = Array(7).fill(-1);
  const days = DEFAULT_LAYOUTS[count] || [];
  days.forEach((weekday, index) => {
    if (index < count) result[weekday] = index;
  });
  return result;
}

export function normalizeWeekSchedule(saved, sessionCount) {
  const count = Math.max(0, Math.min(6, Math.trunc(Number(sessionCount) || 0)));
  if (!Array.isArray(saved) || saved.length !== 7) return defaultWeekSchedule(count);
  return saved.map(value => {
    const dayIndex = Number(value);
    return Number.isInteger(dayIndex) && dayIndex >= 0 && dayIndex < count ? dayIndex : -1;
  });
}

// Which plan day a logged workout was. The name guards against a regenerated plan reusing positions.
export function planDayIndex(days, record) {
  const i = Number.isInteger(record?.dayIndex) ? record.dayIndex : -1;
  if (days[i] && (!record.routineName || days[i].name === record.routineName)) return i;
  return record?.routineName ? days.findIndex(d => d.name === record.routineName) : -1;
}
const trainedOn = r => localDateKey(r.scheduledFor || r.startedAt || r.finishedAt);

// The plan day that follows your last logged one, in calendar order, so a missed day is not skipped.
export function nextUp(days, weekSchedule, history = [], now = new Date()) {
  if (!days?.length) return null;
  const schedule = normalizeWeekSchedule(weekSchedule, days.length);
  const done = history.filter(r => planDayIndex(days, r) >= 0).sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
  const last = done.at(-1);
  let index = 0;
  if (last) {
    const was = planDayIndex(days, last), order = schedule.filter(i => i >= 0);
    const [y, m, d] = trainedOn(last).split('-').map(Number), weekday = (new Date(y, m - 1, d).getDay() + 6) % 7;
    const at = schedule[weekday] === was ? schedule.slice(0, weekday).filter(i => i >= 0).length : order.indexOf(was);
    index = at >= 0 ? order[(at + 1) % order.length] : (was + 1) % days.length;
  }
  return { index, day: days[index], last, rest: schedule[(now.getDay() + 6) % 7] < 0,
    trainedToday: done.some(r => localDateKey(r.startedAt || r.finishedAt) === localDateKey(now)) };
}

export function buildCalendarWeek(sessions, weekSchedule, startDate = new Date(), history = []) {
  const days = Array.isArray(sessions) ? sessions : [];
  const records = Array.isArray(history) ? history : [];
  const schedule = normalizeWeekSchedule(weekSchedule, days.length);
  let start;
  if (typeof startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    const [year, month, day] = startDate.split('-').map(Number);
    start = new Date(year, month - 1, day);
  } else {
    start = startDate instanceof Date ? new Date(startDate.getTime()) : new Date(startDate);
  }
  if (!Number.isFinite(start.getTime())) throw new TypeError('Calendar start date must be valid.');
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const today = localDateKey(new Date());

  const slots = WEEKDAY_LABELS.map((label, weekday) => {
    const date = new Date(start);
    date.setDate(start.getDate() + weekday);
    const dateKey = localDateKey(date);
    const dayIndex = schedule[weekday];
    const day = dayIndex >= 0 ? days[dayIndex] : null;
    return { label, weekday, date, dateKey, dayIndex, day, completed: false, isRest: !day, isPast: dateKey < today };
  });
  // Each logged workout ticks one slot: its own date first, otherwise another day in the same week.
  const week = records.filter(r => trainedOn(r) >= slots[0].dateKey && trainedOn(r) <= slots[6].dateKey);
  const used = new Set();
  for (const sameDate of [true, false]) {
    for (const record of week) {
      if (used.has(record)) continue;
      const slot = slots.find(s => s.day && !s.completed && s.dayIndex === planDayIndex(days, record) && (!sameDate || s.dateKey === trainedOn(record)));
      if (slot) { slot.completed = true; used.add(record); }
    }
  }
  return slots;
}
