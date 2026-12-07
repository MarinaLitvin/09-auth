'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';

import { register } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

import styles from '@/components/AuthForm/AuthForm.module.css';
import pageStyles from './SignUpPage.module.css';

export default function SignUpPage() {
  const router = useRouter();
  const setUser = useAuthStore(state => state.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const user = await register({ email, password });

      setUser(user);
      router.replace('/profile');
      router.refresh();
    } catch (error) {
      if (isAxiosError(error)) {
        const data = error.response?.data;
        setErrorMessage(
          data?.message ||
            data?.error ||
            'Registration failed. Please try again.'
        );
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={pageStyles.mainContent}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1 className={styles.formTitle}>Sign Up</h1>

        <label className={styles.formGroup}>
          Email
          <input
            className={styles.input}
            type="email"
            name="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className={styles.formGroup}>
          Password
          <input
            className={styles.input}
            type="password"
            name="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            autoComplete="new-password"
            required
          />
        </label>

        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}

        <div className={styles.actions}>
          <button
            className={styles.submitButton}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Please wait...' : 'Sign Up'}
          </button>
        </div>

        <p className={styles.switchLink}>
          Already have an account? <Link href="/sign-in">Sign In</Link>
        </p>
      </form>
    </main>
  );
}
