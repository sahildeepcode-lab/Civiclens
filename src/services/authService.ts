import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { User, UserRole } from '@/types';
import { supabase } from '@/lib/supabase';

/**
 * Real Supabase authentication.
 *
 * The public API mirrors the previous demo service so the existing context,
 * pages and layouts keep working unchanged. All identity data comes from
 * Supabase Auth + the authoritative `public.profiles` table (never from
 * client-provided metadata).
 */

interface ProfileRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  created_at: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface SignupResult {
  /** Present when a session was created immediately (email confirmation disabled). */
  user: User | null;
  /** True when Supabase requires the user to confirm their email before signing in. */
  needsEmailConfirmation: boolean;
}

const initials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  return parts
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

/** Map a Supabase auth user + profile row into the app's `User` shape. */
function mapToUser(authUser: SupabaseUser, profile: ProfileRow | null): User {
  const metaName = typeof authUser.user_metadata?.full_name === 'string' ? authUser.user_metadata.full_name : '';
  const name = profile?.full_name?.trim() || metaName.trim() || authUser.email?.split('@')[0] || 'User';

  // Role is derived ONLY from the authoritative profiles table. Anything else
  // (including metadata) is ignored, so a client can never self-assign admin.
  const role: UserRole = profile?.role === 'admin' ? 'authority' : 'citizen';

  return {
    id: authUser.id,
    name,
    email: profile?.email || authUser.email || '',
    role,
    avatar: initials(name),
    createdAt: profile?.created_at || authUser.created_at || new Date().toISOString(),
    accountStatus: 'active',
  };
}

/**
 * Fetch the user's profile from `public.profiles`. Returns `null` when the row
 * is temporarily unavailable (e.g. not yet created by the trigger); callers
 * fall back to a minimal, least-privilege user.
 */
async function fetchProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as ProfileRow;
}

/** Convert raw Supabase auth errors into user-friendly messages. */
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Incorrect email or password.';
  if (m.includes('email not confirmed')) return 'Please confirm your email address before signing in.';
  if (m.includes('user already registered') || m.includes('already been registered'))
    return 'An account with this email already exists.';
  if (m.includes('password should be at least')) return 'Password is too short. Use at least 8 characters.';
  if (m.includes('unable to validate email') || m.includes('invalid email')) return 'Enter a valid email address.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many attempts. Please wait a moment and try again.';
  return message;
}

export const authService = {
  async login({ email, password }: LoginPayload): Promise<User> {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(friendlyError(error.message));
    if (!data.user) throw new Error('Unable to sign in. Please try again.');

    const profile = await fetchProfile(data.user.id);
    return mapToUser(data.user, profile);
  },

  async signup({ name, email, password }: SignupPayload): Promise<SignupResult> {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // The `on_auth_user_created` DB trigger copies full_name into public.profiles.
      options: { data: { full_name: name.trim() } },
    });
    if (error) throw new Error(friendlyError(error.message));

    // When email confirmation is enabled, signUp returns a user but no session.
    const needsEmailConfirmation = !data.session;

    if (data.user && data.session) {
      const profile = await fetchProfile(data.user.id);
      return { user: mapToUser(data.user, profile), needsEmailConfirmation };
    }
    return { user: null, needsEmailConfirmation };
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  /** Restore the persisted session user on app start. */
  async getSessionUser(): Promise<User | null> {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session?.user) return null;
    const profile = await fetchProfile(session.user.id);
    return mapToUser(session.user, profile);
  },

  /** Resolve a user from a Supabase auth event. */
  async resolveUser(authUser: SupabaseUser): Promise<User> {
    const profile = await fetchProfile(authUser.id);
    return mapToUser(authUser, profile);
  },

  async updateProfile(userId: string, updates: Partial<Pick<User, 'name' | 'email'>>): Promise<User> {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user || authData.user.id !== userId) throw new Error('Not signed in.');

    const patch: { full_name?: string } = {};
    if (updates.name !== undefined) patch.full_name = updates.name;

    if (Object.keys(patch).length > 0) {
      const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
      if (error) throw new Error(friendlyError(error.message));
    }

    const profile = await fetchProfile(userId);
    return mapToUser(authData.user, profile);
  },
};
