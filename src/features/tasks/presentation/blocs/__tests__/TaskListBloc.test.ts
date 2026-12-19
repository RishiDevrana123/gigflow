import type { AppFailure } from '@/core/errors/failure';
import {
  BehaviorSubject,
  type Observable,
} from '@/core/utils/observable';
import { fail, ok, type Result } from '@/core/utils/result';
import type { Task, TaskChanges, TaskDraft } from '../../../domain/entities/Task';
import type { TaskRepository } from '../../../domain/repositories/TaskRepository';
import {
  DeleteTask,
  SetTaskCompleted,
  WatchTasks,
} from '../../../domain/usecases/taskUseCases';
import {
  TaskDeleteRequested,
  TaskFilterChanged,
  TaskFiltersCleared,
  TaskListBloc,
  TaskListReceived,
  TaskListRefreshed,
  TaskListStarted,
  TaskListStreamFailed,
  TaskNoticeConsumed,
  TaskSearchChanged,
  TaskToggleRequested,
} from '../TaskListBloc';

const USER_ID = 'user-1';
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const makeTask = (overrides: Partial<Task> & Pick<Task, 'id'>): Task => ({
  userId: USER_ID,
  title: `Task ${overrides.id}`,
  description: '',
  dueDate: '2026-12-20',
  priority: 'medium',
  isCompleted: false,
  createdAt: '2026-12-10T09:00:00.000Z',
  updatedAt: '2026-12-10T09:00:00.000Z',
  completedAt: null,
  ...overrides,
});

const groceries = makeTask({
  id: 'groceries',
  title: 'Deliver grocery order',
  description: 'Drop at Palm Residency',
  dueDate: '2026-12-19',
  priority: 'high',
});
const parcel = makeTask({
  id: 'parcel',
  title: 'Pick up parcel',
  description: 'Amazon hub counter',
  dueDate: '2026-12-21',
  priority: 'low',
});
const paperwork = makeTask({
  id: 'paperwork',
  title: 'Finish onboarding paperwork',
  description: 'Upload documents',
  dueDate: '2026-12-18',
  priority: 'medium',
});

interface HarnessOptions {
  setCompletedFailure?: AppFailure;
  deleteFailure?: AppFailure;
}

function createHarness(options: HarnessOptions = {}) {
  const subject = new BehaviorSubject<Task[]>([]);
  const setCompletedCalls: { userId: string; taskId: string; isCompleted: boolean }[] = [];
  const deleteCalls: { userId: string; taskId: string }[] = [];
  let setCompletedFailure: AppFailure | null = options.setCompletedFailure ?? null;
  let deleteFailure: AppFailure | null = options.deleteFailure ?? null;

  const unused = async (): Promise<never> => {
    throw new Error('Not part of this test');
  };

  const repository: TaskRepository = {
    watchTasks: (): Observable<Task[]> => subject,
    getTask: unused,
    createTask: (_userId: string, _draft: TaskDraft): Promise<Result<Task>> => unused(),
    updateTask: (
      _userId: string,
      _taskId: string,
      _changes: TaskChanges,
    ): Promise<Result<Task>> => unused(),
    async setCompleted(userId, taskId, isCompleted) {
      setCompletedCalls.push({ userId, taskId, isCompleted });
      if (setCompletedFailure) return fail(setCompletedFailure);
      const existing = subject.get().find((task) => task.id === taskId);
      if (!existing) {
        return fail({ code: 'not-found', message: 'This task no longer exists.' });
      }
      const now = new Date().toISOString();
      return ok({
        ...existing,
        isCompleted,
        completedAt: isCompleted ? now : null,
        updatedAt: now,
      });
    },
    async deleteTask(userId, taskId) {
      deleteCalls.push({ userId, taskId });
      if (deleteFailure) return fail(deleteFailure);
      return ok(undefined);
    },
  };

  const bloc = new TaskListBloc(USER_ID, {
    watchTasks: new WatchTasks(repository),
    setCompleted: new SetTaskCompleted(repository),
    deleteTask: new DeleteTask(repository),
  });

  const publish = (tasks: Task[]): void => {
    subject.next(tasks);
  };

  return {
    bloc,
    publish,
    setCompletedCalls,
    deleteCalls,
    failSetCompleted: (failure: AppFailure | null) => {
      setCompletedFailure = failure;
    },
    failDelete: (failure: AppFailure | null) => {
      deleteFailure = failure;
    },
  };
}

const startWith = async (harness: ReturnType<typeof createHarness>, tasks: Task[]) => {
  harness.bloc.add(new TaskListStarted());
  await flush();
  harness.publish(tasks);
  await flush();
  await flush();
};

describe('TaskListBloc', () => {
  it('starts in an idle state', () => {
    const { bloc } = createHarness();
    expect(bloc.state).toMatchObject({
      status: 'idle',
      tasks: [],
      visibleTasks: [],
      pendingIds: [],
      isRefreshing: false,
      error: null,
      notice: null,
    });
    expect(bloc.state.stats.total).toBe(0);
  });

  it('watches tasks once it starts, even if started twice', async () => {
    const harness = createHarness();
    harness.bloc.add(new TaskListStarted());
    await flush();
    expect(harness.bloc.state.status).toBe('ready');

    harness.bloc.add(new TaskListStarted());
    harness.publish([groceries]);
    await flush();
    await flush();

    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.tasks.map((task) => task.id)).toEqual(['groceries']);
  });

  it('derives visible tasks and stats sorted by due date', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel, paperwork]);

    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.visibleTasks.map((task) => task.id)).toEqual([
      'paperwork',
      'groceries',
      'parcel',
    ]);
    expect(harness.bloc.state.stats.total).toBe(3);
  });

  it('applies search, filter and clear without mutating the source list', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel, paperwork]);
    const bloc = harness.bloc;

    bloc.add(new TaskSearchChanged('PARCEL'));
    await flush();
    expect(bloc.state.visibleTasks.map((task) => task.id)).toEqual(['parcel']);
    expect(bloc.state.tasks).toHaveLength(3);

    bloc.add(new TaskFilterChanged({ query: '', priority: 'high', status: 'incomplete' }));
    await flush();
    expect(bloc.state.filter).toEqual({
      query: '',
      priority: 'high',
      status: 'incomplete',
      due: 'all',
    });
    expect(bloc.state.visibleTasks.map((task) => task.id)).toEqual(['groceries']);

    bloc.add(new TaskFiltersCleared());
    await flush();
    expect(bloc.state.filter).toEqual({
      query: '',
      priority: 'all',
      status: 'all',
      due: 'all',
    });
    expect(bloc.state.visibleTasks).toHaveLength(3);
  });

  it('optimistically completes a task and confirms the server copy', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel, paperwork]);

    harness.bloc.add(new TaskToggleRequested(groceries));

    // Optimistic update is visible before the repository resolves.
    expect(harness.bloc.state.pendingIds).toEqual(['groceries']);
    expect(harness.bloc.state.tasks.find((t) => t.id === 'groceries')?.isCompleted).toBe(true);
    expect(harness.bloc.state.stats.completed).toBe(1);

    await flush();
    await flush();

    expect(harness.setCompletedCalls).toEqual([
      { userId: USER_ID, taskId: 'groceries', isCompleted: true },
    ]);
    expect(harness.bloc.state.pendingIds).toEqual([]);
    const updated = harness.bloc.state.tasks.find((t) => t.id === 'groceries');
    expect(updated?.isCompleted).toBe(true);
    expect(updated?.completedAt).not.toBeNull();
    // Completed tasks sink to the bottom of the list.
    expect(harness.bloc.state.visibleTasks.at(-1)?.id).toBe('groceries');
    expect(harness.bloc.state.notice).toMatchObject({
      kind: 'success',
      message: 'Task completed.',
      undoTaskId: 'groceries',
    });
  });

  it('undoes a completion when the task is toggled back', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel]);

    harness.bloc.add(new TaskToggleRequested(groceries));
    await flush();
    await flush();

    const completed = harness.bloc.state.tasks.find(
      (task) => task.id === 'groceries',
    );
    expect(completed?.isCompleted).toBe(true);

    harness.bloc.add(new TaskToggleRequested(completed!));
    await flush();
    await flush();

    expect(harness.setCompletedCalls).toEqual([
      { userId: USER_ID, taskId: 'groceries', isCompleted: true },
      { userId: USER_ID, taskId: 'groceries', isCompleted: false },
    ]);
    const restored = harness.bloc.state.tasks.find(
      (task) => task.id === 'groceries',
    );
    expect(restored?.isCompleted).toBe(false);
    expect(restored?.completedAt).toBeNull();
    expect(harness.bloc.state.pendingIds).toEqual([]);
    expect(harness.bloc.state.notice).toBeNull();
  });

  it('reverts an optimistic completion when the repository fails', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel]);

    harness.failSetCompleted({
      code: 'unavailable',
      message: 'The service is temporarily unavailable. Please retry.',
    });
    harness.bloc.add(new TaskToggleRequested(groceries));
    await flush();
    await flush();

    const reverted = harness.bloc.state.tasks.find((t) => t.id === 'groceries');
    expect(reverted?.isCompleted).toBe(false);
    expect(reverted?.completedAt).toBeNull();
    expect(harness.bloc.state.pendingIds).toEqual([]);
    expect(harness.bloc.state.notice).toMatchObject({
      kind: 'error',
      message: 'The service is temporarily unavailable. Please retry.',
    });

    harness.bloc.add(new TaskNoticeConsumed());
    await flush();
    expect(harness.bloc.state.notice).toBeNull();
  });

  it('optimistically deletes a task and emits a success notice', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel]);

    harness.bloc.add(new TaskDeleteRequested(parcel));
    expect(harness.bloc.state.tasks.map((task) => task.id)).toEqual(['groceries']);
    expect(harness.bloc.state.pendingIds).toEqual(['parcel']);

    await flush();
    await flush();

    expect(harness.deleteCalls).toEqual([{ userId: USER_ID, taskId: 'parcel' }]);
    expect(harness.bloc.state.pendingIds).toEqual([]);
    expect(harness.bloc.state.notice).toMatchObject({
      kind: 'success',
      message: 'Task deleted.',
    });
  });

  it('restores a task when deletion fails', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel]);

    harness.failDelete({
      code: 'permission-denied',
      message: 'You don’t have permission to change this task.',
    });
    harness.bloc.add(new TaskDeleteRequested(groceries));
    await flush();
    await flush();

    expect(harness.bloc.state.tasks.map((task) => task.id).sort()).toEqual([
      'groceries',
      'parcel',
    ]);
    expect(harness.bloc.state.pendingIds).toEqual([]);
    expect(harness.bloc.state.notice).toMatchObject({
      kind: 'error',
      message: 'You don’t have permission to change this task.',
    });
  });

  it('shows an error state when the initial load fails', async () => {
    const harness = createHarness();
    harness.bloc.add(new TaskListStarted());
    await flush();
    harness.bloc.add(new TaskListStreamFailed());
    await flush();

    expect(harness.bloc.state.status).toBe('error');
    expect(harness.bloc.state.error).toMatch(/couldn’t load your tasks/i);
    expect(harness.bloc.state.notice).toBeNull();
  });

  it('keeps saved tasks when a later stream error happens', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries, parcel]);

    harness.bloc.add(new TaskListStreamFailed());
    await flush();

    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.tasks).toHaveLength(2);
    expect(harness.bloc.state.error).toBeNull();
    expect(harness.bloc.state.notice).toMatchObject({ kind: 'error' });
  });

  it('re-subscribes and clears the refreshing flag on refresh', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries]);

    harness.bloc.add(new TaskListRefreshed());
    expect(harness.bloc.state.isRefreshing).toBe(true);
    await flush();

    // Re-subscribing replays the current snapshot and clears the spinner.
    expect(harness.bloc.state.isRefreshing).toBe(false);
    expect(harness.bloc.state.tasks.map((task) => task.id)).toEqual(['groceries']);

    harness.publish([groceries, parcel]);
    await flush();
    expect(harness.bloc.state.tasks).toHaveLength(2);
  });

  it('ignores a received event that does not change the task set shape', async () => {
    const harness = createHarness();
    await startWith(harness, [groceries]);
    harness.bloc.add(new TaskListReceived([]));
    await flush();
    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.tasks).toEqual([]);
    expect(harness.bloc.state.stats.total).toBe(0);
  });
});
