
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

function createSecurityCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';

  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');

  useEffect(() => {
    setSecurityCode(createSecurityCode());
  }, []);

  function refreshCode() {
    setSecurityCode(createSecurityCode());
    setEnteredCode('');
    setMessage('');
  }

  async function startMfa() {
    if (!supabase) {
      setMessage('Bağlantı hatası oluştu.');
      return false;
    }

    const { data: assurance } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (
      assurance?.nextLevel === 'aal2' &&
      assurance?.currentLevel !== 'aal2'
    ) {
      const { data: factors, error } =
        await supabase.auth.mfa.listFactors();

      if (error) {
        setMessage('Güvenlik doğrulaması başlatılamadı.');
        return false;
      }

      const factor = factors?.totp?.find(
        (item) => item.status === 'verified'
      );

      if (!factor) {
        setMessage('Authenticator doğrulaması bulunamadı.');
        return false;
      }

      const { data: challenge, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId: factor.id,
        });

      if (challengeError || !challenge) {
        setMessage('Güvenlik kodu gönderilemedi.');
        return false;
      }

      setFactorId(factor.id);
      setChallengeId(challenge.id);
      setMfaRequired(true);
      return false;
    }

    return true;
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    if (enteredCode.trim().toUpperCase() !== securityCode) {
      setMessage('Güvenlik kodu hatalı. Lütfen tekrar deneyin.');
      refreshCode();
      return;
    }

    if (!supabase) {
      setMessage('Sistem bağlantısı kurulamadı.');
      return;
    }

    setLoading(true);

    try {
      localStorage.setItem(
        'gamefrom-remember-session',
        remember ? 'true' : 'false'
      );

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage('E-posta veya şifre hatalı.');
        refreshCode();
        return;
      }

      const verified = await startMfa();

      if (verified) {
        router.push('/');
        router.refresh();
      }
    } catch {
      setMessage('Bir hata oluştu. Tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaVerify(e: React.FormEvent) {
    e.preventDefault();

    if (!supabase) return;

    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code: mfaCode.trim(),
      });

      if (error) {
        setMessage('Authenticator kodu yanlış. Tekrar deneyin.');
        setMfaCode('');
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setMessage('Doğrulama sırasında hata oluştu.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    if (!supabase) return;

    if (enteredCode.trim().toUpperCase() !== securityCode) {
      setMessage('Önce güvenlik kodunu doğru girin.');
      refreshCode();
      return;
    }

    localStorage.setItem(
      'gamefrom-remember-session',
      remember ? 'true' : 'false'
    );

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) setMessage('Google ile giriş başlatılamadı.');
  }

  return (
    <main className="login-page">
      <div className="overlay" />

      <header className="topbar">
        <Link href="/" className="logo">
          <span className="logo-mark">GF</span>
          <span className="logo-name">
            Game<span>From</span>
          </span>
        </Link>

        <div className="top-actions">
          <span>TÜRKİYE'NİN OYUN PAZARYERİ</span>
          <Link href="/register" className="top-register">
            ÜCRETSİZ KAYIT OL
          </Link>
        </div>
      </header>

      <section className="content">
        <div className="intro">
          <div className="eyebrow">OYUN DÜNYASININ YENİ ADRESİ</div>

          <h1>
            Türkiye'nin
            <br />
            <span>Oyun Pazaryeri.</span>
          </h1>

          <p>
            Oyun hesaplarını, oyun paralarını, skin ve item'ları
            tek bir yerde keşfet. GameFrom ile oyun alışverişinin
            yeni dönemine katıl.
          </p>

          <div className="categories">
            <div>🎮 Oyun Hesapları</div>
            <div>🪙 Oyun Paraları</div>
            <div>💎 Skin ve Item'lar</div>
          </div>

          <div className="trust">
            <span>GÜVENLİ</span>
            <span>•</span>
            <span>KOLAY</span>
            <span>•</span>
            <span>OYUNCULAR İÇİN</span>
          </div>
        </div>

        <div className="login-card">
          <div className="card-heading">
            <div className="card-icon">◆</div>

            <h2>
              {mfaRequired
                ? 'İki Faktörlü Doğrulama'
                : 'Tekrar Hoş Geldin!'}
            </h2>

            <p>
              {mfaRequired
                ? 'Authenticator uygulamanızdaki 6 haneli kodu girin.'
                : 'GameFrom hesabına giriş yap ve oyun dünyasına katıl.'}
            </p>
          </div>

          {mfaRequired ? (
            <form onSubmit={handleMfaVerify}>
              <label>AUTHENTICATOR GÜVENLİK KODU</label>

              <input
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="6 haneli kod"
                maxLength={6}
                inputMode="numeric"
                required
              />

              <button className="login-button" disabled={loading}>
                {loading ? 'DOĞRULANIYOR...' : 'KODU DOĞRULA'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin}>
              <label>E-POSTA ADRESİ</label>

              <input
                type="email"
                placeholder="ornek@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>ŞİFRE</label>

              <input
                type="password"
                placeholder="Şifrenizi girin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <div className="remember-row">
                <label className="remember-label">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Oturumu açık tut
                </label>

                <Link href="/register">Şifreni mi unuttun?</Link>
              </div>

              <label>GÜVENLİK KODU</label>

              <div className="captcha-row">
                <div className="captcha-code">
                  {securityCode || '-----'}
                </div>

                <button
                  type="button"
                  className="refresh-button"
                  onClick={refreshCode}
                  aria-label="Güvenlik kodunu yenile"
                >
                  ↻
                </button>

                <input
                  value={enteredCode}
                  onChange={(e) =>
                    setEnteredCode(e.target.value.toUpperCase())
                  }
                  placeholder="5 karakterli kod"
                  maxLength={5}
                  required
                />
              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading || !securityCode}
              >
                {loading ? 'GİRİŞ YAPILIYOR...' : 'GİRİŞ YAP'}
              </button>

              <div className="or">
                <span>VEYA</span>
              </div>

              <button
                type="button"
                className="google-button"
                onClick={handleGoogleLogin}
              >
                <strong>G</strong> Google ile giriş yap
              </button>

              <p className="register-text">
                Henüz hesabın yok mu?{' '}
                <Link href="/register">Hemen kayıt ol</Link>
              </p>
            </form>
          )}

          {message && <div className="message">{message}</div>}
        </div>
      </section>

      <footer>
        <span>© 2026 GAMEFROM</span>

        <div>
          <Link href="/privacy">Gizlilik</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Şartları</Link>
          <Link href="/cookies">Çerezler</Link>
        </div>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          color: white;
          background: #090711 url('/gamefrom-login-hero.png') center/cover no-repeat;
          font-family: Arial, sans-serif;
        }

        .overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(7, 5, 15, 0.96),
            rgba(7, 5, 15, 0.72) 48%,
            rgba(7, 5, 15, 0.88)
          );
        }

        .topbar,
        .content,
        footer {
          position: relative;
          z-index: 1;
        }

        .topbar {
          min-height: 85px;
          padding: 15px 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid #ffffff18;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }

        .logo-mark {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: linear-gradient(135deg, #eeeeee, #a855f7);
          color: #10091b;
          font-size: 23px;
          font-weight: 1000;
          font-style: italic;
          box-shadow: 0 0 22px #9333ea66;
        }

        .logo-name {
          color: white;
          font-size: 27px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .logo-name span {
          color: #a855f7;
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 28px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .top-register {
          background: #8b35e9;
          padding: 14px 22px;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-size: 12px;
          letter-spacing: 0.5px;
        }

        .content {
          min-height: calc(100vh - 155px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 55px;
          padding: 55px 8%;
        }

        .intro {
          max-width: 570px;
        }

        .eyebrow {
          color: #c084fc;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 22px;
        }

        h1 {
          font-size: clamp(42px, 5vw, 67px);
          line-height: 1.08;
          margin: 0;
          font-weight: 900;
          letter-spacing: -2px;
        }

        h1 span {
          color: #b66aff;
        }

        .intro > p {
          color: #c6c1d1;
          line-height: 1.8;
          font-size: 16px;
          max-width: 490px;
          margin: 25px 0;
        }

        .categories {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 30px;
        }

        .categories div {
          border: 1px solid #ffffff25;
          background: #ffffff0c;
          border-radius: 8px;
          padding: 12px 14px;
          font-size: 12px;
        }

        .trust {
          margin-top: 40px;
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          color: #bba7d3;
          font-size: 10px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .login-card {
          width: 100%;
          max-width: 430px;
          flex-shrink: 0;
          padding: 35px;
          border: 1px solid #ffffff24;
          border-radius: 17px;
          background: rgba(15, 12, 27, 0.94);
          box-shadow: 0 25px 90px #0009;
          backdrop-filter: blur(15px);
        }

        .card-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .card-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          margin: 0 auto 16px;
          border-radius: 12px;
          color: #d8b4fe;
          background: #8b35e933;
          font-size: 22px;
        }

        h2 {
          margin: 0 0 10px;
          font-size: 24px;
        }

        .card-heading p {
          color: #aaa4b8;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        form > label {
          display: block;
          color: #d7cce6;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
          margin: 18px 0 9px;
        }

        form > input,
        .captcha-row > input {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #ffffff20;
          border-radius: 8px;
          background: #ffffff09;
          color: white;
          outline: none;
          font-size: 13px;
        }

        input:focus {
          border-color: #a855f7;
          box-shadow: 0 0 0 2px #a855f722;
        }

        input::placeholder {
          color: #777184;
        }

        .remember-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin: 15px 0 20px;
          font-size: 11px;
        }

        .remember-label {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #c9c2d3;
        }

        .remember-label input {
          accent-color: #a855f7;
        }

        a {
          color: #c084fc;
          text-decoration: none;
        }

        .captcha-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .captcha-code {
          width: 105px;
          flex-shrink: 0;
          padding: 14px 5px;
          border-radius: 8px;
          text-align: center;
          background: repeating-linear-gradient(
            135deg,
            #38234e,
            #38234e 8px,
            #4a2865 8px,
            #4a2865 16px
          );
          color: white;
          font-size: 18px;
          font-weight: 900;
          letter-spacing: 3px;
          user-select: none;
        }

        .refresh-button {
          height: 44px;
          width: 42px;
          flex-shrink: 0;
          border: 1px solid #ffffff25;
          border-radius: 8px;
          color: white;
          background: #ffffff10;
          font-size: 24px;
          cursor: pointer;
        }

        .login-button {
          width: 100%;
          padding: 15px;
          margin-top: 22px;
          border: 0;
          border-radius: 8px;
          color: white;
          background: linear-gradient(100deg, #7625d1, #a044f2);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .login-button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .or {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #777184;
          font-size: 10px;
          margin: 20px 0;
        }

        .or:before,
        .or:after {
          content: '';
          flex: 1;
          height: 1px;
          background: #ffffff20;
        }

        .google-button {
          width: 100%;
          padding: 13px;
          border: 1px solid #ffffff25;
          border-radius: 8px;
          background: #ffffff0b;
          color: white;
          cursor: pointer;
          font-size: 13px;
        }

        .google-button strong {
          color: white;
          margin-right: 10px;
          font-size: 17px;
        }

        .register-text {
          text-align: center;
          color: #aaa4b8;
          font-size: 12px;
          margin: 23px 0 0;
        }

        .message {
          margin-top: 17px;
          padding: 12px;
          border: 1px solid #ef444455;
          border-radius: 8px;
          background: #ef444415;
          color: #ffaaaa;
          font-size: 12px;
          text-align: center;
        }

        footer {
          min-height: 70px;
          padding: 18px 6%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          border-top: 1px solid #ffffff18;
          color: #898294;
          font-size: 10px;
        }

        footer div {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
        }

        footer a {
          color: #aaa4b8;
        }

        @media (max-width: 900px) {
          .content {
            flex-direction: column;
            align-items: stretch;
            padding: 45px 6%;
          }

          .intro {
            max-width: 650px;
          }

          .login-card {
            max-width: 520px;
            margin: 0 auto;
          }

          .top-actions > span {
            display: none;
          }
        }

        @media (max-width: 520px) {
          .topbar {
            padding: 17px 5%;
          }

          .logo-mark {
            width: 40px;
            height: 40px;
            font-size: 19px;
          }

          .logo-name {
            font-size: 22px;
          }

          .top-register {
            padding: 12px;
            font-size: 10px;
          }

          .content {
            padding: 35px 5%;
            gap: 35px;
          }

          .login-card {
            padding: 25px 20px;
          }

          footer {
            flex-direction: column;
          }

          h1 {
            font-size: 43px;
          }
        }
      `}</style>
    </main>
  );
}
