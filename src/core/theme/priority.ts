import { priorityPalette } from './tokens';

export type PriorityKey = 'low' | 'medium' | 'high';

export interface PriorityColors {
  readonly color: string;
  readonly foreground: string;
  readonly background: string;
  readonly label: string;
}

export function priorityColors(
  priority: PriorityKey,
  isDark: boolean,
): PriorityColors {
  const entry = priorityPalette[priority];
  return {
    color: entry.color,
    foreground: isDark ? entry.darkForeground : entry.foreground,
    background: isDark ? entry.darkBackground : entry.background,
    label: entry.label,
  };
}
