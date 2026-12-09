import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const authStorage = {
  getItem(key: string) {
    if (typeof window === 'undefined') return null;

    const remember =
      window.localStorage.getItem(
        'gamefrom-remember-session'
      ) !== 'false';

    const storage = remember
      ? window.localStorage
      : window.sessionStorage;

    const otherStorage = remember
      ? window.sessionStorage
      : window.localStorage;

    return (
      storage.getItem(key) ??
      otherStorage.getItem(key)
    );
  },

  setItem(key: string, value: string) {
    if (typeof window === 'undefined') return;

    const remember =
      window.localStorage.getItem(
        'gamefrom-remember-session'
      ) !== 'false';

    const storage = remember
      ? window.localStorage
      : window.sessionStorage;

    const otherStorage = remember
      ? window.sessionStorage
      : window.localStorage;

    storage.setItem(key, value);
    otherStorage.removeItem(key);
  },

  removeItem(key: string) {
    if (typeof window === 'undefined') return;

    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage: authStorage,
        },
      })
    : null;
