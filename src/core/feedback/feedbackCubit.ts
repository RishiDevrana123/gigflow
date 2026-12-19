import { Cubit } from '@/core/bloc/cubit';

export type FeedbackKind = 'success' | 'error' | 'info';

export interface FeedbackMessage {
  readonly id: number;
  readonly message: string;
  readonly kind: FeedbackKind;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

/**
 * App-wide snackbar channel. Screens never own transient messages, which keeps
 * navigation and async flows simple.
 */
export class FeedbackCubit extends Cubit<FeedbackMessage | null> {
  private sequence = 0;

  constructor() {
    super(null);
  }

  show(
    message: string,
    kind: FeedbackKind = 'info',
    actionLabel?: string,
    onAction?: () => void,
  ): void {
    this.sequence += 1;
    this.setState({
      id: this.sequence,
      message,
      kind,
      actionLabel,
      ...(onAction ? { onAction } : {}),
    });
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  dismiss(): void {
    this.setState(null);
  }
}
