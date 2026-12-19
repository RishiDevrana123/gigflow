import { subDays } from 'date-fns';
import type { JsonStore } from '@/core/storage/keyValueStore';
import {
  BehaviorSubject,
  type Observable,
  type Unsubscribe,
} from '@/core/utils/observable';
import { addDaysToKey, todayKey } from '@/core/utils/date';
import { delay } from '@/core/utils/id';
import type { Task, TaskChanges, TaskDraft } from '../../domain/entities/Task';
import { TaskException, type TaskDataSource } from './TaskDataSource';

const tasksKey = (userId: string) => `@gigflow/demo/tasks/v1/${userId}`;

const buildSeedTasks = (userId: string, now: Date): Task[] => {
  const today = todayKey(now);
  const iso = (daysAgo: number, hour = 9, minute = 0): string => {
    const date = subDays(now, daysAgo);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };
  const base = { userId, isCompleted: false, completedAt: null } as const;

  return [
    {
      ...base,
      id: `seed-${userId}-1`,
      title: 'Deliver grocery order · Sector 21',
      description:
        'Pickup at FreshMart, drop at 42 Palm Residency. Call the customer on arrival and keep the cold bag sealed.',
      dueDate: today,
      priority: 'high',
      createdAt: iso(2),
      updatedAt: iso(1),
    },
    {
      ...base,
      id: `seed-${userId}-2`,
      title: 'Pick up parcel from Amazon hub',
      description:
        'Two packages under order #A-99213. Carry the ID card for verification.',
      dueDate: today,
      priority: 'medium',
      createdAt: iso(1),
      updatedAt: iso(1),
    },
    {
      ...base,
      id: `seed-${userId}-3`,
      title: 'Finish Swiggy onboarding paperwork',
      description:
        'Upload the bike RC, insurance copy and cancelled cheque to the partner portal.',
      dueDate: addDaysToKey(today, -1),
      priority: 'high',
      createdAt: iso(5),
      updatedAt: iso(3),
    },
    {
      ...base,
      id: `seed-${userId}-4`,
      title: 'Update payout bank details',
      description:
        'Replace the old account with the new HDFC account and verify the penny-drop.',
      dueDate: addDaysToKey(today, 2),
      priority: 'medium',
      createdAt: iso(3),
      updatedAt: iso(3),
    },
    {
      ...base,
      id: `seed-${userId}-5`,
      title: 'Reply to client about weekend shift',
      description:
        'Confirm availability for Saturday 6 PM – 10 PM and share the revised rate.',
      dueDate: addDaysToKey(today, 1),
      priority: 'low',
      createdAt: iso(1),
      updatedAt: iso(1),
    },
    {
      ...base,
      id: `seed-${userId}-6`,
      title: 'Submit weekly earnings log',
      description:
        'Reconcile cash trips with the app ledger before the payout cut-off.',
      dueDate: addDaysToKey(today, -2),
      priority: 'medium',
      isCompleted: true,
      completedAt: iso(1, 18, 20),
      createdAt: iso(6),
      updatedAt: iso(1),
    },
    {
      ...base,
      id: `seed-${userId}-7`,
      title: 'Renew bike insurance',
      description:
        'Policy expires next week. Compare the two renewal quotes and pay online.',
      dueDate: addDaysToKey(today, 5),
      priority: 'high',
      createdAt: iso(4),
      updatedAt: iso(4),
    },
    {
      ...base,
      id: `seed-${userId}-8`,
      title: 'Photograph new delivery bag for listing',
      description:
        'Take three clean shots in daylight and upload the old bag to Marketplace.',
      dueDate: addDaysToKey(today, -3),
      priority: 'low',
      isCompleted: true,
      completedAt: iso(2, 16, 45),
      createdAt: iso(8),
      updatedAt: iso(2),
    },
    {
      ...base,
      id: `seed-${userId}-9`,
      title: 'Team check-in call',
      description:
        'Weekly 15-minute sync with the fleet coordinator. Bring last week’s numbers.',
      dueDate: addDaysToKey(today, 3),
      priority: 'low',
      createdAt: iso(1),
      updatedAt: iso(1),
    },
    {
      ...base,
      id: `seed-${userId}-10`,
      title: 'Confirm tomorrow’s delivery slots',
      description:
        'Block 10 AM – 2 PM and 5 PM – 8 PM, then share the plan in the group.',
      dueDate: today,
      priority: 'medium',
      isCompleted: true,
      completedAt: iso(0, 8, 15),
      createdAt: iso(2),
      updatedAt: iso(0),
    },
    {
      ...base,
      id: `seed-${userId}-11`,
      title: 'Resolve customer complaint · order #4821',
      description:
        'Issue the replacement coupon and close the support thread.',
      dueDate: addDaysToKey(today, -1),
      priority: 'high',
      isCompleted: true,
      completedAt: iso(4, 19, 5),
      createdAt: iso(7),
      updatedAt: iso(4),
    },
  ];
};

/**
 * Offline-first demo backend. Every user gets their own persisted task list,
 * seeded with a realistic week of gig work so filters, sorting and insights are
 * immediately explorable.
 */
export class DemoTaskDataSource implements TaskDataSource {
  private readonly subject = new BehaviorSubject<Task[]>([]);
  private readonly cache = new Map<string, Task[]>();
  private readonly loading = new Map<string, Promise<Task[]>>();
  private activeUser: string | null = null;

  constructor(private readonly store: JsonStore) {}

  watchTasks(userId: string): Observable<Task[]> {
    return {
      subscribe: (observer) => {
        let cancelled = false;
        let unsubscribe: Unsubscribe = () => undefined;

        void this.ensureLoaded(userId).then((tasks) => {
          if (cancelled) return;
          this.activeUser = userId;
          unsubscribe = this.subject.subscribe(observer, false);
          // Push the freshly loaded snapshot to every active subscriber.
          this.subject.next(tasks);
        });

        return () => {
          cancelled = true;
          unsubscribe();
        };
      },
    };
  }

  async getTask(userId: string, taskId: string): Promise<Task> {
    const tasks = await this.ensureLoaded(userId);
    const task = tasks.find((item) => item.id === taskId);
    if (!task) {
      throw new TaskException('not-found', 'Task not found.');
    }
    return task;
  }

  async createTask(userId: string, draft: TaskDraft): Promise<Task> {
    const tasks = await this.ensureLoaded(userId);
    await delay(240);
    const now = new Date().toISOString();
    const task: Task = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      title: draft.title,
      description: draft.description,
      dueDate: draft.dueDate,
      priority: draft.priority,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };
    await this.commit(userId, [...tasks, task]);
    return task;
  }

  async updateTask(
    userId: string,
    taskId: string,
    changes: TaskChanges,
  ): Promise<Task> {
    const tasks = await this.ensureLoaded(userId);
    await delay(220);
    const existing = tasks.find((item) => item.id === taskId);
    if (!existing) {
      throw new TaskException('not-found', 'Task not found.');
    }
    const now = new Date().toISOString();
    const isCompleted = changes.isCompleted ?? existing.isCompleted;
    const updated: Task = {
      ...existing,
      ...changes,
      isCompleted,
      completedAt:
        isCompleted === existing.isCompleted
          ? existing.completedAt
          : isCompleted
            ? now
            : null,
      updatedAt: now,
    };
    await this.commit(
      userId,
      tasks.map((item) => (item.id === taskId ? updated : item)),
    );
    return updated;
  }

  async setCompleted(
    userId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<Task> {
    return this.updateTask(userId, taskId, { isCompleted });
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    const tasks = await this.ensureLoaded(userId);
    await delay(200);
    if (!tasks.some((item) => item.id === taskId)) {
      throw new TaskException('not-found', 'Task not found.');
    }
    await this.commit(
      userId,
      tasks.filter((item) => item.id !== taskId),
    );
  }

  /** Demo-only helper used by Profile → “Reset demo data”. */
  async reset(userId: string): Promise<Task[]> {
    await delay(300);
    const tasks = buildSeedTasks(userId, new Date());
    this.cache.delete(userId);
    this.loading.delete(userId);
    await this.commit(userId, tasks);
    return tasks;
  }

  private async ensureLoaded(userId: string): Promise<Task[]> {
    const cached = this.cache.get(userId);
    if (cached) return cached;
    const pending = this.loading.get(userId);
    if (pending) return pending;

    const promise = (async () => {
      await delay(180);
      const stored = await this.store.get<Task[]>(tasksKey(userId));
      const tasks = stored ?? buildSeedTasks(userId, new Date());
      if (!stored) {
        await this.store.set(tasksKey(userId), tasks);
      }
      this.cache.set(userId, tasks);
      this.loading.delete(userId);
      return tasks;
    })();

    this.loading.set(userId, promise);
    return promise;
  }

  private async commit(userId: string, tasks: Task[]): Promise<void> {
    this.cache.set(userId, tasks);
    await this.store.set(tasksKey(userId), tasks);
    if (this.activeUser === userId) {
      this.subject.next(tasks);
    }
  }
}
