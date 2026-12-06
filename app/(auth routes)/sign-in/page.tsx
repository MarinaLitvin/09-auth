import AuthForm from '@/components/AuthForm/AuthForm';

import styles from './SignInPage.module.css';

export default function SignInPage() {
  return (
    <main className={styles.mainContent}>
      <AuthForm mode="login" />
    </main>
  );
}
