import { useLocalSearchParams } from 'expo-router';
import { useBloc, useBlocState } from '@/core/bloc/react';
import { AuthBloc } from '@/features/auth/presentation/blocs/AuthBloc';
import { TaskDetailScreen } from '@/features/tasks/presentation/screens/TaskDetailScreen';

export default function TaskDetailRoute() {
  const auth = useBloc(AuthBloc);
  const { user } = useBlocState(auth);
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const taskId = Array.isArray(params.id) ? params.id[0] : params.id;

  if (!user || !taskId) return null;

  return <TaskDetailScreen userId={user.id} taskId={taskId} />;
}
