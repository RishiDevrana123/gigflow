import { useBloc, useBlocState } from '@/core/bloc/react';
import { AuthBloc } from '@/features/auth/presentation/blocs/AuthBloc';
import { TaskListBloc } from '@/features/tasks/presentation/blocs/TaskListBloc';
import { TaskListScreen } from '@/features/tasks/presentation/screens/TaskListScreen';

export default function TasksRoute() {
  const auth = useBloc(AuthBloc);
  const { user } = useBlocState(auth);
  const taskList = useBloc(TaskListBloc);

  if (!user) return null;

  return <TaskListScreen bloc={taskList} user={user} />;
}
