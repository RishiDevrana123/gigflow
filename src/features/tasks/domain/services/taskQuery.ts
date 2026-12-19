import {
  isDueToday,
  isOverdue,
  recentDays,
  startOfWeekKey,
  toDateKey,
  type DateKey,
} from '@/core/utils/date';
import { parseISO } from 'date-fns';
import {
  priorityRank,
  type Priority,
  type Task,
  type TaskFilter,
  type TaskStats,
} from '../entities/Task';

const matchesQuery = (task: Task, query: string): boolean => {
  if (!query) return true;
  const needle = query.toLowerCase();
  return (
    task.title.toLowerCase().includes(needle) ||
    task.description.toLowerCase().includes(needle)
  );
};

const isWithinNextWeek = (dueDate: DateKey, now: Date): boolean => {
  const due = parseISO(dueDate);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round(
    (due.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
  );
  return diff >= 0 && diff <= 7;
};

/**
 * Pure filter + sort pipeline. Kept independent of React so it is cheap to
 * unit test and reusable by the Insights screen.
 */
export function filterTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
  now: Date = new Date(),
): Task[] {
  return tasks.filter((task) => {
    if (filter.priority !== 'all' && task.priority !== filter.priority) {
      return false;
    }
    if (filter.status === 'completed' && !task.isCompleted) return false;
    if (filter.status === 'incomplete' && task.isCompleted) return false;
    if (filter.due === 'today' && !isDueToday(task.dueDate, now)) return false;
    if (
      filter.due === 'overdue' &&
      (task.isCompleted || !isOverdue(task.dueDate, now))
    ) {
      return false;
    }
    if (filter.due === 'week' && !isWithinNextWeek(task.dueDate, now)) {
      return false;
    }
    return matchesQuery(task, filter.query.trim());
  });
}

/**
 * Due date ascending is the primary order. Ties break by priority (high first)
 * and then creation time. Completed tasks sink to the bottom so the active list
 * stays focused, while still preserving due-date order inside each group.
 */
export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    const byDue = a.dueDate.localeCompare(b.dueDate);
    if (byDue !== 0) return byDue;
    const byPriority = priorityRank[a.priority] - priorityRank[b.priority];
    if (byPriority !== 0) return byPriority;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function selectVisibleTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
  now: Date = new Date(),
): Task[] {
  return sortTasks(filterTasks(tasks, filter, now));
}

export const countActiveFilters = (filter: TaskFilter): number => {
  let count = 0;
  if (filter.priority !== 'all') count += 1;
  if (filter.status !== 'all') count += 1;
  if (filter.due !== 'all') count += 1;
  if (filter.query.trim()) count += 1;
  return count;
};

const emptyBreakdown = (): Record<Priority, { total: number; completed: number }> => ({
  low: { total: 0, completed: 0 },
  medium: { total: 0, completed: 0 },
  high: { total: 0, completed: 0 },
});

export function computeTaskStats(
  tasks: readonly Task[],
  now: Date = new Date(),
): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.isCompleted).length;
  const active = total - completed;
  const overdue = tasks.filter(
    (task) => !task.isCompleted && isOverdue(task.dueDate, now),
  ).length;
  const dueToday = tasks.filter(
    (task) => !task.isCompleted && isDueToday(task.dueDate, now),
  ).length;
  const upcoming = tasks.filter(
    (task) =>
      !task.isCompleted &&
      !isDueToday(task.dueDate, now) &&
      isWithinNextWeek(task.dueDate, now),
  ).length;

  const weekStart = startOfWeekKey(now);
  const completedThisWeek = tasks.filter(
    (task) =>
      task.isCompleted &&
      task.completedAt !== null &&
      toDateKey(parseISO(task.completedAt)) >= weekStart,
  ).length;

  const byPriority = emptyBreakdown();
  for (const task of tasks) {
    byPriority[task.priority].total += 1;
    if (task.isCompleted) byPriority[task.priority].completed += 1;
  }

  const weekly = recentDays(7, now).map((day) => ({
    key: day.key,
    label: day.label,
    shortLabel: day.shortLabel,
    completed: tasks.filter(
      (task) =>
        task.isCompleted &&
        task.completedAt !== null &&
        toDateKey(parseISO(task.completedAt)) === day.key,
    ).length,
  }));

  return {
    total,
    completed,
    active,
    overdue,
    dueToday,
    upcoming,
    completedThisWeek,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    byPriority,
    weekly,
  };
}
