import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getFirebaseFirestore } from '@/core/config/firebase';
import { createObservable, type Observable } from '@/core/utils/observable';
import type {
  Priority,
  Task,
  TaskChanges,
  TaskDraft,
} from '../../domain/entities/Task';
import { isPriority } from '../../domain/validation/taskValidation';
import { TaskException, type TaskDataSource } from './TaskDataSource';

const tasksCollection = (userId: string) =>
  collection(getFirebaseFirestore(), 'users', userId, 'tasks');

const toTask = (id: string, userId: string, data: unknown): Task => {
  const raw = (data ?? {}) as Record<string, unknown>;
  const now = new Date().toISOString();
  const priority: Priority = isPriority(raw.priority) ? raw.priority : 'medium';
  return {
    id,
    userId,
    title: typeof raw.title === 'string' ? raw.title : 'Untitled task',
    description: typeof raw.description === 'string' ? raw.description : '',
    dueDate:
      typeof raw.dueDate === 'string' ? raw.dueDate : now.slice(0, 10),
    priority,
    isCompleted: raw.isCompleted === true,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : null,
  };
};

/** Firestore implementation: `users/{uid}/tasks/{taskId}`. */
export class FirebaseTaskDataSource implements TaskDataSource {
  watchTasks(userId: string): Observable<Task[]> {
    return createObservable<Task[]>((next, error) => {
      const q = query(tasksCollection(userId), orderBy('dueDate', 'asc'));
      return onSnapshot(
        q,
        (snapshot) => {
          next(
            snapshot.docs.map((document) =>
              toTask(document.id, userId, document.data()),
            ),
          );
        },
        (snapshotError) => error(snapshotError),
      );
    });
  }

  async getTask(userId: string, taskId: string): Promise<Task> {
    const snapshot = await getDoc(doc(tasksCollection(userId), taskId));
    if (!snapshot.exists()) {
      throw new TaskException('not-found', 'Task not found.');
    }
    return toTask(snapshot.id, userId, snapshot.data());
  }

  async createTask(userId: string, draft: TaskDraft): Promise<Task> {
    const reference = doc(tasksCollection(userId));
    const now = new Date().toISOString();
    const data = {
      title: draft.title,
      description: draft.description,
      dueDate: draft.dueDate,
      priority: draft.priority,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };
    await setDoc(reference, data);
    return toTask(reference.id, userId, data);
  }

  async updateTask(
    userId: string,
    taskId: string,
    changes: TaskChanges,
  ): Promise<Task> {
    const reference = doc(tasksCollection(userId), taskId);
    const payload: Record<string, unknown> = {
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    delete payload.id;
    delete payload.userId;
    delete payload.createdAt;
    delete payload.completedAt;
    await updateDoc(reference, payload);
    return this.getTask(userId, taskId);
  }

  async setCompleted(
    userId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<Task> {
    const reference = doc(tasksCollection(userId), taskId);
    const now = new Date().toISOString();
    await updateDoc(reference, {
      isCompleted,
      completedAt: isCompleted ? now : null,
      updatedAt: now,
    });
    return this.getTask(userId, taskId);
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    await deleteDoc(doc(tasksCollection(userId), taskId));
  }
}
