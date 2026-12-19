import { MemoryStore } from '@/core/storage/memoryStore';
import { JsonStore } from '@/core/storage/keyValueStore';
import { todayKey } from '@/core/utils/date';
import type { Task } from '../../../domain/entities/Task';
import { TaskRepositoryImpl } from '../../repositories/TaskRepositoryImpl';
import { DemoTaskDataSource } from '../DemoTaskDataSource';

const waitFor = async (
  predicate: () => boolean,
  timeoutMs = 3000,
): Promise<void> => {
  const startedAt = Date.now();
  while (!predicate()) {
    if (Date.now() - startedAt > timeoutMs) {
      throw new Error('Timed out waiting for condition');
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 15));
  }
};

const makeSource = () => {
  const store = new MemoryStore();
  const source = new DemoTaskDataSource(new JsonStore(store));
  const snapshots: Task[][] = [];
  const unsubscribe = source.watchTasks('user-a').subscribe({
    next: (tasks) => snapshots.push(tasks),
  });
  return {
    store,
    source,
    snapshots,
    latest: () => snapshots.at(-1) ?? [],
    unsubscribe,
    ready: () => waitFor(() => snapshots.length > 0),
  };
};

describe('DemoTaskDataSource', () => {
  it('seeds a realistic, due-date-diverse task list for a new user', async () => {
    const harness = makeSource();
    await harness.ready();

    const tasks = harness.latest();
    expect(tasks).toHaveLength(11);
    expect(tasks.every((task) => task.userId === 'user-a')).toBe(true);
    expect(tasks.some((task) => task.priority === 'high')).toBe(true);
    expect(tasks.some((task) => task.priority === 'medium')).toBe(true);
    expect(tasks.some((task) => task.priority === 'low')).toBe(true);
    expect(tasks.some((task) => task.isCompleted)).toBe(true);
    expect(tasks.some((task) => !task.isCompleted)).toBe(true);
    expect(tasks.some((task) => task.dueDate === todayKey())).toBe(true);

    // Completed tasks always carry a completion timestamp.
    for (const task of tasks.filter((item) => item.isCompleted)) {
      expect(task.completedAt).not.toBeNull();
    }
    harness.unsubscribe();
  });

  it('creates, edits, toggles and deletes tasks while streaming every change', async () => {
    const harness = makeSource();
    await harness.ready();
    const { source } = harness;

    const created = await source.createTask('user-a', {
      title: 'Return faulty power bank',
      description: 'Keep the invoice receipt',
      dueDate: '2026-12-22',
      priority: 'high',
    });
    expect(created).toMatchObject({
      userId: 'user-a',
      title: 'Return faulty power bank',
      isCompleted: false,
      completedAt: null,
    });
    await waitFor(() => harness.latest().some((task) => task.id === created.id));

    const edited = await source.updateTask('user-a', created.id, {
      title: 'Return power bank + claim refund',
      priority: 'low',
    });
    expect(edited).toMatchObject({
      title: 'Return power bank + claim refund',
      priority: 'low',
      isCompleted: false,
    });

    const completed = await source.setCompleted('user-a', created.id, true);
    expect(completed.isCompleted).toBe(true);
    expect(completed.completedAt).not.toBeNull();
    await waitFor(
      () => harness.latest().find((task) => task.id === created.id)?.isCompleted === true,
    );

    const reopened = await source.setCompleted('user-a', created.id, false);
    expect(reopened.isCompleted).toBe(false);
    expect(reopened.completedAt).toBeNull();

    await source.deleteTask('user-a', created.id);
    await waitFor(() => !harness.latest().some((task) => task.id === created.id));
    expect(harness.latest()).toHaveLength(11);

    await expect(source.deleteTask('user-a', created.id)).rejects.toMatchObject({
      name: 'TaskException',
      code: 'not-found',
    });
    await expect(source.getTask('user-a', 'missing')).rejects.toMatchObject({
      code: 'not-found',
    });
    harness.unsubscribe();
  });

  it('stops streaming once a subscriber unsubscribes', async () => {
    const harness = makeSource();
    await harness.ready();
    const countAtUnsubscribe = harness.snapshots.length;
    harness.unsubscribe();

    await harness.source.createTask('user-a', {
      title: 'Silent task',
      description: '',
      dueDate: '2026-12-24',
      priority: 'low',
    });
    await new Promise<void>((resolve) => setTimeout(resolve, 80));

    expect(harness.snapshots).toHaveLength(countAtUnsubscribe);
  });

  it('persists tasks across instances and keeps users isolated', async () => {
    const store = new MemoryStore();
    const first = new DemoTaskDataSource(new JsonStore(store));
    const created = await first.createTask('user-a', {
      title: 'Persisted task',
      description: 'Survives a restart',
      dueDate: '2026-12-24',
      priority: 'medium',
    });

    const second = new DemoTaskDataSource(new JsonStore(store));
    const userASnapshots: Task[][] = [];
    const userBSnapshots: Task[][] = [];
    const stopA = second.watchTasks('user-a').subscribe({
      next: (tasks) => userASnapshots.push(tasks),
    });

    // user-b subscribes while user-a is still subscribed on the same instance.
    await waitFor(() => userASnapshots.length > 0);
    expect(userASnapshots.at(-1)).toHaveLength(12);
    expect(userASnapshots.at(-1)?.some((task) => task.id === created.id)).toBe(true);

    stopA();
    const stopB = second.watchTasks('user-b').subscribe({
      next: (tasks) => userBSnapshots.push(tasks),
    });
    await waitFor(() => userBSnapshots.length > 0);
    expect(userBSnapshots.at(-1)).toHaveLength(11);
    expect(userBSnapshots.at(-1)?.every((task) => task.userId === 'user-b')).toBe(true);
    expect(userBSnapshots.at(-1)?.some((task) => task.id === created.id)).toBe(false);
    stopB();
  });

  it('re-seeds the seeded task list on reset', async () => {
    const harness = makeSource();
    await harness.ready();
    const firstTask = harness.latest()[0];
    if (!firstTask) throw new Error('Expected seeded tasks');

    await harness.source.deleteTask('user-a', firstTask.id);
    await waitFor(() => harness.latest().length === 10);

    await harness.source.reset('user-a');
    await waitFor(() => harness.latest().length === 11);
    expect(harness.latest().some((task) => task.id === firstTask.id)).toBe(true);
    harness.unsubscribe();
  });

  it('maps data-source errors through the repository', async () => {
    const harness = makeSource();
    await harness.ready();
    const repository = new TaskRepositoryImpl(harness.source);

    const missing = await repository.getTask('user-a', 'does-not-exist');
    expect(missing).toEqual({
      ok: false,
      failure: {
        code: 'not-found',
        message: 'This task no longer exists. It may have been deleted.',
      },
    });

    const deleted = await repository.deleteTask('user-a', 'does-not-exist');
    expect(deleted.ok).toBe(false);
    harness.unsubscribe();
  });
});
