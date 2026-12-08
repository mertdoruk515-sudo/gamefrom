
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setError('Bağlantı kurulamadı.');
      setChecking(false);
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session) {
        setReady(true);
        setChecking(false);
      }
    });

    supabase.auth.getSession().then(({ data: sessionData }) => {
      if (sessionData.session) {
        setReady(true);
      }
      setChecking(false);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 8) {
      setError('Şifren en az 8 karakter olmalı.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    if (!supabase) return;

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage('Şifren başarıyla değiştirildi. Giriş ekranına yönlendiriliyorsun.');

      await supabase.auth.signOut();

      setTimeout(() => {
        router.push('/login');
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Şifre değiştirilemedi.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <header className="header">
        <Link href="/" className="brand">
          <img src="/gamefrom-logo.png" alt="GameFrom" />
        </Link>
        <Link href="/login" className="back">← Giriş yap</Link>
      </header>

      <section className="card">
        <div className="icon">🔐</div>
        <div className="eyebrow">GAMEFROM HESAP GÜVENLİĞİ</div>
        <h1>Yeni şifreni oluştur</h1>
        <p>Hesabın için yeni ve güvenli bir şifre belirle.</p>

        {checking ? (
          <p>Bağlantı kontrol ediliyor...</p>
        ) : !ready ? (
          <div className="error">
            Şifre yenileme bağlantısı geçersiz veya süresi dolmuş.
            Giriş ekranından yeniden bağlantı iste.
            <Link href="/forgot-password"> Yeni bağlantı iste</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>YENİ ŞİFRE</label>
            <input
              type="password"
              placeholder="En az 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label>YENİ ŞİFRE TEKRARI</label>
            <input
              type="password"
              placeholder="Şifreni tekrar yaz"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            {error && <div className="error">{error}</div>}
            {message && <div className="success">{message}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'KAYDEDİLİYOR...' : 'YENİ ŞİFREYİ KAYDET →'}
            </button>
          </form>
        )}
      </section>

      <style jsx>{`
        .page {
          min-height: 100vh;
          background: #090910;
          color: white;
          padding: 0 20px;
          font-family: Arial, sans-serif;
        }

        .header {
          height: 82px;
          max-width: 1100px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #282438;
        }

        .brand img {
          width: 140px;
          height: 42px;
          object-fit: contain;
        }

        .back {
          color: #bd94ff;
          text-decoration: none;
          font-size: 13px;
        }

        .card {
          width: 100%;
          max-width: 450px;
          margin: 90px auto;
          padding: 38px;
          box-sizing: border-box;
          background: #12111d;
          border: 1px solid #30283e;
          border-radius: 20px;
        }

        .icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #291b3c;
          font-size: 24px;
          margin-bottom: 22px;
        }

        .eyebrow {
          color: #b78aff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        h1 {
          font-size: 27px;
          margin: 13px 0;
        }

        .card > p {
          color: #9993a9;
          font-size: 13px;
          line-height: 1.7;
        }

        label {
          display: block;
          color: #d1c9df;
          font-size: 11px;
          font-weight: 800;
          margin: 20px 0 10px;
        }

        input {
          width: 100%;
          height: 49px;
          padding: 0 14px;
          box-sizing: border-box;
          background: #090910;
          border: 1px solid #393148;
          border-radius: 10px;
          color: white;
          outline: none;
        }

        input:focus {
          border-color: #a879ff;
        }

        button {
          width: 100%;
          padding: 16px;
          margin-top: 23px;
          background: linear-gradient(110deg, #7944d6, #a15ef5);
          border: none;
          border-radius: 10px;
          color: white;
          font-size: 12px;
          font-weight: 900;
          cursor: pointer;
        }

        button:disabled {
          opacity: .6;
        }

        .error, .success {
          margin-top: 15px;
          padding: 12px;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .error {
          background: #301820;
          color: #ffabb9;
        }

        .error a {
          display: block;
          color: #c49aff;
          margin-top: 10px;
        }

        .success {
          background: #17291f;
          color: #a5e5b9;
        }

        @media (max-width: 500px) {
          .card {
            padding: 25px 20px;
            margin-top: 55px;
          }
        }
      `}</style>
    </main>
  );
}
