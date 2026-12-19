import { z } from 'zod';

export type AuthField =
  | 'displayName'
  | 'email'
  | 'password'
  | 'confirmPassword';

export type AuthFieldErrors = Partial<Record<AuthField, string>>;

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .email('Enter a valid email address');

const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use 72 characters or fewer')
  .regex(/[A-Z]/, 'Add at least one uppercase letter')
  .regex(/[a-z]/, 'Add at least one lowercase letter')
  .regex(/[0-9]/, 'Add at least one number');

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const signUpSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, 'Enter your full name')
      .max(50, 'Name is too long'),
    email,
    password,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const emailOnlySchema = z.object({ email });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;

export type ValidationResult<T> =
  | { readonly success: true; readonly data: T }
  | { readonly success: false; readonly errors: AuthFieldErrors };

function toFieldErrors(error: z.ZodError): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !errors[key as AuthField]) {
      errors[key as AuthField] = issue.message;
    }
  }
  return errors;
}

export function validateSignIn(input: unknown): ValidationResult<SignInValues> {
  const parsed = signInSchema.safeParse(input);
  return parsed.success
    ? { success: true, data: parsed.data }
    : { success: false, errors: toFieldErrors(parsed.error) };
}

export function validateSignUp(input: unknown): ValidationResult<SignUpValues> {
  const parsed = signUpSchema.safeParse(input);
  return parsed.success
    ? { success: true, data: parsed.data }
    : { success: false, errors: toFieldErrors(parsed.error) };
}

export function validateEmail(emailValue: string): AuthFieldErrors {
  const parsed = emailOnlySchema.safeParse({ email: emailValue });
  return parsed.success ? {} : toFieldErrors(parsed.error);
}

export interface PasswordStrength {
  readonly score: number;
  readonly label: 'Very weak' | 'Weak' | 'Fair' | 'Strong' | 'Excellent';
}

export function passwordStrength(value: string): PasswordStrength {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  score = Math.min(score, 5);
  const labels = ['Very weak', 'Weak', 'Fair', 'Fair', 'Strong', 'Excellent'] as const;
  return { score, label: labels[score] ?? 'Very weak' };
}
