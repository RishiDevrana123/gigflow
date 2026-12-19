import { todayKey } from '@/core/utils/date';
import {
  BehaviorSubject,
  type Observable,
} from '@/core/utils/observable';
import { fail, ok, type Result } from '@/core/utils/result';
import type { Task, TaskChanges, TaskDraft } from '../../../domain/entities/Task';
import type { TaskRepository } from '../../../domain/repositories/TaskRepository';
import {
  CreateTask,
  GetTask,
  UpdateTask,
} from '../../../domain/usecases/taskUseCases';
import {
  TaskFormBloc,
  TaskFormDescriptionChanged,
  TaskFormDueDateChanged,
  TaskFormErrorDismissed,
  TaskFormPriorityChanged,
  TaskFormRetryRequested,
  TaskFormStarted,
  TaskFormSubmitted,
  TaskFormTitleChanged,
} from '../TaskFormBloc';

const USER_ID = 'user-1';
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const existingTask: Task = {
  id: 'task-7',
  userId: USER_ID,
  title: 'Renew bike insurance',
  description: 'Compare two renewal quotes',
  dueDate: '2026-12-26',
  priority: 'high',
  isCompleted: false,
  createdAt: '2026-12-10T09:00:00.000Z',
  updatedAt: '2026-12-10T09:00:00.000Z',
  completedAt: null,
};

const unused = async (): Promise<never> => {
  throw new Error('Not part of this test');
};

function createHarness(overrides: Partial<TaskRepository> = {}) {
  const createCalls: { userId: string; draft: TaskDraft }[] = [];
  const updateCalls: { userId: string; taskId: string; changes: TaskChanges }[] = [];

  const repository: TaskRepository = {
    watchTasks: (): Observable<Task[]> => new BehaviorSubject<Task[]>([]),
    getTask: () => unused(),
    async createTask(userId, draft) {
      createCalls.push({ userId, draft });
      return ok({
        id: 'created-1',
        userId,
        ...draft,
        isCompleted: false,
        createdAt: '2026-12-19T10:00:00.000Z',
        updatedAt: '2026-12-19T10:00:00.000Z',
        completedAt: null,
      });
    },
    async updateTask(userId, taskId, changes) {
      updateCalls.push({ userId, taskId, changes });
      return ok({ ...existingTask, ...changes });
    },
    setCompleted: () => unused(),
    deleteTask: () => unused(),
    ...overrides,
  };

  const bloc = new TaskFormBloc(USER_ID, {
    getTask: new GetTask(repository),
    createTask: new CreateTask(repository),
    updateTask: new UpdateTask(repository),
  });

  return { bloc, createCalls, updateCalls };
}

describe('TaskFormBloc', () => {
  describe('create mode', () => {
    it('prepares an empty form due today with medium priority', async () => {
      const { bloc } = createHarness();
      expect(bloc.state.status).toBe('loading');

      bloc.add(new TaskFormStarted(null));
      await flush();

      expect(bloc.state).toMatchObject({
        status: 'ready',
        mode: 'create',
        taskId: null,
        title: '',
        description: '',
        dueDate: todayKey(),
        priority: 'medium',
        errors: {},
        errorMessage: null,
        savedTask: null,
      });
    });

    it('rejects a blank title and validates before calling the repository', async () => {
      const { bloc, createCalls } = createHarness();
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormTitleChanged('  a '));
      bloc.add(new TaskFormSubmitted());
      await flush();

      expect(bloc.state.status).toBe('ready');
      expect(bloc.state.errors.title).toBe(
        'Give your task a title (at least 3 characters)',
      );
      expect(createCalls).toHaveLength(0);
    });

    it('clears a field error as soon as the user edits that field', async () => {
      const { bloc } = createHarness();
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormSubmitted());
      await flush();
      expect(bloc.state.errors.title).toBeDefined();

      bloc.add(new TaskFormTitleChanged('Buy a new helmet'));
      await flush();
      expect(bloc.state.errors.title).toBeUndefined();
    });

    it('creates a task with trimmed, validated values', async () => {
      const { bloc, createCalls } = createHarness();
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormTitleChanged('  Return faulty power bank  '));
      bloc.add(new TaskFormDescriptionChanged('  Keep the invoice receipt  '));
      bloc.add(new TaskFormDueDateChanged('2026-12-22'));
      bloc.add(new TaskFormPriorityChanged('high'));
      bloc.add(new TaskFormSubmitted());
      await flush();

      expect(createCalls).toEqual([
        {
          userId: USER_ID,
          draft: {
            title: 'Return faulty power bank',
            description: 'Keep the invoice receipt',
            dueDate: '2026-12-22',
            priority: 'high',
          },
        },
      ]);
      expect(bloc.state.status).toBe('saved');
      expect(bloc.state.savedTask?.id).toBe('created-1');
      expect(bloc.state.savedTask?.title).toBe('Return faulty power bank');
    });

    it('surfaces a repository failure and lets the user dismiss it', async () => {
      const { bloc } = createHarness({
        createTask: async () =>
          fail({
            code: 'unavailable',
            message: 'The service is temporarily unavailable. Please retry.',
          }),
      });
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormTitleChanged('Buy a new helmet'));
      bloc.add(new TaskFormSubmitted());
      await flush();

      expect(bloc.state.status).toBe('ready');
      expect(bloc.state.errorMessage).toBe(
        'The service is temporarily unavailable. Please retry.',
      );

      bloc.add(new TaskFormErrorDismissed());
      await flush();
      expect(bloc.state.errorMessage).toBeNull();
    });

    it('maps a thrown error to a friendly message', async () => {
      const { bloc } = createHarness({
        createTask: async () => {
          throw new Error('boom');
        },
      });
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormTitleChanged('Buy a new helmet'));
      bloc.add(new TaskFormSubmitted());
      await flush();

      expect(bloc.state.status).toBe('ready');
      expect(bloc.state.errorMessage).toBe('Couldn’t save the task. Please try again.');
    });

    it('ignores duplicate submits while a save is in flight', async () => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      let calls = 0;
      const { bloc } = createHarness({
        createTask: async (userId, draft) => {
          calls += 1;
          await gate;
          return ok({
            id: 'created-1',
            userId,
            ...draft,
            isCompleted: false,
            createdAt: '2026-12-19T10:00:00.000Z',
            updatedAt: '2026-12-19T10:00:00.000Z',
            completedAt: null,
          });
        },
      });
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormTitleChanged('Buy a new helmet'));
      await flush();
      bloc.add(new TaskFormSubmitted());
      await flush();
      expect(bloc.state.status).toBe('saving');

      // A second tap while the save is in flight is queued, then ignored.
      bloc.add(new TaskFormSubmitted());
      release();
      await flush();
      await flush();

      expect(calls).toBe(1);
      expect(bloc.state.status).toBe('saved');
    });
  });

  describe('edit mode', () => {
    it('loads the existing task into the form', async () => {
      const { bloc, createCalls, updateCalls } = createHarness({
        getTask: async () => ok(existingTask),
      });

      bloc.add(new TaskFormStarted('task-7'));
      await flush();

      expect(bloc.state).toMatchObject({
        status: 'ready',
        mode: 'edit',
        taskId: 'task-7',
        title: 'Renew bike insurance',
        description: 'Compare two renewal quotes',
        dueDate: '2026-12-26',
        priority: 'high',
      });
      expect(createCalls).toHaveLength(0);
      expect(updateCalls).toHaveLength(0);
    });

    it('updates the existing task instead of creating a new one', async () => {
      const { bloc, createCalls, updateCalls } = createHarness({
        getTask: async () => ok(existingTask),
      });
      bloc.add(new TaskFormStarted('task-7'));
      await flush();

      bloc.add(new TaskFormPriorityChanged('low'));
      bloc.add(new TaskFormDueDateChanged('2026-12-28'));
      bloc.add(new TaskFormSubmitted());
      await flush();

      expect(createCalls).toHaveLength(0);
      expect(updateCalls).toEqual([
        {
          userId: USER_ID,
          taskId: 'task-7',
          changes: {
            title: 'Renew bike insurance',
            description: 'Compare two renewal quotes',
            dueDate: '2026-12-28',
            priority: 'low',
          },
        },
      ]);
      expect(bloc.state.status).toBe('saved');
      expect(bloc.state.savedTask?.dueDate).toBe('2026-12-28');
    });

    it('shows an error state when the task cannot be loaded, then retries', async () => {
      let attempt = 0;
      const { bloc } = createHarness({
        getTask: async (): Promise<Result<Task>> => {
          attempt += 1;
          return attempt === 1
            ? fail({ code: 'network', message: 'Couldn’t reach the server.' })
            : ok(existingTask);
        },
      });

      bloc.add(new TaskFormStarted('task-7'));
      await flush();
      expect(bloc.state.status).toBe('error');
      expect(bloc.state.errorMessage).toBe('Couldn’t reach the server.');

      bloc.add(new TaskFormRetryRequested());
      await flush();
      await flush();

      expect(bloc.state.status).toBe('ready');
      expect(bloc.state.title).toBe('Renew bike insurance');
      expect(bloc.state.errorMessage).toBeNull();
    });

    it('ignores retry requests in create mode', async () => {
      let getCalls = 0;
      const { bloc } = createHarness({
        getTask: async () => {
          getCalls += 1;
          return ok(existingTask);
        },
      });
      bloc.add(new TaskFormStarted(null));
      await flush();

      bloc.add(new TaskFormRetryRequested());
      await flush();

      expect(getCalls).toBe(0);
      expect(bloc.state.mode).toBe('create');
    });
  });
});
