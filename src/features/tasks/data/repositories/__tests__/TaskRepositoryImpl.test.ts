import { BehaviorSubject, type Observable } from '@/core/utils/observable';
import type { Task, TaskChanges, TaskDraft } from '../../../domain/entities/Task';
import { TaskException, type TaskDataSource } from '../../datasources/TaskDataSource';
import { TaskRepositoryImpl } from '../TaskRepositoryImpl';

const task: Task = {
  id: 'task-1',
  userId: 'user-1',
  title: 'Deliver grocery order',
  description: 'Drop at Palm Residency',
  dueDate: '2026-12-19',
  priority: 'high',
  isCompleted: false,
  createdAt: '2026-12-17T09:00:00.000Z',
  updatedAt: '2026-12-18T09:00:00.000Z',
  completedAt: null,
};

const draft: TaskDraft = {
  title: 'Buy a new helmet',
  description: '',
  dueDate: '2026-12-22',
  priority: 'medium',
};

const boom = (code: string, message: string) => {
  throw new TaskException(code as TaskException['code'], message);
};

const createRepository = (overrides: Partial<TaskDataSource> = {}) => {
  const subject = new BehaviorSubject<Task[]>([task]);
  const dataSource: TaskDataSource = {
    watchTasks: (): Observable<Task[]> => subject,
    getTask: async () => task,
    createTask: async () => task,
    updateTask: async () => task,
    setCompleted: async () => task,
    deleteTask: async () => undefined,
    ...overrides,
  };
  return { repository: new TaskRepositoryImpl(dataSource), subject };
};

describe('TaskRepositoryImpl', () => {
  it('streams tasks straight from the data source', () => {
    const { repository, subject } = createRepository();
    const seen: Task[][] = [];
    repository.watchTasks('user-1').subscribe({ next: (tasks) => seen.push(tasks) });

    expect(seen).toEqual([[task]]);
    subject.next([task, { ...task, id: 'task-2' }]);
    expect(seen.at(-1)).toHaveLength(2);
  });

  it('wraps successful operations in Ok results', async () => {
    const calls: unknown[] = [];
    const { repository } = createRepository({
      getTask: async (userId, taskId) => {
        calls.push(['get', userId, taskId]);
        return task;
      },
      createTask: async (userId, value) => {
        calls.push(['create', userId, value]);
        return { ...task, ...value, id: 'created' };
      },
      updateTask: async (userId, taskId, changes) => {
        calls.push(['update', userId, taskId, changes]);
        return { ...task, ...changes };
      },
      setCompleted: async (userId, taskId, isCompleted) => {
        calls.push(['toggle', userId, taskId, isCompleted]);
        return { ...task, isCompleted };
      },
      deleteTask: async (userId, taskId) => {
        calls.push(['delete', userId, taskId]);
      },
    });

    await expect(repository.getTask('user-1', 'task-1')).resolves.toEqual({
      ok: true,
      value: task,
    });

    const created = await repository.createTask('user-1', draft);
    expect(created).toEqual({ ok: true, value: { ...task, ...draft, id: 'created' } });

    const changes: TaskChanges = { title: 'Updated', priority: 'low' };
    await expect(repository.updateTask('user-1', 'task-1', changes)).resolves.toEqual({
      ok: true,
      value: { ...task, ...changes },
    });

    await expect(repository.setCompleted('user-1', 'task-1', true)).resolves.toEqual({
      ok: true,
      value: { ...task, isCompleted: true },
    });

    await expect(repository.deleteTask('user-1', 'task-1')).resolves.toEqual({
      ok: true,
      value: undefined,
    });

    expect(calls).toEqual([
      ['get', 'user-1', 'task-1'],
      ['create', 'user-1', draft],
      ['update', 'user-1', 'task-1', changes],
      ['toggle', 'user-1', 'task-1', true],
      ['delete', 'user-1', 'task-1'],
    ]);
  });

  it('maps data source errors into readable failures for every operation', async () => {
    const failing = (code: string) =>
      createRepository({
        getTask: async () => boom(code, 'raw'),
        createTask: async () => boom(code, 'raw'),
        updateTask: async () => boom(code, 'raw'),
        setCompleted: async () => boom(code, 'raw'),
        deleteTask: async () => boom(code, 'raw'),
      }).repository;

    const network = failing('network');
    const expectedNetwork = {
      ok: false,
      failure: {
        code: 'network',
        message: 'Couldn’t reach the server. Check your connection and retry.',
      },
    };

    await expect(network.getTask('user-1', 'task-1')).resolves.toEqual(expectedNetwork);
    await expect(network.createTask('user-1', draft)).resolves.toEqual(expectedNetwork);
    await expect(network.updateTask('user-1', 'task-1', { title: 'x' })).resolves.toEqual(
      expectedNetwork,
    );
    await expect(network.setCompleted('user-1', 'task-1', true)).resolves.toEqual(
      expectedNetwork,
    );
    await expect(network.deleteTask('user-1', 'task-1')).resolves.toEqual(expectedNetwork);

    const missing = failing('not-found');
    await expect(missing.getTask('user-1', 'gone')).resolves.toEqual({
      ok: false,
      failure: {
        code: 'not-found',
        message: 'This task no longer exists. It may have been deleted.',
      },
    });
    await expect(missing.deleteTask('user-1', 'gone')).resolves.toMatchObject({
      ok: false,
      failure: { code: 'not-found' },
    });
  });
});
