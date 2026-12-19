import { EmptyState } from '@/shared/components/EmptyState';

interface TaskEmptyStateProps {
  hasAnyTasks: boolean;
  hasActiveFilters: boolean;
  onCreate: () => void;
  onClearFilters: () => void;
}

export function TaskEmptyState({
  hasAnyTasks,
  hasActiveFilters,
  onCreate,
  onClearFilters,
}: TaskEmptyStateProps) {
  if (hasAnyTasks && hasActiveFilters) {
    return (
      <EmptyState
        icon="filter-variant-remove"
        title="No tasks match"
        message="Nothing fits these filters right now. Try widening your search or clearing a filter."
        actionLabel="Clear filters"
        onAction={onClearFilters}
        compact
      />
    );
  }

  if (hasAnyTasks) {
    return (
      <EmptyState
        icon="check-all"
        title="All clear"
        message="There’s nothing left in this view. Switch filters or add a new task to keep going."
        actionLabel="Add a task"
        onAction={onCreate}
        compact
      />
    );
  }

  return (
    <EmptyState
      icon="clipboard-plus-outline"
      title="No tasks yet"
      message="Add your first delivery, shift or deadline and GigFlow will keep it sorted, prioritised and on time."
      actionLabel="Create your first task"
      onAction={onCreate}
      compact
    />
  );
}
