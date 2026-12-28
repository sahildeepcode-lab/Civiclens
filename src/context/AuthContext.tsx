import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@/types';
import { authService } from '@/services/authService';

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  demoLogin: (role: User['role']) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<User>;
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
    setUser(authService.getCurrentUser());
    setReady(true);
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
      demoLogin: async (role) => {
        const u = await authService.demoLogin(role);
        setUser(u);
        return u;
      },
      signup: async (name, email, password) => {
        const u = await authService.signup({ name, email, password });
        setUser(u);
        return u;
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
