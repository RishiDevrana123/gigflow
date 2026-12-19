import {
  addDays,
  differenceInCalendarDays,
  format,
  isSameDay,
  isValid,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
} from 'date-fns';

/** Date-only key (`yyyy-MM-dd`) used for due dates, timezone-safe. */
export type DateKey = string;

export const toDateKey = (date: Date): DateKey => format(date, 'yyyy-MM-dd');

export const fromDateKey = (key: DateKey): Date => parseISO(key);

export const todayKey = (now: Date = new Date()): DateKey => toDateKey(now);

export const addDaysToKey = (key: DateKey, days: number): DateKey =>
  toDateKey(addDays(fromDateKey(key), days));

export const isValidDateKey = (key: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const parsed = parseISO(key);
  return isValid(parsed) && toDateKey(parsed) === key;
};

export type DueTone = 'overdue' | 'today' | 'soon' | 'later' | 'done';

export interface DueLabel {
  readonly label: string;
  readonly tone: DueTone;
  readonly days: number;
}

export function describeDueDate(
  dueDate: DateKey,
  options: { completed?: boolean; now?: Date } = {},
): DueLabel {
  const { completed = false, now = new Date() } = options;
  const due = startOfDay(fromDateKey(dueDate));
  const today = startOfDay(now);
  const days = differenceInCalendarDays(due, today);

  if (completed) {
    return {
      label: format(due, 'd MMM'),
      tone: 'done',
      days,
    };
  }

  if (days < 0) {
    const count = Math.abs(days);
    return {
      label: count === 1 ? 'Yesterday' : `${count} days overdue`,
      tone: 'overdue',
      days,
    };
  }
  if (days === 0) return { label: 'Today', tone: 'today', days };
  if (days === 1) return { label: 'Tomorrow', tone: 'soon', days };
  if (days < 7) {
    return { label: format(due, 'EEEE'), tone: 'soon', days };
  }
  if (due.getFullYear() === today.getFullYear()) {
    return { label: format(due, 'd MMM'), tone: 'later', days };
  }
  return { label: format(due, 'd MMM yyyy'), tone: 'later', days };
}

export const isOverdue = (
  dueDate: DateKey,
  now: Date = new Date(),
): boolean => differenceInCalendarDays(fromDateKey(dueDate), startOfDay(now)) < 0;

export const isDueToday = (
  dueDate: DateKey,
  now: Date = new Date(),
): boolean => isSameDay(fromDateKey(dueDate), now);

export function formatLongDate(date: Date = new Date()): string {
  return format(date, 'EEEE, d MMMM');
}

export function formatShortDateTime(iso: string): string {
  const date = parseISO(iso);
  if (!isValid(date)) return '—';
  return format(date, 'd MMM yyyy, h:mm a');
}

export function formatMonthYear(date: Date): string {
  return format(date, 'MMMM yyyy');
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export interface DayBucket {
  readonly date: Date;
  readonly key: DateKey;
  readonly label: string;
  readonly shortLabel: string;
}

export function recentDays(count: number, now: Date = new Date()): DayBucket[] {
  const start = startOfDay(subDays(now, count - 1));
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(start, index);
    return {
      date,
      key: toDateKey(date),
      label: format(date, 'EEEE'),
      shortLabel: format(date, 'EEEEE'),
    };
  });
}

export function startOfWeekKey(now: Date = new Date()): DateKey {
  return toDateKey(startOfWeek(now, { weekStartsOn: 1 }));
}

export interface CalendarCell {
  readonly date: Date;
  readonly key: DateKey;
  readonly inMonth: boolean;
}

/**
 * Six-week calendar grid starting on Monday. Used by the custom date picker so
 * the experience is identical on iOS, Android and web.
 */
export function buildMonthGrid(month: Date): CalendarCell[] {
  const first = startOfMonth(month);
  const offset = (first.getDay() + 6) % 7;
  const gridStart = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index);
    return {
      date,
      key: toDateKey(date),
      inMonth: date.getMonth() === first.getMonth(),
    };
  });
}

export const isTodayKey = (key: DateKey, now: Date = new Date()): boolean =>
  key === todayKey(now);
