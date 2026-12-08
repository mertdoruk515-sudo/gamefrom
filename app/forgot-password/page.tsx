
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (!supabase) {
      setError('Bağlantı kurulamadı.');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: 'https://gamefrom.vercel.app/reset-password',
        }
      );

      if (error) throw error;

      setMessage(
        'Şifre yenileme bağlantısı e-posta adresine gönderildi. Gelen kutunu ve spam klasörünü kontrol et.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'E-posta gönderilemedi.'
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
        <div className="icon">✉</div>
        <div className="eyebrow">GAMEFROM HESAP GÜVENLİĞİ</div>
        <h1>Şifreni mi unuttun?</h1>
        <p>
          Hesabına kayıtlı e-posta adresini yaz.
          Sana şifreni yenilemen için bağlantı gönderelim.
        </p>

        <form onSubmit={handleSubmit}>
          <label>E-POSTA ADRESİ</label>
          <input
            type="email"
            placeholder="ornek@mail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {error && <div className="error">{error}</div>}
          {message && <div className="success">{message}</div>}

          <button type="submit" disabled={loading}>
            {loading ? 'GÖNDERİLİYOR...' : 'ŞİFRE YENİLEME LİNKİ GÖNDER →'}
          </button>
        </form>

        <Link href="/login" className="loginLink">
          Giriş ekranına geri dön
        </Link>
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

        .back, .loginLink {
          color: #bd94ff;
          text-decoration: none;
          font-size: 13px;
        }

        .card {
          width: 100%;
          max-width: 450px;
          margin: 90px auto;
          padding: 38px;
          background: #12111d;
          border: 1px solid #30283e;
          border-radius: 20px;
          box-sizing: border-box;
        }

        .icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #291b3c;
          color: #c49aff;
          font-size: 25px;
          margin-bottom: 22px;
        }

        .eyebrow {
          color: #b78aff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        h1 {
          font-size: 29px;
          margin: 13px 0;
        }

        .card > p {
          color: #9993a9;
          font-size: 13px;
          line-height: 1.7;
          margin-bottom: 28px;
        }

        label {
          display: block;
          color: #d1c9df;
          font-size: 11px;
          font-weight: 800;
          margin-bottom: 10px;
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
          margin-top: 20px;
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
          cursor: not-allowed;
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

        .success {
          background: #17291f;
          color: #a5e5b9;
        }

        .loginLink {
          display: block;
          text-align: center;
          margin-top: 24px;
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
