import AuthForm from '@/components/AuthForm/AuthForm';

import styles from './SignUpPage.module.css';

export default function SignUpPage() {
  return (
    <main className={styles.mainContent}>
      <AuthForm mode="register" />
    </main>
  );
}
