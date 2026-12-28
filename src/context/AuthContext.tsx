import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@/types';
import { authService } from '@/services/authService';
import type { SignupResult } from '@/services/authService';
import { supabase } from '@/lib/supabase';

interface AuthContextValue {
  user: User | null;
  /** True once the initial session check has completed. Prevents incorrect redirects. */
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<SignupResult>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<Pick<User, 'name' | 'email'>>) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    // 1. Restore any persisted session on first load.
    authService
      .getSessionUser()
      .then((restored) => {
        if (active) setUser(restored);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    // 2. Stay in sync with Supabase auth events (sign in/out, token refresh).
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Defer the async work so it runs outside the Supabase auth lock.
      setTimeout(async () => {
        if (!active) return;
        if (event === 'SIGNED_OUT' || !session?.user) {
          setUser(null);
          return;
        }
        const resolved = await authService.resolveUser(session.user);
        if (active) setUser(resolved);
      }, 0);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: async (email, password) => {
        const u = await authService.login({ email, password });
        setUser(u);
        return u;
      },
      signup: async (name, email, password) => {
        const result = await authService.signup({ name, email, password });
        if (result.user) setUser(result.user);
        return result;
      },
      logout: async () => {
        await authService.logout();
        setUser(null);
      },
      updateUser: async (updates) => {
        if (!user) throw new Error('Not signed in');
        const u = await authService.updateProfile(user.id, updates);
        setUser(u);
        return u;
      },
    }),
    [user, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
