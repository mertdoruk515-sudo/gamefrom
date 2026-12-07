
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

export default function ProfilePage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      router.replace('/login');
      return;
    }

    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      setEmail(data.user.email ?? '');
      setLoading(false);
    });
  }, [router]);

  async function handleLogout() {
    if (!supabase) return;

    await supabase.auth.signOut();
    router.replace('/');
  }

  if (loading) {
    return <main className="authPage">Yükleniyor...</main>;
  }

  return (
    <main className="authPage">
      <div className="authCard">
        <h1>GAMEFROM</h1>
        <h2>Hesabım</h2>
        <p>Profil bilgilerin</p>

        <label>E-posta adresin</label>
        <input type="email" value={email} readOnly />

        <button onClick={handleLogout}>
          Çıkış Yap
        </button>

        <a href="/" style={{
          textAlign: 'center',
          marginTop: '20px',
          color: '#b77aff'
        }}>
          Ana sayfaya dön
        </a>
      </div>
    </main>
  );
}
