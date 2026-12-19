import {
  addDaysToKey,
  buildMonthGrid,
  describeDueDate,
  formatLongDate,
  formatMonthYear,
  formatShortDateTime,
  fromDateKey,
  greeting,
  isDueToday,
  isOverdue,
  isTodayKey,
  isValidDateKey,
  recentDays,
  startOfWeekKey,
  toDateKey,
  todayKey,
} from '../date';

// Local time, Saturday 19 December 2026, 10:30.
const NOW = new Date(2026, 11, 19, 10, 30, 0);

describe('date keys', () => {
  it('formats and parses date-only keys without timezone drift', () => {
    expect(toDateKey(NOW)).toBe('2026-12-19');
    expect(todayKey(NOW)).toBe('2026-12-19');
    expect(toDateKey(fromDateKey('2026-12-19'))).toBe('2026-12-19');
  });

  it('adds days across month and year boundaries', () => {
    expect(addDaysToKey('2026-12-19', 1)).toBe('2026-12-20');
    expect(addDaysToKey('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDaysToKey('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('validates strict yyyy-MM-dd calendar dates', () => {
    expect(isValidDateKey('2026-12-19')).toBe(true);
    expect(isValidDateKey('2024-02-29')).toBe(true);
    expect(isValidDateKey('2026-02-29')).toBe(false);
    expect(isValidDateKey('2026-02-30')).toBe(false);
    expect(isValidDateKey('2026-2-3')).toBe(false);
    expect(isValidDateKey('19-12-2026')).toBe(false);
    expect(isValidDateKey('')).toBe(false);
  });
});

describe('due date helpers', () => {
  it('labels upcoming, today and overdue dates', () => {
    expect(describeDueDate('2026-12-18', { now: NOW })).toEqual({
      label: 'Yesterday',
      tone: 'overdue',
      days: -1,
    });
    expect(describeDueDate('2026-12-15', { now: NOW })).toEqual({
      label: '4 days overdue',
      tone: 'overdue',
      days: -4,
    });
    expect(describeDueDate('2026-12-19', { now: NOW })).toEqual({
      label: 'Today',
      tone: 'today',
      days: 0,
    });
    expect(describeDueDate('2026-12-20', { now: NOW })).toEqual({
      label: 'Tomorrow',
      tone: 'soon',
      days: 1,
    });
    expect(describeDueDate('2026-12-22', { now: NOW })).toEqual({
      label: 'Tuesday',
      tone: 'soon',
      days: 3,
    });
  });

  it('uses absolute dates for later and completed tasks', () => {
    expect(describeDueDate('2026-12-26', { now: NOW })).toEqual({
      label: '26 Dec',
      tone: 'later',
      days: 7,
    });
    expect(describeDueDate('2027-01-05', { now: NOW })).toEqual({
      label: '5 Jan 2027',
      tone: 'later',
      days: 17,
    });
    expect(describeDueDate('2026-12-15', { completed: true, now: NOW })).toEqual({
      label: '15 Dec',
      tone: 'done',
      days: -4,
    });
  });

  it('detects overdue, today and key equality', () => {
    expect(isOverdue('2026-12-18', NOW)).toBe(true);
    expect(isOverdue('2026-12-19', NOW)).toBe(false);
    expect(isOverdue('2026-12-20', NOW)).toBe(false);

    expect(isDueToday('2026-12-19', NOW)).toBe(true);
    expect(isDueToday('2026-12-20', NOW)).toBe(false);

    expect(isTodayKey('2026-12-19', NOW)).toBe(true);
    expect(isTodayKey('2026-12-18', NOW)).toBe(false);
  });
});

describe('calendar helpers', () => {
  it('builds a trailing 7-day window ending today', () => {
    const days = recentDays(7, NOW);
    expect(days.map((day) => day.key)).toEqual([
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
    ]);
    expect(days.map((day) => day.label)).toEqual([
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ]);
    expect(days.map((day) => day.shortLabel)).toEqual([
      'S',
      'M',
      'T',
      'W',
      'T',
      'F',
      'S',
    ]);
  });

  it('starts the week on Monday', () => {
    expect(startOfWeekKey(NOW)).toBe('2026-12-14');
    expect(startOfWeekKey(new Date(2026, 11, 14, 23, 59))).toBe('2026-12-14');
    expect(startOfWeekKey(new Date(2026, 11, 20, 0, 1))).toBe('2026-12-14');
  });

  it('builds a six-week Monday-first grid for a month', () => {
    const grid = buildMonthGrid(new Date(2026, 11, 1));

    expect(grid).toHaveLength(42);
    expect(grid[0]).toMatchObject({ key: '2026-11-30', inMonth: false });
    expect(grid[1]).toMatchObject({ key: '2026-12-01', inMonth: true });
    expect(grid[31]).toMatchObject({ key: '2026-12-31', inMonth: true });
    expect(grid[32]).toMatchObject({ key: '2027-01-01', inMonth: false });
    expect(grid[41]).toMatchObject({ key: '2027-01-10', inMonth: false });
    expect(grid.filter((cell) => cell.inMonth)).toHaveLength(31);

    const first = grid[0]?.date;
    expect(first?.getDay()).toBe(1);
  });
});

describe('formatting', () => {
  it('formats long dates, month labels and timestamps', () => {
    expect(formatLongDate(NOW)).toBe('Saturday, 19 December');
    expect(formatMonthYear(new Date(2026, 11, 1))).toBe('December 2026');
    expect(formatShortDateTime(new Date(2026, 11, 19, 14, 5).toISOString())).toBe(
      '19 Dec 2026, 2:05 PM',
    );
    expect(formatShortDateTime('not-a-timestamp')).toBe('—');
  });

  it('greets by time of day', () => {
    expect(greeting(new Date(2026, 11, 19, 0, 0))).toBe('Good morning');
    expect(greeting(new Date(2026, 11, 19, 11, 59))).toBe('Good morning');
    expect(greeting(new Date(2026, 11, 19, 12, 0))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 11, 19, 16, 59))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 11, 19, 17, 0))).toBe('Good evening');
    expect(greeting(new Date(2026, 11, 19, 23, 59))).toBe('Good evening');
  });
});
