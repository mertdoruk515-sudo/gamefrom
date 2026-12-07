

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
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

    // Oturum tercihini kaydet
    window.localStorage.setItem(
      'gamefrom-remember-session',
      rememberMe ? 'true' : 'false'
    );

    const storageKey = 'sb-prxwwbozfopeixsiazma-auth-token';

    if (rememberMe) {
      window.sessionStorage.removeItem(storageKey);
    } else {
      window.localStorage.removeItem(storageKey);
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage('Giriş başarısız: ' + error.message);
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
          autoComplete="email"
          required
        />

        <label>Şifre</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Şifren"
          autoComplete="current-password"
          required
        />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          margin: '12px 0 20px',
          fontSize: 13
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer'
          }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ width: 16, height: 16 }}
            />
            Oturumu açık tut
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>

        {message && (
          <p style={{ color: '#ff7777', marginTop: 12 }}>
            {message}
          </p>
        )}

        <div style={{
          marginTop: 22,
          textAlign: 'center',
          fontSize: 14
        }}>
          Hesabın yok mu? <Link href="/register">Kayıt Ol</Link>
        </div>
      </form>

      <footer style={{
        width: '100%',
        maxWidth: 500,
        margin: '30px auto 0',
        padding: '20px 10px',
        textAlign: 'center',
        borderTop: '1px solid #333',
        color: '#999',
        fontSize: 12
      }}>
        <p style={{ marginBottom: 12 }}>
          © 2026 GAMEFROM — Oyun dünyasının pazaryeri.
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 16
        }}>
          <Link href="/privacy">Gizlilik Politikası</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Koşulları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </div>
      </footer>
    </main>
  );
}


