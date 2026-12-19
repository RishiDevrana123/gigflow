import type { DateKey } from '@/core/utils/date';

export const PRIORITIES = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface Task {
  readonly id: string;
  readonly userId: string;
  readonly title: string;
  readonly description: string;
  /** Date-only key (`yyyy-MM-dd`) — no timezone drift when synced. */
  readonly dueDate: DateKey;
  readonly priority: Priority;
  readonly isCompleted: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly completedAt: string | null;
}

export interface TaskDraft {
  readonly title: string;
  readonly description: string;
  readonly dueDate: DateKey;
  readonly priority: Priority;
}

export type TaskChanges = Partial<TaskDraft> & {
  readonly isCompleted?: boolean;
};

export type PriorityFilter = 'all' | Priority;
export type StatusFilter = 'all' | 'incomplete' | 'completed';
export type DueFilter = 'all' | 'today' | 'week' | 'overdue';

export interface TaskFilter {
  readonly query: string;
  readonly priority: PriorityFilter;
  readonly status: StatusFilter;
  readonly due: DueFilter;
}

export const defaultTaskFilter: TaskFilter = {
  query: '',
  priority: 'all',
  status: 'all',
  due: 'all',
};

export interface PriorityBreakdown {
  readonly total: number;
  readonly completed: number;
}

export interface WeeklyPoint {
  readonly key: DateKey;
  readonly label: string;
  readonly shortLabel: string;
  readonly completed: number;
}

export interface TaskStats {
  readonly total: number;
  readonly completed: number;
  readonly active: number;
  readonly overdue: number;
  readonly dueToday: number;
  readonly upcoming: number;
  readonly completedThisWeek: number;
  readonly completionRate: number;
  readonly byPriority: Record<Priority, PriorityBreakdown>;
  readonly weekly: readonly WeeklyPoint[];
}

export const priorityRank: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};
