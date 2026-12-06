'use client';

import { createContext, useContext, useEffect, useState } from 'react';

import { checkSession, getMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

const AuthContext = createContext(true);

type AuthProviderProps = {
  children: React.ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      try {
        const isSessionValid = await checkSession();

        if (cancelled) return;

        if (isSessionValid) {
          const user = await getMe();

          if (cancelled) return;

          useAuthStore.getState().setUser(user);
        } else if (!useAuthStore.getState().isAuthenticated) {
          useAuthStore.getState().clearIsAuthenticated();
        }
      } catch {
        if (!cancelled) {
          useAuthStore.getState().clearIsAuthenticated();
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider value={isLoading}>{children}</AuthContext.Provider>
  );
}

export function useAuthLoading() {
  return useContext(AuthContext);
}
