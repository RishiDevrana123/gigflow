import { AsyncStorageStore } from '@/core/storage/asyncStorageStore';
import { JsonStore } from '@/core/storage/keyValueStore';
import { SettingsRepository } from '@/core/settings/settingsRepository';
import { dataMode, type DataMode } from '@/core/config/env';
import { AuthRepositoryImpl } from '@/features/auth/data/repositories/AuthRepositoryImpl';
import { DemoAuthDataSource } from '@/features/auth/data/datasources/DemoAuthDataSource';
import { FirebaseAuthDataSource } from '@/features/auth/data/datasources/FirebaseAuthDataSource';
import type { AuthDataSource } from '@/features/auth/data/datasources/AuthDataSource';
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository';
import {
  GetCurrentUser,
  ObserveAuthState,
  SendPasswordReset,
  SignIn,
  SignOut,
  SignUp,
} from '@/features/auth/domain/usecases/authUseCases';
import { DemoTaskDataSource } from '@/features/tasks/data/datasources/DemoTaskDataSource';
import { FirebaseTaskDataSource } from '@/features/tasks/data/datasources/FirebaseTaskDataSource';
import type { TaskDataSource } from '@/features/tasks/data/datasources/TaskDataSource';
import { TaskRepositoryImpl } from '@/features/tasks/data/repositories/TaskRepositoryImpl';
import type { TaskRepository } from '@/features/tasks/domain/repositories/TaskRepository';
import {
  CreateTask,
  DeleteTask,
  GetTask,
  SetTaskCompleted,
  UpdateTask,
  WatchTasks,
} from '@/features/tasks/domain/usecases/taskUseCases';

export interface AuthUseCases {
  readonly signIn: SignIn;
  readonly signUp: SignUp;
  readonly signOut: SignOut;
  readonly sendPasswordReset: SendPasswordReset;
  readonly observeAuthState: ObserveAuthState;
  readonly getCurrentUser: GetCurrentUser;
}

export interface TaskUseCases {
  readonly watchTasks: WatchTasks;
  readonly getTask: GetTask;
  readonly createTask: CreateTask;
  readonly updateTask: UpdateTask;
  readonly deleteTask: DeleteTask;
  readonly setCompleted: SetTaskCompleted;
}

export interface AppDependencies {
  readonly dataMode: DataMode;
  readonly authRepository: AuthRepository;
  readonly taskRepository: TaskRepository;
  readonly auth: AuthUseCases;
  readonly tasks: TaskUseCases;
  readonly settingsRepository: SettingsRepository;
  /** Present only in demo mode; powers Profile → “Reset demo data”. */
  readonly resetDemoData: ((userId: string) => Promise<void>) | null;
}

/**
 * Composition root. This is the only place that knows which concrete data
 * sources back the domain interfaces.
 */
export function createDependencies(): AppDependencies {
  const store = new JsonStore(new AsyncStorageStore());

  let authDataSource: AuthDataSource;
  let taskDataSource: TaskDataSource;
  let demoTaskSource: DemoTaskDataSource | null = null;

  if (dataMode === 'firebase') {
    authDataSource = new FirebaseAuthDataSource();
    taskDataSource = new FirebaseTaskDataSource();
  } else {
    authDataSource = new DemoAuthDataSource(store);
    demoTaskSource = new DemoTaskDataSource(store);
    taskDataSource = demoTaskSource;
  }

  const authRepository: AuthRepository = new AuthRepositoryImpl(authDataSource);
  const taskRepository: TaskRepository = new TaskRepositoryImpl(taskDataSource);

  const demoTaskDataSource = demoTaskSource;

  return {
    dataMode,
    authRepository,
    taskRepository,
    settingsRepository: new SettingsRepository(store),
    auth: {
      signIn: new SignIn(authRepository),
      signUp: new SignUp(authRepository),
      signOut: new SignOut(authRepository),
      sendPasswordReset: new SendPasswordReset(authRepository),
      observeAuthState: new ObserveAuthState(authRepository),
      getCurrentUser: new GetCurrentUser(authRepository),
    },
    tasks: {
      watchTasks: new WatchTasks(taskRepository),
      getTask: new GetTask(taskRepository),
      createTask: new CreateTask(taskRepository),
      updateTask: new UpdateTask(taskRepository),
      deleteTask: new DeleteTask(taskRepository),
      setCompleted: new SetTaskCompleted(taskRepository),
    },
    resetDemoData: demoTaskDataSource
      ? async (userId: string) => {
          await demoTaskDataSource.reset(userId);
        }
      : null,
  };
}
