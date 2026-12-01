import { DailyLog, HabitDef } from '../types/cadence';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function dateDiffDays(olderKey: string, newerKey: string): number {
  const [oy, om, od] = olderKey.split('-').map(Number);
  const [ny, nm, nd] = newerKey.split('-').map(Number);
  const olderUtc = Date.UTC(oy, om - 1, od);
  const newerUtc = Date.UTC(ny, nm - 1, nd);
  return Math.round((newerUtc - olderUtc) / 86400000);
}

export function addDaysToKey(dateKey: string, days: number): string {
  const base = parseDateKey(dateKey);
  base.setDate(base.getDate() + days);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeEndDateFromDuration(
  startDate: string,
  durationType: HabitDef['durationType'],
  customEndDate: string | null
): string | null {
  if (durationType === 'forever') return null;
  if (durationType === 'custom') return customEndDate || null;
  const daysMap: Record<string, number> = {
    '7d': 6,
    '21d': 20,
    '30d': 29,
    '90d': 89,
  };
  const offset = daysMap[durationType];
  return offset !== undefined ? addDaysToKey(startDate, offset) : null;
}

export function isHabitActiveOnDate(habit: HabitDef, dateKey: string): boolean {
  if (dateKey < habit.startDate) return false;
  if (habit.endDate && dateKey > habit.endDate) return false;
  return true;
}

export function isHabitScheduledForDate(habit: HabitDef, dateKey: string): boolean {
  if (!isHabitActiveOnDate(habit, dateKey)) return false;

  if (habit.frequencyType === 'days_of_week') {
    const dow = parseDateKey(dateKey).getDay();
    return habit.daysOfWeek.includes(dow);
  }

  if (habit.frequencyType === 'interval') {
    const step = Math.max(1, habit.intervalDays);
    const diff = dateDiffDays(habit.startDate, dateKey);
    return diff >= 0 && diff % step === 0;
  }

  // weekly_target habits can be logged on any active day of the week
  return true;
}

export function getHabitProgressOnDate(habit: HabitDef, log: DailyLog | undefined): number {
  if (!log) return 0;
  const mapVal = log.habit_progress?.[habit.id];
  if (typeof mapVal === 'number') return Math.max(0, mapVal);
  const legacy = log.habits?.find((h) => h.id === habit.id);
  return legacy?.done ? 1 : 0;
}

export function getHabitTarget(habit: HabitDef): number {
  return habit.goalType === 'number' ? Math.max(1, habit.targetValue) : 1;
}

export function isHabitCompletedOnDate(habit: HabitDef, log: DailyLog | undefined): boolean {
  return getHabitProgressOnDate(habit, log) >= getHabitTarget(habit);
}

export function getHabitWeeklyCompletions(
  habit: HabitDef,
  logs: Record<string, DailyLog>,
  referenceDateKey: string
): number {
  const ref = parseDateKey(referenceDateKey);
  const day = ref.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() + diffToMonday);

  let count = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    if (isHabitCompletedOnDate(habit, logs[key])) {
      count += 1;
    }
  }
  return count;
}

export function formatHabitScheduleSummary(habit: HabitDef): string {
  if (habit.frequencyType === 'days_of_week') {
    if (habit.daysOfWeek.length === 7) return 'Every day';
    if (habit.daysOfWeek.length === 0) return 'No days selected';
    const sorted = [...habit.daysOfWeek].sort((a, b) => a - b);
    return sorted.map((d) => DAY_NAMES[d]).join(', ');
  }
  if (habit.frequencyType === 'interval') {
    return habit.intervalDays <= 1 ? 'Every day' : `Every ${habit.intervalDays} days`;
  }
  return `${habit.weeklyTarget}x / week`;
}

export function formatHabitDurationLabel(habit: HabitDef): string {
  if (habit.durationType === 'forever') return 'Forever';
  if (habit.durationType === '7d') return '7 days';
  if (habit.durationType === '21d') return '21 days';
  if (habit.durationType === '30d') return '30 days';
  if (habit.durationType === '90d') return '90 days';
  return habit.endDate ? `Until ${habit.endDate}` : 'Custom';
}

export function getYesterdayKey(referenceDateKey: string): string {
  return addDaysToKey(referenceDateKey, -1);
}

export function getHabitStreak(
  habit: HabitDef,
  logs: Record<string, DailyLog>,
  referenceDateKey: string
): number {
  let streak = 0;

  for (let offset = 0; offset < 365; offset++) {
    const key = addDaysToKey(referenceDateKey, -offset);
    if (key < habit.startDate) break;

    if (habit.frequencyType === 'weekly_target') {
      if (isHabitCompletedOnDate(habit, logs[key])) {
        streak += 1;
      } else if (offset === 0) {
        continue;
      } else {
        break;
      }
      continue;
    }

    if (!isHabitScheduledForDate(habit, key)) continue;
    if (isHabitCompletedOnDate(habit, logs[key])) {
      streak += 1;
    } else if (offset === 0) {
      continue;
    } else {
      break;
    }
  }

  return streak;
}

export interface HabitDayDot {
  dateKey: string;
  label: string;
  scheduled: boolean;
  done: boolean;
  isReference: boolean;
}

export function getHabitLast7Days(
  habit: HabitDef,
  logs: Record<string, DailyLog>,
  referenceDateKey: string
): HabitDayDot[] {
  const dots: HabitDayDot[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const key = addDaysToKey(referenceDateKey, -offset);
    const dow = parseDateKey(key).getDay();
    dots.push({
      dateKey: key,
      label: DAY_NAMES[dow].slice(0, 1),
      scheduled: isHabitScheduledForDate(habit, key),
      done: isHabitCompletedOnDate(habit, logs[key]),
      isReference: offset === 0,
    });
  }
  return dots;
}
