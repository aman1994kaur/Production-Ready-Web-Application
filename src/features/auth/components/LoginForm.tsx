/**
 * LOGIN FORM
 * ----------
 * Uses react-hook-form to manage the inputs and Zod (loginFormSchema) to validate them.
 *
 *   register('email')   connects an input to the form (value, onChange, ref)
 *   handleSubmit(fn)    validates first, and only calls `fn` if everything is valid
 *   errors.email        the validation message for that field, if any
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, TextField } from '@/components/ui';
import { getErrorMessage, isApiError } from '@/lib/api';
import { useLogin } from '../hooks/useAuth';
import { loginFormSchema, type LoginFormValues } from '../model/types';

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema), // use our Zod rules for validation
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => login.mutate(values, { onSuccess }));

  // Message for errors coming back from the server (wrong password, server down, ...).
  let serverError: string | null = null;
  if (login.error) {
    const wrongPassword = isApiError(login.error) && login.error.status === 401;
    serverError = wrongPassword ? 'Incorrect email or password.' : getErrorMessage(login.error);
  }

  return (
    // noValidate: turn off the browser's own pop-up validation; we show our own messages.
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label="Sign in">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {serverError}
        </div>
      )}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" className="w-full" loading={login.isPending}>
        Sign in
      </Button>
    </form>
  );
}
