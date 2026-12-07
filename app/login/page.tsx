
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage('Supabase bağlantısı bulunamadı.');
      return;
    }

    setLoading(true);
    setMessage('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    window.location.href = '/';
  }

  return (
    <main className="authPage">
      <form className="authCard" onSubmit={handleLogin}>
        <h1>GAMEFROM</h1>
        <h2>Tekrar Hoş Geldin!</h2>
        <p>Hesabına giriş yap ve oyun dünyasına katıl.</p>

        <label>E-posta</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-posta adresin"
          required
        />

        <label>Şifre</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Şifren"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>

        {message && <p>{message}</p>}

        <span>
          Hesabın yok mu? <Link href="/register">Kayıt Ol</Link>
        </span>
      </form>
    </main>
  );
}

