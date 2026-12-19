import {
  countActiveFilters,
  computeTaskStats,
  filterTasks,
  selectVisibleTasks,
  sortTasks,
} from '../taskQuery';
import {
  defaultTaskFilter,
  type Task,
  type TaskFilter,
} from '../../entities/Task';

// Local time, Saturday 19 December 2026, 10:00. The week starts Monday 14 Dec.
const NOW = new Date(2026, 11, 19, 10, 0, 0);

const iso = (year: number, month: number, day: number, hour = 9): string =>
  new Date(year, month - 1, day, hour, 0, 0).toISOString();

const makeTask = (overrides: Partial<Task> & Pick<Task, 'id' | 'dueDate'>): Task => ({
  userId: 'user-1',
  title: `Task ${overrides.id}`,
  description: '',
  priority: 'medium',
  isCompleted: false,
  createdAt: iso(2026, 12, 10),
  updatedAt: iso(2026, 12, 10),
  completedAt: null,
  ...overrides,
});

const tasks: Task[] = [
  makeTask({
    id: 'overdue-high',
    title: 'Finish onboarding paperwork',
    description: 'Upload documents to the partner portal',
    dueDate: '2026-12-17',
    priority: 'high',
  }),
  makeTask({
    id: 'today-medium',
    title: 'Pick up parcel from hub',
    description: 'Show the ID card at the counter',
    dueDate: '2026-12-19',
    priority: 'medium',
    createdAt: iso(2026, 12, 11),
  }),
  makeTask({
    id: 'today-high',
    title: 'Deliver grocery order',
    description: 'Drop at Palm Residency',
    dueDate: '2026-12-19',
    priority: 'high',
    createdAt: iso(2026, 12, 12),
  }),
  makeTask({
    id: 'tomorrow-low',
    title: 'Reply to client',
    description: 'Share the revised rate',
    dueDate: '2026-12-20',
    priority: 'low',
  }),
  makeTask({
    id: 'week-high',
    title: 'Renew bike insurance',
    description: 'Compare two renewal quotes',
    dueDate: '2026-12-26',
    priority: 'high',
  }),
  makeTask({
    id: 'later-high',
    title: 'File annual tax return',
    description: 'Collect the invoice summary first',
    dueDate: '2027-01-05',
    priority: 'high',
  }),
  makeTask({
    id: 'done-low',
    title: 'Submit weekly earnings log',
    description: 'Reconcile cash trips',
    dueDate: '2026-12-15',
    priority: 'low',
    isCompleted: true,
    completedAt: iso(2026, 12, 18, 10),
  }),
  makeTask({
    id: 'done-today-high',
    title: 'Confirm delivery slots',
    description: 'Share the plan in the group',
    dueDate: '2026-12-19',
    priority: 'high',
    isCompleted: true,
    completedAt: iso(2026, 12, 19, 8),
  }),
];

const ids = (list: readonly Task[]): string[] => list.map((task) => task.id);

const withFilter = (changes: Partial<TaskFilter>): TaskFilter => ({
  ...defaultTaskFilter,
  ...changes,
});

describe('sortTasks', () => {
  it('orders by due date with active tasks first', () => {
    expect(ids(sortTasks(tasks))).toEqual([
      'overdue-high',
      'today-high',
      'today-medium',
      'tomorrow-low',
      'week-high',
      'later-high',
      'done-low',
      'done-today-high',
    ]);
  });

  it('breaks due-date ties by priority then creation time', () => {
    const sameDay = [
      makeTask({ id: 'low', dueDate: '2026-12-19', priority: 'low', createdAt: iso(2026, 12, 1) }),
      makeTask({ id: 'high-newer', dueDate: '2026-12-19', priority: 'high', createdAt: iso(2026, 12, 5) }),
      makeTask({ id: 'high-older', dueDate: '2026-12-19', priority: 'high', createdAt: iso(2026, 12, 2) }),
      makeTask({ id: 'medium', dueDate: '2026-12-18', priority: 'medium', createdAt: iso(2026, 12, 8) }),
    ];

    expect(ids(sortTasks(sameDay))).toEqual([
      'medium',
      'high-older',
      'high-newer',
      'low',
    ]);
  });

  it('does not mutate the input array', () => {
    const original = [...tasks];
    sortTasks(tasks);
    expect(tasks).toEqual(original);
  });
});

describe('filterTasks', () => {
  it('returns everything with the default filter, still sorted', () => {
    expect(filterTasks(tasks, defaultTaskFilter, NOW)).toHaveLength(tasks.length);
    expect(ids(selectVisibleTasks(tasks, defaultTaskFilter, NOW))).toEqual(
      ids(sortTasks(tasks)),
    );
  });

  it('filters by priority', () => {
    expect(ids(selectVisibleTasks(tasks, withFilter({ priority: 'high' }), NOW))).toEqual([
      'overdue-high',
      'today-high',
      'week-high',
      'later-high',
      'done-today-high',
    ]);
  });

  it('filters by status', () => {
    expect(ids(selectVisibleTasks(tasks, withFilter({ status: 'incomplete' }), NOW))).toEqual([
      'overdue-high',
      'today-high',
      'today-medium',
      'tomorrow-low',
      'week-high',
      'later-high',
    ]);
    expect(ids(selectVisibleTasks(tasks, withFilter({ status: 'completed' }), NOW))).toEqual([
      'done-low',
      'done-today-high',
    ]);
  });

  it('filters by due window', () => {
    expect(ids(selectVisibleTasks(tasks, withFilter({ due: 'today' }), NOW))).toEqual([
      'today-high',
      'today-medium',
      'done-today-high',
    ]);
    expect(ids(selectVisibleTasks(tasks, withFilter({ due: 'overdue' }), NOW))).toEqual([
      'overdue-high',
    ]);
    expect(ids(selectVisibleTasks(tasks, withFilter({ due: 'week' }), NOW))).toEqual([
      'today-high',
      'today-medium',
      'tomorrow-low',
      'week-high',
      'done-today-high',
    ]);
  });

  it('searches titles and descriptions case-insensitively', () => {
    expect(ids(selectVisibleTasks(tasks, withFilter({ query: '  PARCEL ' }), NOW))).toEqual([
      'today-medium',
    ]);
    expect(ids(selectVisibleTasks(tasks, withFilter({ query: 'palm' }), NOW))).toEqual([
      'today-high',
    ]);
    expect(ids(selectVisibleTasks(tasks, withFilter({ query: 'invoice' }), NOW))).toEqual([
      'later-high',
    ]);
    expect(selectVisibleTasks(tasks, withFilter({ query: 'zzz' }), NOW)).toEqual([]);
  });

  it('combines priority, status, due window and search', () => {
    expect(
      ids(
        selectVisibleTasks(
          tasks,
          withFilter({ status: 'incomplete', priority: 'high', due: 'week', query: 'order' }),
          NOW,
        ),
      ),
    ).toEqual(['today-high']);

    // Completed tasks are excluded by the overdue filter even if due earlier.
    expect(
      ids(
        selectVisibleTasks(
          tasks,
          withFilter({ status: 'incomplete', due: 'overdue' }),
          NOW,
        ),
      ),
    ).toEqual(['overdue-high']);
  });
});

describe('countActiveFilters', () => {
  it('counts every non-default filter dimension', () => {
    expect(countActiveFilters(defaultTaskFilter)).toBe(0);
    expect(countActiveFilters({ ...defaultTaskFilter, query: '   ' })).toBe(0);
    expect(countActiveFilters({ ...defaultTaskFilter, query: 'parcel' })).toBe(1);
    expect(
      countActiveFilters({ query: 'x', priority: 'high', status: 'incomplete', due: 'today' }),
    ).toBe(4);
  });
});

describe('computeTaskStats', () => {
  it('computes totals, urgency buckets and completion rate', () => {
    const stats = computeTaskStats(tasks, NOW);

    expect(stats.total).toBe(8);
    expect(stats.completed).toBe(2);
    expect(stats.active).toBe(6);
    expect(stats.overdue).toBe(1);
    expect(stats.dueToday).toBe(2);
    expect(stats.upcoming).toBe(2);
    expect(stats.completedThisWeek).toBe(2);
    expect(stats.completionRate).toBe(25);
  });

  it('breaks tasks down by priority', () => {
    const { byPriority } = computeTaskStats(tasks, NOW);

    expect(byPriority.high).toEqual({ total: 5, completed: 1 });
    expect(byPriority.medium).toEqual({ total: 1, completed: 0 });
    expect(byPriority.low).toEqual({ total: 2, completed: 1 });
  });

  it('builds a seven-day completion series ending today', () => {
    const { weekly } = computeTaskStats(tasks, NOW);

    expect(weekly).toHaveLength(7);
    expect(weekly.map((point) => point.key)).toEqual([
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
    ]);
    expect(weekly.map((point) => point.completed)).toEqual([0, 0, 0, 0, 0, 1, 1]);
  });

  it('handles an empty list without dividing by zero', () => {
    const stats = computeTaskStats([], NOW);

    expect(stats.total).toBe(0);
    expect(stats.completionRate).toBe(0);
    expect(stats.byPriority).toEqual({
      low: { total: 0, completed: 0 },
      medium: { total: 0, completed: 0 },
      high: { total: 0, completed: 0 },
    });
    expect(stats.weekly).toHaveLength(7);
  });

  it('ignores completions from before this week and far-future due dates', () => {
    const edgeTasks = [
      makeTask({
        id: 'last-week',
        dueDate: '2026-12-16',
        isCompleted: true,
        completedAt: iso(2026, 12, 13, 20), // Sunday, previous week
      }),
      makeTask({
        id: 'next-week',
        dueDate: '2026-12-27', // 8 days out
      }),
      makeTask({
        id: 'completed-overdue',
        dueDate: '2026-12-10',
        isCompleted: true,
        completedAt: iso(2026, 12, 16, 12),
      }),
    ];

    const stats = computeTaskStats(edgeTasks, NOW);
    expect(stats.overdue).toBe(0);
    expect(stats.upcoming).toBe(0);
    expect(stats.completedThisWeek).toBe(1);
    expect(stats.weekly.find((point) => point.key === '2026-12-16')?.completed).toBe(1);
    expect(stats.completionRate).toBe(67);
  });
});
