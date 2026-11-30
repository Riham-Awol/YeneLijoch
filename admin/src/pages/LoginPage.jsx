import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LogIn } from 'lucide-react';
import { useAuth } from '../auth/useAuth.js';
import { toApiError } from '../services/apiClient.js';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/forms/TextField.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { Logo } from '../components/layout/Logo.jsx';

const schema = z.object({
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
});

export function LoginPage() {
  const { login, expired } = useAuth();
  const [serverError, setServerError] = useState(expired ? 'Your session expired. Please sign in again.' : null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login(values); // RedirectIfAuthenticated then returns to the page that was requested
    } catch (e) {
      setServerError(toApiError(e).message);
    }
  });

  return (
    <div className="flex min-h-full flex-col">
      <div className="tibeb-ribbon" />
      <main className="grid flex-1 place-items-center p-4">
        <div className="w-full max-w-md rounded-card border border-line bg-white p-8 shadow-sm">
          <Logo />
          <h1 className="mt-6 text-2xl font-extrabold">Staff sign in</h1>
          <p className="mt-1 text-ink-muted">For the Little Ethiopia content team only. Parents sign in in the mobile app.</p>
          <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
            <FormAlert>{serverError}</FormAlert>
            <TextField label="Email" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
            <TextField label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
            <Button type="submit" icon={LogIn} loading={isSubmitting} className="w-full">Sign in</Button>
          </form>
        </div>
      </main>
    </div>
  );
}
