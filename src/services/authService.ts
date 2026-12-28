import type { User, UserRole } from '@/types';
import { DEMO_USERS } from '@/data/mockData';

/**
 * DEMO authentication only. Accounts are held in localStorage and exist purely
 * to demonstrate the citizen and authority experiences. Replace this module
 * with Supabase Auth for production; the interface is designed to match.
 */
const STORAGE_KEY = 'civiclens.auth.user';

export interface DemoCredentials {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const readStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

const storeUser = (user: User | null) => {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage unavailable; session stays in memory only
  }
};

export const authService = {
  async login({ email }: DemoCredentials): Promise<User> {
    await wait(700);
    const match = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!match) {
      throw new Error('No account found with that email. Try the demo accounts listed below.');
    }
    if (match.accountStatus === 'suspended') {
      throw new Error('This account is suspended. Contact the platform administrator.');
    }
    storeUser(match);
    return match;
  },

  async demoLogin(role: UserRole): Promise<User> {
    await wait(500);
    const user = DEMO_USERS.find((u) => u.role === role && u.accountStatus === 'active')!;
    storeUser(user);
    return user;
  },

  async signup({ name, email }: SignupPayload): Promise<User> {
    await wait(800);
    const existing = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      throw new Error('An account with this email already exists in the demo dataset.');
    }
    const user: User = {
      id: `u-demo-${Date.now().toString(36)}`,
      name: name.trim(),
      email: email.trim(),
      role: 'citizen',
      avatar: name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
      createdAt: new Date().toISOString(),
      accountStatus: 'active',
    };
    storeUser(user);
    return user;
  },

  async logout(): Promise<void> {
    await wait(200);
    storeUser(null);
  },

  getCurrentUser(): User | null {
    return readStoredUser();
  },

  async updateProfile(userId: string, updates: Partial<Pick<User, 'name' | 'email'>>): Promise<User> {
    await wait(500);
    const current = readStoredUser();
    if (!current || current.id !== userId) throw new Error('Not signed in.');
    const updated: User = { ...current, ...updates, avatar: updates.name ? updates.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() : current.avatar };
    storeUser(updated);
    return updated;
  },

  demoAccounts: [
    { label: 'Citizen', email: 'citizen@civiclens.demo', role: 'citizen' as UserRole },
    { label: 'Administrator', email: 'admin@civiclens.demo', role: 'authority' as UserRole },
  ],
};
