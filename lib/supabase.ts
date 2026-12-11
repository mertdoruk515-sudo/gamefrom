import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const REMEMBER_KEY = 'gamefrom-remember-session';

function getAuthStorage() {
  const remember =
    window.localStorage.getItem(REMEMBER_KEY) !== 'false';

  return remember
    ? window.localStorage
    : window.sessionStorage;
}

const authStorage = {
  getItem(key: string) {
    if (typeof window === 'undefined') return null;

    return getAuthStorage().getItem(key);
  },

  setItem(key: string, value: string) {
    if (typeof window === 'undefined') return;

    const storage = getAuthStorage();

    storage.setItem(key, value);

    if (storage === window.localStorage) {
      window.sessionStorage.removeItem(key);
    } else {
      window.localStorage.removeItem(key);
    }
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
