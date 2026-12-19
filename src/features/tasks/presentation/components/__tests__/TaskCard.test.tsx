import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { lightTheme } from '@/core/theme/theme';
import { todayKey } from '@/core/utils/date';
import type { Task } from '../../../domain/entities/Task';
import { TaskCard } from '../TaskCard';

const baseTask: Task = {
  id: 'task-1',
  userId: 'user-1',
  title: 'Deliver grocery order',
  description: 'Drop at 42 Palm Residency.',
  dueDate: todayKey(),
  priority: 'high',
  isCompleted: false,
  createdAt: '2026-12-17T09:00:00.000Z',
  updatedAt: '2026-12-18T09:00:00.000Z',
  completedAt: null,
};

const renderCard = async (overrides: Partial<Task> = {}, pending = false) => {
  const task = { ...baseTask, ...overrides };
  const onPress = jest.fn();
  const onToggle = jest.fn();
  const onMore = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <TaskCard
        task={task}
        pending={pending}
        onPress={onPress}
        onToggle={onToggle}
        onMore={onMore}
      />
    </PaperProvider>,
  );
  return { task, onPress, onToggle, onMore };
};

describe('TaskCard', () => {
  it('shows the task title, description, due date and priority', async () => {
    await renderCard();

    expect(screen.getByText('Deliver grocery order')).toBeOnTheScreen();
    expect(screen.getByText('Drop at 42 Palm Residency.')).toBeOnTheScreen();
    expect(screen.getByText('High')).toBeOnTheScreen();
    expect(screen.getByText('Today')).toBeOnTheScreen();
  });

  it('omits the description row when a task has no notes', async () => {
    await renderCard({ description: '' });

    expect(screen.queryByText('Drop at 42 Palm Residency.')).not.toBeOnTheScreen();
    expect(screen.getByText('Deliver grocery order')).toBeOnTheScreen();
  });

  it('wires open, toggle and more actions to their callbacks', async () => {
    const { task, onPress, onToggle, onMore } = await renderCard();

    await fireEvent.press(screen.getByTestId('task-open-task-1'));
    expect(onPress).toHaveBeenCalledWith(task);

    await fireEvent.press(screen.getByTestId('task-toggle-task-1'));
    expect(onToggle).toHaveBeenCalledWith(task);

    await fireEvent.press(screen.getByTestId('task-more-task-1'));
    expect(onMore).toHaveBeenCalledWith(task);
  });

  it('exposes an accessible checkbox state for incomplete tasks', async () => {
    await renderCard();

    const checkbox = screen.getByTestId('task-toggle-task-1');
    expect(checkbox.props.accessibilityState).toMatchObject({ checked: false });
    expect(screen.getByLabelText('Mark Deliver grocery order as complete')).toBeOnTheScreen();
  });

  it('renders completed tasks with a strike-through and checked state', async () => {
    await renderCard({ isCompleted: true, completedAt: '2026-12-19T09:00:00.000Z' });

    const checkbox = screen.getByTestId('task-toggle-task-1');
    expect(checkbox.props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByLabelText('Mark Deliver grocery order as incomplete')).toBeOnTheScreen();

    const title = screen.getByText('Deliver grocery order');
    expect(title).toHaveStyle({ textDecorationLine: 'line-through' });
  });

  it('ignores interactions while an update is pending', async () => {
    const { onPress, onToggle, onMore } = await renderCard({}, true);

    await fireEvent.press(screen.getByTestId('task-open-task-1'));
    await fireEvent.press(screen.getByTestId('task-toggle-task-1'));
    await fireEvent.press(screen.getByTestId('task-more-task-1'));

    expect(onPress).not.toHaveBeenCalled();
    expect(onToggle).not.toHaveBeenCalled();
    expect(onMore).not.toHaveBeenCalled();
  });
});
