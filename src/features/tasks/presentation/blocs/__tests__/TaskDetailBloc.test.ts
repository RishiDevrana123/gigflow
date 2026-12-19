import type { AppFailure } from '@/core/errors/failure';
import { fail, ok, type Result } from '@/core/utils/result';
import type { Task } from '../../../domain/entities/Task';
import type { TaskRepository } from '../../../domain/repositories/TaskRepository';
import {
  DeleteTask,
  GetTask,
  SetTaskCompleted,
} from '../../../domain/usecases/taskUseCases';
import {
  TaskDetailBloc,
  TaskDetailDeleteRequested,
  TaskDetailNoticeConsumed,
  TaskDetailReloadRequested,
  TaskDetailRetryRequested,
  TaskDetailStarted,
  TaskDetailToggleRequested,
} from '../TaskDetailBloc';

const USER_ID = 'user-1';
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const task: Task = {
  id: 'task-1',
  userId: USER_ID,
  title: 'Deliver grocery order',
  description: 'Drop at Palm Residency',
  dueDate: '2026-12-19',
  priority: 'high',
  isCompleted: false,
  createdAt: '2026-12-17T09:00:00.000Z',
  updatedAt: '2026-12-18T09:00:00.000Z',
  completedAt: null,
};

const unused = async (): Promise<never> => {
  throw new Error('Not part of this test');
};

function createHarness() {
  let current: Task | null = task;
  let getFailure: AppFailure | null = null;
  let toggleFailure: AppFailure | null = null;
  let deleteFailure: AppFailure | null = null;
  let completion = 0;
  let deleted = 0;

  const repository: TaskRepository = {
    watchTasks: () => ({ subscribe: () => () => undefined }),
    async getTask(): Promise<Result<Task>> {
      if (getFailure) return fail(getFailure);
      return current ? ok(current) : fail({ code: 'not-found', message: 'Task not found.' });
    },
    createTask: () => unused(),
    updateTask: () => unused(),
    async setCompleted(_userId, _taskId, isCompleted) {
      completion += 1;
      if (toggleFailure) return fail(toggleFailure);
      if (!current) return fail({ code: 'not-found', message: 'Task not found.' });
      current = {
        ...current,
        isCompleted,
        completedAt: isCompleted ? '2026-12-19T10:00:00.000Z' : null,
      };
      return ok(current);
    },
    async deleteTask() {
      deleted += 1;
      if (deleteFailure) return fail(deleteFailure);
      current = null;
      return ok(undefined);
    },
  };

  const bloc = new TaskDetailBloc(USER_ID, {
    getTask: new GetTask(repository),
    setCompleted: new SetTaskCompleted(repository),
    deleteTask: new DeleteTask(repository),
  });

  return {
    bloc,
    setTask: (next: Task | null) => {
      current = next;
    },
    getCalls: () => completion + deleted,
    completions: () => completion,
    setGetFailure: (failure: AppFailure | null) => {
      getFailure = failure;
    },
    setToggleFailure: (failure: AppFailure | null) => {
      toggleFailure = failure;
    },
    setDeleteFailure: (failure: AppFailure | null) => {
      deleteFailure = failure;
    },
  };
}

const started = async (harness: ReturnType<typeof createHarness>) => {
  harness.bloc.add(new TaskDetailStarted('task-1'));
  await flush();
  await flush();
};

describe('TaskDetailBloc', () => {
  it('loads a task when started and ignores duplicate starts', async () => {
    const harness = createHarness();
    expect(harness.bloc.state.status).toBe('loading');

    await started(harness);

    expect(harness.bloc.state).toMatchObject({
      status: 'ready',
      task,
      error: null,
      isUpdating: false,
      isDeleting: false,
    });

    harness.setTask({ ...task, title: 'Changed elsewhere' });
    harness.bloc.add(new TaskDetailStarted('task-2'));
    await flush();
    expect(harness.bloc.state.task?.title).toBe('Deliver grocery order');
  });

  it('distinguishes a missing task from a load error, then retries', async () => {
    const harness = createHarness();
    harness.setGetFailure({ code: 'unavailable', message: 'Service unavailable.' });

    await started(harness);
    expect(harness.bloc.state.status).toBe('error');
    expect(harness.bloc.state.error).toBe('Service unavailable.');

    harness.setGetFailure({ code: 'not-found', message: 'Task not found.' });
    harness.bloc.add(new TaskDetailRetryRequested());
    await flush();
    await flush();
    expect(harness.bloc.state.status).toBe('not-found');

    harness.setGetFailure(null);
    harness.bloc.add(new TaskDetailRetryRequested());
    await flush();
    await flush();
    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.task?.id).toBe('task-1');
  });

  it('toggles completion optimistically and confirms the update', async () => {
    const harness = createHarness();
    await started(harness);

    harness.bloc.add(new TaskDetailToggleRequested());
    expect(harness.bloc.state.isUpdating).toBe(true);
    expect(harness.bloc.state.task?.isCompleted).toBe(true);

    await flush();
    await flush();
    expect(harness.completions()).toBe(1);
    expect(harness.bloc.state.isUpdating).toBe(false);
    expect(harness.bloc.state.task?.completedAt).toBe('2026-12-19T10:00:00.000Z');
  });

  it('reverts an optimistic toggle and reports the failure', async () => {
    const harness = createHarness();
    await started(harness);
    harness.setToggleFailure({
      code: 'network',
      message: 'Couldn’t reach the server. Check your connection and retry.',
    });

    harness.bloc.add(new TaskDetailToggleRequested());
    await flush();
    await flush();

    expect(harness.bloc.state.task?.isCompleted).toBe(false);
    expect(harness.bloc.state.task?.completedAt).toBeNull();
    expect(harness.bloc.state.isUpdating).toBe(false);
    expect(harness.bloc.state.notice).toMatchObject({
      kind: 'error',
      message: 'Couldn’t reach the server. Check your connection and retry.',
    });

    harness.bloc.add(new TaskDetailNoticeConsumed());
    await flush();
    expect(harness.bloc.state.notice).toBeNull();
  });

  it('silently reloads the task when asked', async () => {
    const harness = createHarness();
    await started(harness);

    harness.setTask({ ...task, title: 'Return faulty power bank', priority: 'low' });
    harness.bloc.add(new TaskDetailReloadRequested());
    await flush();
    await flush();

    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.task?.title).toBe('Return faulty power bank');
    expect(harness.bloc.state.task?.priority).toBe('low');
  });

  it('keeps the current task when a reload fails', async () => {
    const harness = createHarness();
    await started(harness);

    harness.setGetFailure({ code: 'network', message: 'offline' });
    harness.bloc.add(new TaskDetailReloadRequested());
    await flush();
    await flush();

    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.task?.title).toBe(task.title);
  });

  it('deletes the task and moves to the deleted state', async () => {
    const harness = createHarness();
    await started(harness);

    harness.bloc.add(new TaskDetailDeleteRequested());
    expect(harness.bloc.state.isDeleting).toBe(true);
    await flush();
    await flush();

    expect(harness.bloc.state).toMatchObject({
      status: 'deleted',
      task: null,
      isDeleting: false,
    });
  });

  it('keeps the task and reports the failure when deletion fails', async () => {
    const harness = createHarness();
    await started(harness);
    harness.setDeleteFailure({
      code: 'permission-denied',
      message: 'You don’t have permission to change this task.',
    });

    harness.bloc.add(new TaskDetailDeleteRequested());
    await flush();
    await flush();

    expect(harness.bloc.state.status).toBe('ready');
    expect(harness.bloc.state.task?.id).toBe('task-1');
    expect(harness.bloc.state.isDeleting).toBe(false);
    expect(harness.bloc.state.notice).toMatchObject({
      kind: 'error',
      message: 'You don’t have permission to change this task.',
    });
  });
});
