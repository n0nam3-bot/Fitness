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

  return WEEKDAY_LABELS.map((label, weekday) => {
    const date = new Date(start);
    date.setDate(start.getDate() + weekday);
    const dateKey = localDateKey(date);
    const dayIndex = schedule[weekday];
    const day = dayIndex >= 0 ? days[dayIndex] : null;
    const completed = Boolean(day && records.some(record => {
      if (record?.dayIndex == null || Number(record.dayIndex) !== dayIndex) return false;
      return localDateKey(record.scheduledFor || record.finishedAt || record.startedAt) === dateKey;
    }));
    return {
      label,
      weekday,
      date,
      dateKey,
      dayIndex,
      day,
      completed,
      isRest: !day,
      isPast: dateKey < today
    };
  });
}
