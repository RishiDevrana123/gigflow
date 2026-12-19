import type { Observable } from '@/core/utils/observable';
import type { Result } from '@/core/utils/result';
import type { Task, TaskChanges, TaskDraft } from '../entities/Task';

export interface TaskRepository {
  watchTasks(userId: string): Observable<Task[]>;
  getTask(userId: string, taskId: string): Promise<Result<Task>>;
  createTask(userId: string, draft: TaskDraft): Promise<Result<Task>>;
  updateTask(
    userId: string,
    taskId: string,
    changes: TaskChanges,
  ): Promise<Result<Task>>;
  setCompleted(
    userId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<Result<Task>>;
  deleteTask(userId: string, taskId: string): Promise<Result<void>>;
}
