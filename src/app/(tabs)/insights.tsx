import { useBloc } from '@/core/bloc/react';
import { TaskListBloc } from '@/features/tasks/presentation/blocs/TaskListBloc';
import { InsightsScreen } from '@/features/tasks/presentation/screens/InsightsScreen';

export default function InsightsRoute() {
  const taskList = useBloc(TaskListBloc);
  return <InsightsScreen bloc={taskList} />;
}
