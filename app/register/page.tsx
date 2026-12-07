
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage('Supabase bağlantısı bulunamadı.');
      return;
    }

    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        },
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data.session) {
      window.location.href = '/';
    } else {
      setMessage(
        'Kayıt başarılı! E-posta adresine gelen doğrulama bağlantısına tıkla.'
      );
    }
  }

  return (
    <main className="authPage">
      <form className="authCard" onSubmit={handleRegister}>
        <h1>GAMEFROM</h1>
        <h2>Hesap Oluştur</h2>
        <p>GameFrom dünyasına katıl!</p>

        <label>Kullanıcı adı</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Kullanıcı adın"
          required
        />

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
          placeholder="En az 6 karakter"
          minLength={6}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Hesap oluşturuluyor...' : 'Kayıt Ol'}
        </button>

        {message && <p>{message}</p>}

        <span>
          Zaten hesabın var mı? <Link href="/login">Giriş Yap</Link>
        </span>
      </form>
    </main>
  );
}


