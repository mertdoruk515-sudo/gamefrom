

import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const rememberSession =
  typeof window !== 'undefined'
    ? window.localStorage.getItem('gamefrom-remember-session') !== 'false'
    : true;

export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage:
            typeof window !== 'undefined' && !rememberSession
              ? window.sessionStorage
              : window.localStorage,
        },
      })
    : null;
