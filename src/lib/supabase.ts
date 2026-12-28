import { createClient } from '@supabase/supabase-js';

/**
 * Supabase browser client.
 *
 * Credentials are read from Vite environment variables (see `.env.local`):
 *   - VITE_SUPABASE_URL
 *   - VITE_SUPABASE_ANON_KEY
 *
 * This module runs in the browser, so only the public anon/publishable key may
 * ever be used here — never the service-role or secret key.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error('Missing VITE_SUPABASE_URL. Add it to .env.local before starting the app.');
}

if (!supabaseAnonKey) {
  throw new Error('Missing VITE_SUPABASE_ANON_KEY. Add it to .env.local before starting the app.');
}

if (supabaseAnonKey.startsWith('sb_secret_') || supabaseAnonKey.includes('service_role')) {
  throw new Error(
    'Refusing to initialise Supabase: a service-role/secret key must never be used in browser code.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
