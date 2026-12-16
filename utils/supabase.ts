import { createClient } from '@supabase/supabase-js';

// EXPO_PUBLIC_ values are inlined into the app bundle, so only the publishable key goes here.
// Never put the database password or a secret / service-role key in .env.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// null when .env is missing, so screens can show a readable error instead of crashing
export const supabase =
  url && key
    ? createClient(url, key, {
        // The catalogue is read-only and there is no login, so no session needs to be stored
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null;

export const SUPABASE_NOT_CONFIGURED =
  'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY to .env and restart Expo.';
