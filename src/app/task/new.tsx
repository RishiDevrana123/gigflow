import { useBloc, useBlocState } from '@/core/bloc/react';
import { AuthBloc } from '@/features/auth/presentation/blocs/AuthBloc';
import { TaskFormScreen } from '@/features/tasks/presentation/screens/TaskFormScreen';

export default function NewTaskRoute() {
  const auth = useBloc(AuthBloc);
  const { user } = useBlocState(auth);

  if (!user) return null;

  return <TaskFormScreen userId={user.id} taskId={null} />;
}
