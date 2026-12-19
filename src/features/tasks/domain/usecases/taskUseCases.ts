import type { Observable } from '@/core/utils/observable';
import type { Result } from '@/core/utils/result';
import type { Task, TaskChanges, TaskDraft } from '../entities/Task';
import type { TaskRepository } from '../repositories/TaskRepository';

export class WatchTasks {
  constructor(private readonly repository: TaskRepository) {}

  execute(userId: string): Observable<Task[]> {
    return this.repository.watchTasks(userId);
  }
}

export class GetTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(userId: string, taskId: string): Promise<Result<Task>> {
    return this.repository.getTask(userId, taskId);
  }
}

export class CreateTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(userId: string, draft: TaskDraft): Promise<Result<Task>> {
    return this.repository.createTask(userId, draft);
  }
}

export class UpdateTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(
    userId: string,
    taskId: string,
    changes: TaskChanges,
  ): Promise<Result<Task>> {
    return this.repository.updateTask(userId, taskId, changes);
  }
}

export class DeleteTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(userId: string, taskId: string): Promise<Result<void>> {
    return this.repository.deleteTask(userId, taskId);
  }
}

export class SetTaskCompleted {
  constructor(private readonly repository: TaskRepository) {}

  execute(
    userId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<Result<Task>> {
    return this.repository.setCompleted(userId, taskId, isCompleted);
  }
}
