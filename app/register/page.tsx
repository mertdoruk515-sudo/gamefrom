

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [username, setUsername] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage('Supabase bağlantısı bulunamadı.');
      return;
    }

    if (password !== passwordAgain) {
      setMessage('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    if (password.length < 6) {
      setMessage('Şifren en az 6 karakter olmalı.');
      return;
    }

    if (!accepted) {
      setMessage('Devam etmek için gerekli metinleri onaylamalısın.');
      return;
    }

    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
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
        <h2>Hesabını Oluştur</h2>
        <p>Oyun dünyasına katıl, alışverişe hemen başla.</p>

        <label>Kullanıcı adı</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Kullanıcı adın"
          autoComplete="username"
          minLength={3}
          maxLength={24}
          required
        />

        <label>E-posta adresi</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ornek@mail.com"
          autoComplete="email"
          required
        />

        <label>Şifre</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="En az 6 karakter"
          autoComplete="new-password"
          minLength={6}
          required
        />

        <label>Şifre tekrar</label>
        <input
          type="password"
          value={passwordAgain}
          onChange={(e) => setPasswordAgain(e.target.value)}
          placeholder="Şifreni tekrar gir"
          autoComplete="new-password"
          minLength={6}
          required
        />

        <label style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          margin: '18px 0',
          fontSize: 13,
          lineHeight: 1.6,
          cursor: 'pointer'
        }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            style={{ width: 17, height: 17, marginTop: 2 }}
          />
          <span>
            <Link href="/terms" target="_blank">Kullanım Koşulları</Link>
            {' '}ve{' '}
            <Link href="/privacy" target="_blank">Gizlilik Politikası</Link>
            {' '}metinlerini okudum ve kabul ediyorum.
          </span>
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Hesap oluşturuluyor...' : 'Hesap Oluştur'}
        </button>

        {message && (
          <p style={{ marginTop: 14, color: '#ff7777' }}>
            {message}
          </p>
        )}

        <div style={{
          marginTop: 22,
          textAlign: 'center',
          fontSize: 14
        }}>
          Zaten hesabın var mı? <Link href="/login">Giriş Yap</Link>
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


