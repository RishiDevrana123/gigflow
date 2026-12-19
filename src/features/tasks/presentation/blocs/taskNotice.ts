export type NoticeKind = 'success' | 'error' | 'info';

export interface TaskNotice {
  readonly id: number;
  readonly message: string;
  readonly kind: NoticeKind;
  /** When set, the snackbar offers an Undo action that toggles this task back. */
  readonly undoTaskId?: string;
}

let sequence = 0;

export const createNotice = (
  message: string,
  kind: NoticeKind,
  undoTaskId?: string,
): TaskNotice => {
  sequence += 1;
  return undoTaskId
    ? { id: sequence, message, kind, undoTaskId }
    : { id: sequence, message, kind };
};
