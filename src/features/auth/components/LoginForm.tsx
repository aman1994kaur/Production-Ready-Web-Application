import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, FormField, Input } from '@/components/ui';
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
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit((values) => login.mutate(values, { onSuccess }));

  const serverError =
    login.error &&
    (isApiError(login.error) && login.error.status === 401
      ? 'Incorrect email or password.'
      : getErrorMessage(login.error));

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-label="Sign in">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {serverError}
        </div>
      )}
      <FormField label="Email" required error={errors.email?.message}>
        {(a) => <Input {...a} type="email" autoComplete="email" {...register('email')} />}
      </FormField>
      <FormField label="Password" required error={errors.password?.message}>
        {(a) => (
          <Input {...a} type="password" autoComplete="current-password" {...register('password')} />
        )}
      </FormField>
      <Button type="submit" className="w-full" loading={login.isPending}>
        Sign in
      </Button>
    </form>
  );
}
