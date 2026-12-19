import { Bloc } from '@/core/bloc/bloc';
import type { SendPasswordReset } from '../../domain/usecases/authUseCases';
import { validateEmail } from '../../domain/validation/authValidation';

export interface ForgotPasswordState {
  readonly email: string;
  readonly error: string | null;
  readonly isSubmitting: boolean;
  readonly isSent: boolean;
}

export class ForgotEmailChanged {
  constructor(readonly value: string) {}
}
export class ForgotPasswordSubmitted {}
export class ForgotPasswordEditRequested {}

export type ForgotPasswordEvent =
  | ForgotEmailChanged
  | ForgotPasswordSubmitted
  | ForgotPasswordEditRequested;

const initialState: ForgotPasswordState = {
  email: '',
  error: null,
  isSubmitting: false,
  isSent: false,
};

export class ForgotPasswordBloc extends Bloc<
  ForgotPasswordEvent,
  ForgotPasswordState
> {
  constructor(private readonly sendPasswordReset: SendPasswordReset) {
    super(initialState);

    this.on(ForgotEmailChanged, (event, emit) => {
      emit({ ...this.state, email: event.value, error: null });
    });

    this.on(ForgotPasswordEditRequested, (_event, emit) => {
      emit({ ...this.state, isSent: false, error: null });
    });

    this.on(ForgotPasswordSubmitted, async (_event, emit) => {
      if (this.state.isSubmitting) return;

      const errors = validateEmail(this.state.email);
      if (errors.email) {
        emit({ ...this.state, error: errors.email });
        return;
      }

      emit({ ...this.state, error: null, isSubmitting: true });
      try {
        const result = await this.sendPasswordReset.execute(this.state.email);
        emit({
          ...this.state,
          isSubmitting: false,
          isSent: result.ok,
          error: result.ok ? null : result.failure.message,
        });
      } catch {
        emit({
          ...this.state,
          isSubmitting: false,
          error: 'Something went wrong. Please try again.',
        });
      }
    });
  }
}
