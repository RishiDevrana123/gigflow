import type { FailureCode } from '@/core/errors/failure';
import type { Observable } from '@/core/utils/observable';
import type { Task, TaskChanges, TaskDraft } from '../../domain/entities/Task';

export class TaskException extends Error {
  constructor(
    readonly code: FailureCode,
    message: string,
  ) {
    super(message);
    this.name = 'TaskException';
  }
}

export interface TaskDataSource {
  watchTasks(userId: string): Observable<Task[]>;
  getTask(userId: string, taskId: string): Promise<Task>;
  createTask(userId: string, draft: TaskDraft): Promise<Task>;
  updateTask(
    userId: string,
    taskId: string,
    changes: TaskChanges,
  ): Promise<Task>;
  setCompleted(
    userId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<Task>;
  deleteTask(userId: string, taskId: string): Promise<void>;
}
