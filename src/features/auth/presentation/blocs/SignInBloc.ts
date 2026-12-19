import { Bloc } from '@/core/bloc/bloc';
import { DEMO_CREDENTIALS } from '@/core/config/env';
import type { SignIn } from '../../domain/usecases/authUseCases';
import {
  validateSignIn,
  type AuthFieldErrors,
} from '../../domain/validation/authValidation';

export interface SignInState {
  readonly email: string;
  readonly password: string;
  readonly showPassword: boolean;
  readonly errors: AuthFieldErrors;
  readonly errorMessage: string | null;
  readonly isSubmitting: boolean;
}

export class SignInEmailChanged {
  constructor(readonly value: string) {}
}
export class SignInPasswordChanged {
  constructor(readonly value: string) {}
}
export class SignInPasswordVisibilityToggled {}
export class SignInDemoRequested {}
export class SignInSubmitted {}

export type SignInEvent =
  | SignInEmailChanged
  | SignInPasswordChanged
  | SignInPasswordVisibilityToggled
  | SignInDemoRequested
  | SignInSubmitted;

const initialState: SignInState = {
  email: '',
  password: '',
  showPassword: false,
  errors: {},
  errorMessage: null,
  isSubmitting: false,
};

const withoutError = (
  errors: AuthFieldErrors,
  field: keyof AuthFieldErrors,
): AuthFieldErrors => {
  if (!(field in errors)) return errors;
  const next = { ...errors };
  delete next[field];
  return next;
};

export class SignInBloc extends Bloc<SignInEvent, SignInState> {
  constructor(private readonly signIn: SignIn) {
    super(initialState);

    this.on(SignInEmailChanged, (event, emit) => {
      emit({
        ...this.state,
        email: event.value,
        errors: withoutError(this.state.errors, 'email'),
        errorMessage: null,
      });
    });

    this.on(SignInPasswordChanged, (event, emit) => {
      emit({
        ...this.state,
        password: event.value,
        errors: withoutError(this.state.errors, 'password'),
        errorMessage: null,
      });
    });

    this.on(SignInPasswordVisibilityToggled, (_event, emit) => {
      emit({ ...this.state, showPassword: !this.state.showPassword });
    });

    this.on(SignInDemoRequested, (_event, emit) => {
      emit({
        ...this.state,
        email: DEMO_CREDENTIALS.email,
        password: DEMO_CREDENTIALS.password,
        errors: {},
        errorMessage: null,
      });
      // One tap signs straight into the seeded demo workspace.
      this.add(new SignInSubmitted());
    });

    this.on(SignInSubmitted, async (_event, emit) => {
      if (this.state.isSubmitting) return;

      const validation = validateSignIn({
        email: this.state.email,
        password: this.state.password,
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
        const result = await this.signIn.execute(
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
