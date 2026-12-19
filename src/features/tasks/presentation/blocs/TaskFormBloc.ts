import { Bloc } from '@/core/bloc/bloc';
import { todayKey, type DateKey } from '@/core/utils/date';
import type { Priority, Task } from '../../domain/entities/Task';
import type {
  CreateTask,
  GetTask,
  UpdateTask,
} from '../../domain/usecases/taskUseCases';
import {
  validateTaskDraft,
  type TaskFieldErrors,
} from '../../domain/validation/taskValidation';

export type TaskFormMode = 'create' | 'edit';
export type TaskFormStatus = 'loading' | 'ready' | 'saving' | 'saved' | 'error';

export interface TaskFormState {
  readonly status: TaskFormStatus;
  readonly mode: TaskFormMode;
  readonly taskId: string | null;
  readonly title: string;
  readonly description: string;
  readonly dueDate: DateKey;
  readonly priority: Priority;
  readonly errors: TaskFieldErrors;
  readonly errorMessage: string | null;
  readonly savedTask: Task | null;
}

export class TaskFormStarted {
  constructor(readonly taskId: string | null) {}
}
export class TaskFormTitleChanged {
  constructor(readonly value: string) {}
}
export class TaskFormDescriptionChanged {
  constructor(readonly value: string) {}
}
export class TaskFormDueDateChanged {
  constructor(readonly value: DateKey) {}
}
export class TaskFormPriorityChanged {
  constructor(readonly value: Priority) {}
}
export class TaskFormSubmitted {}
export class TaskFormErrorDismissed {}
export class TaskFormRetryRequested {}

export type TaskFormEvent =
  | TaskFormStarted
  | TaskFormTitleChanged
  | TaskFormDescriptionChanged
  | TaskFormDueDateChanged
  | TaskFormPriorityChanged
  | TaskFormSubmitted
  | TaskFormErrorDismissed
  | TaskFormRetryRequested;

export interface TaskFormDependencies {
  readonly getTask: GetTask;
  readonly createTask: CreateTask;
  readonly updateTask: UpdateTask;
}

const initialState: TaskFormState = {
  status: 'loading',
  mode: 'create',
  taskId: null,
  title: '',
  description: '',
  dueDate: todayKey(),
  priority: 'medium',
  errors: {},
  errorMessage: null,
  savedTask: null,
};

const clearFieldError = (
  errors: TaskFieldErrors,
  field: keyof TaskFieldErrors,
): TaskFieldErrors => {
  if (!(field in errors)) return errors;
  const next = { ...errors };
  delete next[field];
  return next;
};

/** State machine behind both “New task” and “Edit task”. */
export class TaskFormBloc extends Bloc<TaskFormEvent, TaskFormState> {
  private started = false;

  constructor(
    private readonly userId: string,
    private readonly dependencies: TaskFormDependencies,
  ) {
    super(initialState);

    this.on(TaskFormStarted, async (event, emit) => {
      if (this.started) return;
      this.started = true;

      if (!event.taskId) {
        emit({
          ...this.state,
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
        return;
      }

      emit({
        ...this.state,
        status: 'loading',
        mode: 'edit',
        taskId: event.taskId,
        errorMessage: null,
      });

      const result = await this.dependencies.getTask.execute(
        this.userId,
        event.taskId,
      );
      if (!result.ok) {
        emit({
          ...this.state,
          status: 'error',
          errorMessage: result.failure.message,
        });
        return;
      }

      const task = result.value;
      emit({
        ...this.state,
        status: 'ready',
        mode: 'edit',
        taskId: task.id,
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        priority: task.priority,
        errors: {},
        errorMessage: null,
      });
    });

    this.on(TaskFormTitleChanged, (event, emit) => {
      emit({
        ...this.state,
        title: event.value,
        errors: clearFieldError(this.state.errors, 'title'),
        errorMessage: null,
      });
    });

    this.on(TaskFormDescriptionChanged, (event, emit) => {
      emit({
        ...this.state,
        description: event.value,
        errors: clearFieldError(this.state.errors, 'description'),
        errorMessage: null,
      });
    });

    this.on(TaskFormDueDateChanged, (event, emit) => {
      emit({
        ...this.state,
        dueDate: event.value,
        errors: clearFieldError(this.state.errors, 'dueDate'),
        errorMessage: null,
      });
    });

    this.on(TaskFormPriorityChanged, (event, emit) => {
      emit({
        ...this.state,
        priority: event.value,
        errors: clearFieldError(this.state.errors, 'priority'),
        errorMessage: null,
      });
    });

    this.on(TaskFormErrorDismissed, (_event, emit) => {
      if (this.state.errorMessage === null) return;
      emit({ ...this.state, errorMessage: null });
    });

    this.on(TaskFormRetryRequested, () => {
      if (this.state.mode !== 'edit' || !this.state.taskId) return;
      this.started = false;
      this.add(new TaskFormStarted(this.state.taskId));
    });

    this.on(TaskFormSubmitted, async (_event, emit) => {
      if (
        this.state.status === 'saving' ||
        this.state.status === 'loading' ||
        this.state.status === 'saved'
      ) {
        return;
      }

      const validation = validateTaskDraft({
        title: this.state.title,
        description: this.state.description,
        dueDate: this.state.dueDate,
        priority: this.state.priority,
      });

      if (!validation.success) {
        emit({
          ...this.state,
          errors: validation.errors,
          errorMessage: null,
        });
        return;
      }

      emit({
        ...this.state,
        status: 'saving',
        errors: {},
        errorMessage: null,
      });

      try {
        const result =
          this.state.mode === 'edit' && this.state.taskId
            ? await this.dependencies.updateTask.execute(
                this.userId,
                this.state.taskId,
                validation.data,
              )
            : await this.dependencies.createTask.execute(
                this.userId,
                validation.data,
              );

        if (result.ok) {
          emit({
            ...this.state,
            status: 'saved',
            savedTask: result.value,
          });
          return;
        }

        emit({
          ...this.state,
          status: 'ready',
          errorMessage: result.failure.message,
        });
      } catch {
        emit({
          ...this.state,
          status: 'ready',
          errorMessage: 'Couldn’t save the task. Please try again.',
        });
      }
    });
  }
}
