import { Bloc } from '@/core/bloc/bloc';
import type { Task } from '../../domain/entities/Task';
import type {
  DeleteTask,
  GetTask,
  SetTaskCompleted,
} from '../../domain/usecases/taskUseCases';
import { createNotice, type TaskNotice } from './taskNotice';

export type TaskDetailStatus =
  | 'loading'
  | 'ready'
  | 'error'
  | 'not-found'
  | 'deleted';

export interface TaskDetailState {
  readonly status: TaskDetailStatus;
  readonly task: Task | null;
  readonly isUpdating: boolean;
  readonly isDeleting: boolean;
  readonly error: string | null;
  readonly notice: TaskNotice | null;
}

export class TaskDetailStarted {
  constructor(readonly taskId: string) {}
}
export class TaskDetailRetryRequested {}
/** Silently re-fetches the task, e.g. after returning from the edit screen. */
export class TaskDetailReloadRequested {}
export class TaskDetailToggleRequested {}
export class TaskDetailDeleteRequested {}
export class TaskDetailNoticeConsumed {}

export type TaskDetailEvent =
  | TaskDetailStarted
  | TaskDetailRetryRequested
  | TaskDetailReloadRequested
  | TaskDetailToggleRequested
  | TaskDetailDeleteRequested
  | TaskDetailNoticeConsumed;

export interface TaskDetailDependencies {
  readonly getTask: GetTask;
  readonly setCompleted: SetTaskCompleted;
  readonly deleteTask: DeleteTask;
}

const initialState: TaskDetailState = {
  status: 'loading',
  task: null,
  isUpdating: false,
  isDeleting: false,
  error: null,
  notice: null,
};

export class TaskDetailBloc extends Bloc<TaskDetailEvent, TaskDetailState> {
  private taskId: string | null = null;

  constructor(
    private readonly userId: string,
    private readonly dependencies: TaskDetailDependencies,
  ) {
    super(initialState);

    this.on(TaskDetailStarted, async (event, emit) => {
      if (this.taskId !== null) return;
      this.taskId = event.taskId;
      emit({ ...this.state, status: 'loading', error: null });
      await this.load(event.taskId, emit);
    });

    this.on(TaskDetailRetryRequested, async (_event, emit) => {
      if (!this.taskId) return;
      emit({ ...this.state, status: 'loading', error: null });
      await this.load(this.taskId, emit);
    });

    this.on(TaskDetailReloadRequested, async (_event, emit) => {
      if (!this.taskId || this.state.status !== 'ready') return;
      const taskId = this.taskId;
      const result = await this.dependencies.getTask.execute(
        this.userId,
        taskId,
      );
      // If the task disappeared while editing, treat it as deleted on next view.
      if (!result.ok) return;
      emit({ ...this.state, task: result.value });
    });

    this.on(TaskDetailToggleRequested, async (_event, emit) => {
      const task = this.state.task;
      if (!task || this.state.isUpdating) return;

      const target = !task.isCompleted;
      const optimistic: Task = {
        ...task,
        isCompleted: target,
        completedAt: target ? new Date().toISOString() : null,
      };
      emit({ ...this.state, task: optimistic, isUpdating: true });

      const result = await this.dependencies.setCompleted.execute(
        this.userId,
        task.id,
        target,
      );

      if (!result.ok) {
        emit({
          ...this.state,
          task,
          isUpdating: false,
          notice: createNotice(result.failure.message, 'error'),
        });
        return;
      }

      emit({
        ...this.state,
        task: result.value,
        isUpdating: false,
      });
    });

    this.on(TaskDetailDeleteRequested, async (_event, emit) => {
      const task = this.state.task;
      if (!task || this.state.isDeleting) return;

      emit({ ...this.state, isDeleting: true, notice: null });
      const result = await this.dependencies.deleteTask.execute(
        this.userId,
        task.id,
      );

      if (!result.ok) {
        emit({
          ...this.state,
          isDeleting: false,
          notice: createNotice(result.failure.message, 'error'),
        });
        return;
      }

      emit({
        ...this.state,
        status: 'deleted',
        task: null,
        isDeleting: false,
      });
    });

    this.on(TaskDetailNoticeConsumed, (_event, emit) => {
      if (this.state.notice === null) return;
      emit({ ...this.state, notice: null });
    });
  }

  private async load(
    taskId: string,
    emit: (state: TaskDetailState) => void,
  ): Promise<void> {
    try {
      const result = await this.dependencies.getTask.execute(
        this.userId,
        taskId,
      );
      if (!result.ok) {
        emit({
          ...this.state,
          status:
            result.failure.code === 'not-found' ? 'not-found' : 'error',
          error: result.failure.message,
        });
        return;
      }
      emit({
        ...this.state,
        status: 'ready',
        task: result.value,
        error: null,
      });
    } catch {
      emit({
        ...this.state,
        status: 'error',
        error: 'We couldn’t load this task. Please try again.',
      });
    }
  }
}
