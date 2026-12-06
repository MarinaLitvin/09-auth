'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';

import { login, register } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

import css from './AuthForm.module.css';

type AuthFormProps = {
  mode: 'login' | 'register';
};

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const data = error.response?.data;

    if (data && typeof data === 'object') {
      const responseData = data as Record<string, unknown>;

      if (typeof responseData.message === 'string') {
        return responseData.message;
      }

      if (typeof responseData.error === 'string') {
        return responseData.error;
      }

      if (
        responseData.response &&
        typeof responseData.response === 'object' &&
        'message' in responseData.response &&
        typeof responseData.response.message === 'string'
      ) {
        return responseData.response.message;
      }
    }
  }

  return 'Something went wrong. Please try again.';
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const setUser = useAuthStore(state => state.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isLogin = mode === 'login';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const credentials = { email, password };

      const user = isLogin
        ? await login(credentials)
        : await register(credentials);

      setUser(user);

      router.replace('/profile');
      router.refresh();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={css.form} onSubmit={handleSubmit}>
      <h1 className={css.formTitle}>{isLogin ? 'Sign In' : 'Sign Up'}</h1>

      <label className={css.formGroup}>
        Email
        <input
          className={css.input}
          type="email"
          name="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </label>

      <label className={css.formGroup}>
        Password
        <input
          className={css.input}
          type="password"
          name="password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          required
        />
      </label>

      {errorMessage && (
        <p className={css.error} role="alert">
          {errorMessage}
        </p>
      )}

      <div className={css.actions}>
        <button
          className={css.submitButton}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
        </button>
      </div>

      <p className={css.switchLink}>
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <Link href={isLogin ? '/sign-up' : '/sign-in'}>
          {isLogin ? 'Sign Up' : 'Sign In'}
        </Link>
      </p>
    </form>
  );
}
