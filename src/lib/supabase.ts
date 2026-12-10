import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'Content-Type': 'application/json',
    },
  },
});

// Add error handling helper
export const handleSupabaseError = (error: unknown) => {
  if (error instanceof Error) {
    return {
      message: error.message,
      details: error.toString(),
      hint: 'Please check your connection and try again',
      code: 'FETCH_ERROR'
    };
  }
  return {
    message: 'An unknown error occurred',
    details: String(error),
    hint: 'Please try again later',
    code: 'UNKNOWN_ERROR'
  };
};