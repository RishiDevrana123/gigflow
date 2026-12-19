import { z } from 'zod';
import { isValidDateKey } from '@/core/utils/date';
import type { Priority, TaskDraft } from '../entities/Task';

export type TaskField = 'title' | 'description' | 'dueDate' | 'priority';
export type TaskFieldErrors = Partial<Record<TaskField, string>>;

export const taskDraftSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Give your task a title (at least 3 characters)')
    .max(80, 'Keep the title under 80 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Keep the description under 500 characters')
    .default(''),
  dueDate: z
    .string()
    .refine(isValidDateKey, 'Choose a valid due date'),
  priority: z.enum(['low', 'medium', 'high'], {
    message: 'Choose a priority',
  }),
});

export type ValidationResult =
  | { readonly success: true; readonly data: TaskDraft }
  | { readonly success: false; readonly errors: TaskFieldErrors };

export function validateTaskDraft(input: unknown): ValidationResult {
  const parsed = taskDraftSchema.safeParse(input);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }
  const errors: TaskFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !errors[key as TaskField]) {
      errors[key as TaskField] = issue.message;
    }
  }
  return { success: false, errors };
}

export const isPriority = (value: unknown): value is Priority =>
  value === 'low' || value === 'medium' || value === 'high';
