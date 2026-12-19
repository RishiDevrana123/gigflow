import { Bloc } from '@/core/bloc/bloc';
import type { SignUp } from '../../domain/usecases/authUseCases';
import {
  validateSignUp,
  type AuthFieldErrors,
} from '../../domain/validation/authValidation';

export interface SignUpState {
  readonly displayName: string;
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly showPassword: boolean;
  readonly errors: AuthFieldErrors;
  readonly errorMessage: string | null;
  readonly isSubmitting: boolean;
}

export class SignUpNameChanged {
  constructor(readonly value: string) {}
}
export class SignUpEmailChanged {
  constructor(readonly value: string) {}
}
export class SignUpPasswordChanged {
  constructor(readonly value: string) {}
}
export class SignUpConfirmChanged {
  constructor(readonly value: string) {}
}
export class SignUpPasswordVisibilityToggled {}
export class SignUpSubmitted {}

export type SignUpEvent =
  | SignUpNameChanged
  | SignUpEmailChanged
  | SignUpPasswordChanged
  | SignUpConfirmChanged
  | SignUpPasswordVisibilityToggled
  | SignUpSubmitted;

const initialState: SignUpState = {
  displayName: '',
  email: '',
  password: '',
  confirmPassword: '',
  showPassword: false,
  errors: {},
  errorMessage: null,
  isSubmitting: false,
};

const clearErrors = (
  errors: AuthFieldErrors,
  fields: readonly (keyof AuthFieldErrors)[],
): AuthFieldErrors => {
  if (!fields.some((field) => field in errors)) return errors;
  const next = { ...errors };
  for (const field of fields) delete next[field];
  return next;
};

const clearError = (
  errors: AuthFieldErrors,
  field: keyof AuthFieldErrors,
): AuthFieldErrors => clearErrors(errors, [field]);

export class SignUpBloc extends Bloc<SignUpEvent, SignUpState> {
  constructor(private readonly signUp: SignUp) {
    super(initialState);

    this.on(SignUpNameChanged, (event, emit) => {
      emit({
        ...this.state,
        displayName: event.value,
        errors: clearError(this.state.errors, 'displayName'),
        errorMessage: null,
      });
    });

    this.on(SignUpEmailChanged, (event, emit) => {
      emit({
        ...this.state,
        email: event.value,
        errors: clearError(this.state.errors, 'email'),
        errorMessage: null,
      });
    });

    this.on(SignUpPasswordChanged, (event, emit) => {
      emit({
        ...this.state,
        password: event.value,
        // Editing either password field invalidates a previous mismatch error.
        errors: clearErrors(this.state.errors, ['password', 'confirmPassword']),
        errorMessage: null,
      });
    });

    this.on(SignUpConfirmChanged, (event, emit) => {
      emit({
        ...this.state,
        confirmPassword: event.value,
        errors: clearError(this.state.errors, 'confirmPassword'),
        errorMessage: null,
      });
    });

    this.on(SignUpPasswordVisibilityToggled, (_event, emit) => {
      emit({ ...this.state, showPassword: !this.state.showPassword });
    });

    this.on(SignUpSubmitted, async (_event, emit) => {
      if (this.state.isSubmitting) return;

      const validation = validateSignUp({
        displayName: this.state.displayName,
        email: this.state.email,
        password: this.state.password,
        confirmPassword: this.state.confirmPassword,
      });
      if (!validation.success) {
        emit({ ...this.state, errors: validation.errors, errorMessage: null });
        return;
      }

      emit({
        ...this.state,
        errors: {},
        errorMessage: null,
        isSubmitting: true,
      });

      try {
        const result = await this.signUp.execute(
          validation.data.displayName,
          validation.data.email,
          validation.data.password,
        );
        if (result.ok) {
          emit({ ...this.state, isSubmitting: false });
          return;
        }
        emit({
          ...this.state,
          isSubmitting: false,
          errorMessage: result.failure.message,
          errors: result.failure.field
            ? { [result.failure.field]: result.failure.message }
            : {},
        });
      } catch {
        emit({
          ...this.state,
          isSubmitting: false,
          errorMessage: 'Something went wrong. Please try again.',
        });
      }
    });
  }
}
