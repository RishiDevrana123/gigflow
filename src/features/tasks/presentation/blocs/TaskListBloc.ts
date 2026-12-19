import { Bloc } from '@/core/bloc/bloc';
import type { Unsubscribe } from '@/core/utils/observable';
import {
  defaultTaskFilter,
  type Task,
  type TaskFilter,
  type TaskStats,
} from '../../domain/entities/Task';
import { computeTaskStats, selectVisibleTasks } from '../../domain/services/taskQuery';
import type {
  DeleteTask,
  SetTaskCompleted,
  WatchTasks,
} from '../../domain/usecases/taskUseCases';
import { createNotice, type TaskNotice } from './taskNotice';

export type TaskListStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface TaskListState {
  readonly status: TaskListStatus;
  readonly tasks: readonly Task[];
  readonly visibleTasks: readonly Task[];
  readonly stats: TaskStats;
  readonly filter: TaskFilter;
  readonly pendingIds: readonly string[];
  readonly isRefreshing: boolean;
  readonly error: string | null;
  readonly notice: TaskNotice | null;
}

export class TaskListStarted {}
export class TaskListRefreshed {}
export class TaskListReceived {
  constructor(readonly tasks: Task[]) {}
}
export class TaskListStreamFailed {}
export class TaskSearchChanged {
  constructor(readonly query: string) {}
}
export class TaskFilterChanged {
  constructor(readonly changes: Partial<TaskFilter>) {}
}
export class TaskFiltersCleared {}
export class TaskToggleRequested {
  constructor(readonly task: Task) {}
}
export class TaskDeleteRequested {
  constructor(readonly task: Task) {}
}
export class TaskNoticeConsumed {}

export type TaskListEvent =
  | TaskListStarted
  | TaskListRefreshed
  | TaskListReceived
  | TaskListStreamFailed
  | TaskSearchChanged
  | TaskFilterChanged
  | TaskFiltersCleared
  | TaskToggleRequested
  | TaskDeleteRequested
  | TaskNoticeConsumed;

export interface TaskListDependencies {
  readonly watchTasks: WatchTasks;
  readonly setCompleted: SetTaskCompleted;
  readonly deleteTask: DeleteTask;
}

const emptyStats = computeTaskStats([]);

const initialState: TaskListState = {
  status: 'idle',
  tasks: [],
  visibleTasks: [],
  stats: emptyStats,
  filter: defaultTaskFilter,
  pendingIds: [],
  isRefreshing: false,
  error: null,
  notice: null,
};

const derive = (
  tasks: readonly Task[],
  filter: TaskFilter,
): Pick<TaskListState, 'visibleTasks' | 'stats'> => ({
  visibleTasks: selectVisibleTasks(tasks, filter),
  stats: computeTaskStats(tasks),
});

export class TaskListBloc extends Bloc<TaskListEvent, TaskListState> {
  private subscription: Unsubscribe | null = null;
  private started = false;

  constructor(
    private readonly userId: string,
    private readonly dependencies: TaskListDependencies,
  ) {
    super(initialState);

    this.on(TaskListStarted, (_event, emit) => {
      if (this.started) return;
      this.started = true;
      emit({ ...this.state, status: 'loading', error: null });
      this.startWatching();
    });

    this.on(TaskListRefreshed, (_event, emit) => {
      emit({ ...this.state, isRefreshing: true, error: null });
      this.startWatching();
    });

    this.on(TaskListReceived, (event, emit) => {
      emit({
        ...this.state,
        status: 'ready',
        tasks: event.tasks,
        ...derive(event.tasks, this.state.filter),
        isRefreshing: false,
        error: null,
      });
    });

    this.on(TaskListStreamFailed, (_event, emit) => {
      if (this.state.tasks.length > 0) {
        emit({
          ...this.state,
          isRefreshing: false,
          notice: createNotice(
            'Couldn’t refresh right now. Showing your saved tasks.',
            'error',
          ),
        });
        return;
      }
      emit({
        ...this.state,
        status: 'error',
        isRefreshing: false,
        error: 'We couldn’t load your tasks. Check your connection and retry.',
      });
    });

    this.on(TaskSearchChanged, (event, emit) => {
      const filter = { ...this.state.filter, query: event.query };
      emit({ ...this.state, filter, ...derive(this.state.tasks, filter) });
    });

    this.on(TaskFilterChanged, (event, emit) => {
      const filter = { ...this.state.filter, ...event.changes };
      emit({ ...this.state, filter, ...derive(this.state.tasks, filter) });
    });

    this.on(TaskFiltersCleared, (_event, emit) => {
      const filter = { ...defaultTaskFilter };
      emit({ ...this.state, filter, ...derive(this.state.tasks, filter) });
    });

    this.on(TaskToggleRequested, async (event, emit) => {
      const { task } = event;
      if (this.state.pendingIds.includes(task.id)) return;

      const target = !task.isCompleted;
      const optimistic: Task = {
        ...task,
        isCompleted: target,
        completedAt: target ? new Date().toISOString() : null,
      };
      const optimisticTasks = this.state.tasks.map((item) =>
        item.id === task.id ? optimistic : item,
      );
      emit({
        ...this.state,
        tasks: optimisticTasks,
        ...derive(optimisticTasks, this.state.filter),
        pendingIds: [...this.state.pendingIds, task.id],
      });

      const result = await this.dependencies.setCompleted.execute(
        this.userId,
        task.id,
        target,
      );

      if (!result.ok) {
        const revertedTasks = this.state.tasks.map((item) =>
          item.id === task.id ? task : item,
        );
        emit({
          ...this.state,
          tasks: revertedTasks,
          ...derive(revertedTasks, this.state.filter),
          pendingIds: this.state.pendingIds.filter((id) => id !== task.id),
          notice: createNotice(result.failure.message, 'error'),
        });
        return;
      }

      const confirmedTasks = this.state.tasks.map((item) =>
        item.id === task.id ? result.value : item,
      );
      emit({
        ...this.state,
        tasks: confirmedTasks,
        ...derive(confirmedTasks, this.state.filter),
        pendingIds: this.state.pendingIds.filter((id) => id !== task.id),
        notice:
          target === true
            ? createNotice('Task completed.', 'success', task.id)
            : null,
      });
    });

    this.on(TaskDeleteRequested, async (event, emit) => {
      const { task } = event;
      if (this.state.pendingIds.includes(task.id)) return;

      const remaining = this.state.tasks.filter((item) => item.id !== task.id);
      emit({
        ...this.state,
        tasks: remaining,
        ...derive(remaining, this.state.filter),
        pendingIds: [...this.state.pendingIds, task.id],
      });

      const result = await this.dependencies.deleteTask.execute(
        this.userId,
        task.id,
      );

      if (!result.ok) {
        const restored = this.state.tasks.some((item) => item.id === task.id)
          ? this.state.tasks
          : [...this.state.tasks, task];
        emit({
          ...this.state,
          tasks: restored,
          ...derive(restored, this.state.filter),
          pendingIds: this.state.pendingIds.filter((id) => id !== task.id),
          notice: createNotice(result.failure.message, 'error'),
        });
        return;
      }

      emit({
        ...this.state,
        pendingIds: this.state.pendingIds.filter((id) => id !== task.id),
        notice: createNotice('Task deleted.', 'success'),
      });
    });

    this.on(TaskNoticeConsumed, (_event, emit) => {
      if (this.state.notice === null) return;
      emit({ ...this.state, notice: null });
    });
  }

  private startWatching(): void {
    this.subscription?.();
    this.subscription = this.dependencies.watchTasks
      .execute(this.userId)
      .subscribe({
        next: (tasks) => this.add(new TaskListReceived(tasks)),
        error: () => this.add(new TaskListStreamFailed()),
      });
  }

  override async close(): Promise<void> {
    this.subscription?.();
    this.subscription = null;
    await super.close();
  }
}
