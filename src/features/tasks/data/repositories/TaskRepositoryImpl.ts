import { fail, ok, type Result } from '@/core/utils/result';
import type { Observable } from '@/core/utils/observable';
import type { Task, TaskChanges, TaskDraft } from '../../domain/entities/Task';
import type { TaskRepository } from '../../domain/repositories/TaskRepository';
import { mapTaskError } from '../mappers/mapTaskError';
import type { TaskDataSource } from '../datasources/TaskDataSource';

export class TaskRepositoryImpl implements TaskRepository {
  constructor(private readonly dataSource: TaskDataSource) {}

  watchTasks(userId: string): Observable<Task[]> {
    return this.dataSource.watchTasks(userId);
  }

  async getTask(userId: string, taskId: string): Promise<Result<Task>> {
    try {
      return ok(await this.dataSource.getTask(userId, taskId));
    } catch (error) {
      return fail(mapTaskError(error));
    }
  }

  async createTask(
    userId: string,
    draft: TaskDraft,
  ): Promise<Result<Task>> {
    try {
      return ok(await this.dataSource.createTask(userId, draft));
    } catch (error) {
      return fail(mapTaskError(error));
    }
  }

  async updateTask(
    userId: string,
    taskId: string,
    changes: TaskChanges,
  ): Promise<Result<Task>> {
    try {
      return ok(await this.dataSource.updateTask(userId, taskId, changes));
    } catch (error) {
      return fail(mapTaskError(error));
    }
  }

  async setCompleted(
    userId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<Result<Task>> {
    try {
      return ok(
        await this.dataSource.setCompleted(userId, taskId, isCompleted),
      );
    } catch (error) {
      return fail(mapTaskError(error));
    }
  }

  async deleteTask(userId: string, taskId: string): Promise<Result<void>> {
    try {
      await this.dataSource.deleteTask(userId, taskId);
      return ok(undefined);
    } catch (error) {
      return fail(mapTaskError(error));
    }
  }
}
