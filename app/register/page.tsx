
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

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setSecurityCode(createSecurityCode());
  }, []);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!supabase) {
      setError('Bağlantı kurulamadı. Lütfen daha sonra tekrar deneyin.');
      return;
    }

    if (username.trim().length < 3) {
      setError('Kullanıcı adı en az 3 karakter olmalıdır.');
      return;
    }

    if (password.length < 8) {
      setError('Şifreniz en az 8 karakter olmalıdır.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Girdiğiniz şifreler eşleşmiyor.');
      return;
    }

    if (enteredCode.trim().toUpperCase() !== securityCode) {
      setError('Güvenlik kodu yanlış. Yeni kod oluşturuldu.');
      setSecurityCode(createSecurityCode());
      setEnteredCode('');
      return;
    }

    if (!accepted) {
      setError('Devam etmek için sözleşmeleri kabul etmelisiniz.');
      return;
    }

    setLoading(true);

    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            username: username.trim(),
          },
        },
      });

      if (signupError) throw signupError;

      if (data.session) {
        setSuccess('Hesabınız oluşturuldu! Yönlendiriliyorsunuz...');
        router.push('/');
        router.refresh();
      } else {
        setSuccess(
          'Kayıt isteğiniz alındı. E-posta adresinize gelen doğrulama bağlantısını kontrol edin.'
        );
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Kayıt oluşturulamadı.'
      );
      setSecurityCode(createSecurityCode());
      setEnteredCode('');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleRegister() {
    setError('');

    if (!supabase) {
      setError('Bağlantı kurulamadı.');
      return;
    }

    if (!accepted) {
      setError('Devam etmek için sözleşmeleri kabul etmelisiniz.');
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });

      if (error) throw error;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Google ile kayıt yapılamadı.'
      );
    }
  }

  return (
    <main className="register-page">
      <div className="background-overlay" />

      <header className="topbar">
        <Link href="/" className="logo">
          <span className="logo-mark">GF</span>
          <span className="logo-name">
            Game<span>From</span>
          </span>
        </Link>

        <div className="top-actions">
          <span className="top-question">Zaten hesabın var mı?</span>
          <Link href="/login" className="top-login">
            GİRİŞ YAP
            <span> →</span>
          </Link>
        </div>
      </header>

      <section className="register-content">
        <div className="intro">
          <div className="eyebrow">
            <span className="live-dot" />
            GAMEFROM'A KATIL
          </div>

          <h1>
            Oyununun
            <br />
            <span>yeni pazarı</span>
            <br />
            burada başlıyor.
          </h1>

          <p>
            GameFrom topluluğuna katıl. Oyun hesaplarını,
            oyun paralarını ve özel oyun ürünlerini keşfet.
            Kendi ilanlarını oluşturmak için hesabını hazırla.
          </p>

          <div className="features">
            <div className="feature">
              <span className="feature-icon">✦</span>
              <div>
                <strong>Ücretsiz hesap oluştur</strong>
                <small>Hemen topluluğa katıl.</small>
              </div>
            </div>

            <div className="feature">
              <span className="feature-icon">◇</span>
              <div>
                <strong>İlanlarını keşfet ve oluştur</strong>
                <small>Oyun ürünlerini tek yerde bul.</small>
              </div>
            </div>

            <div className="feature">
              <span className="feature-icon">⚡</span>
              <div>
                <strong>Oyun dünyasına katıl</strong>
                <small>GameFrom ile yeni bir deneyim yaşa.</small>
              </div>
            </div>
          </div>
        </div>

        <div className="register-card">
          <div className="card-heading">
            <div className="card-icon">GF</div>
            <div className="card-label">GAMEFROM HESABI</div>
            <h2>Aramıza katıl!</h2>
            <p>Hesabını oluşturmak sadece birkaç dakika.</p>
          </div>

          <form onSubmit={handleRegister}>
            <label>Kullanıcı adı</label>
            <input
              type="text"
              placeholder="Kullanıcı adınızı yazın"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={24}
              required
            />

            <label>E-posta adresi</label>
            <input
              type="email"
              placeholder="ornek@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Şifre</label>
            <input
              type="password"
              placeholder="En az 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label>Şifreyi tekrar gir</label>
            <input
              type="password"
              placeholder="Şifrenizi tekrar yazın"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <label className="security-label">Güvenlik kontrolü</label>

            <div className="captcha-row">
              <div className="captcha-code">{securityCode}</div>
              <button
                type="button"
                className="refresh-code"
                onClick={() => {
                  setSecurityCode(createSecurityCode());
                  setEnteredCode('');
                }}
                aria-label="Yeni güvenlik kodu oluştur"
              >
                ↻
              </button>
            </div>

            <input
              type="text"
              placeholder="Yukarıdaki 5 karakteri yazın"
              value={enteredCode}
              onChange={(e) => setEnteredCode(e.target.value)}
              maxLength={5}
              autoComplete="off"
              required
            />

            <label className="terms">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <span>
                <Link href="/terms" target="_blank">Kullanım Şartları</Link>
                {' '}ve{' '}
                <Link href="/privacy" target="_blank">Gizlilik Politikası</Link>
                {' '}ile{' '}
                <Link href="/kvkk" target="_blank">KVKK Aydınlatma Metni</Link>
                'ni okudum ve kabul ediyorum.
              </span>
            </label>

            {error && <div className="message error">{error}</div>}
            {success && <div className="message success">{success}</div>}

            <button
              type="submit"
              className="register-button"
              disabled={loading}
            >
              {loading ? 'HESAP OLUŞTURULUYOR...' : 'ÜCRETSİZ HESAP OLUŞTUR'}
              <span> →</span>
            </button>
          </form>

          <div className="or-divider">
            <span />
            <small>VEYA</small>
            <span />
          </div>

          <button
            type="button"
            className="google-button"
            onClick={handleGoogleRegister}
          >
            <span className="google-g">G</span>
            Google ile devam et
          </button>

          <div className="login-bottom">
            Zaten hesabın var mı?
            <Link href="/login">Giriş yap</Link>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>© 2026 GameFrom. Tüm hakları saklıdır.</span>
        <nav>
          <Link href="/privacy">Gizlilik</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Şartları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </nav>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .register-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background: #080711 url('/gamefrom-login-hero.png') center/cover no-repeat;
          color: white;
          font-family: Arial, Helvetica, sans-serif;
          display: flex;
          flex-direction: column;
        }

        .background-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, rgba(8,7,17,.97) 0%, rgba(8,7,17,.88) 45%, rgba(8,7,17,.72) 100%),
            linear-gradient(0deg, #080711 0%, transparent 35%);
        }

        .topbar, .register-content, .footer {
          position: relative;
          z-index: 1;
        }

        .topbar {
          width: 100%;
          padding: 25px 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,.08);
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          color: white;
        }

        .logo-mark {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: linear-gradient(135deg,#a855f7,#6d28d9);
          box-shadow: 0 0 25px rgba(168,85,247,.4);
          font-size: 17px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .logo-name {
          font-size: 25px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .logo-name span {
          color: #b47aff;
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .top-question {
          color: #c4bfd0;
          font-size: 13px;
        }

        .top-login {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 13px 23px;
          border-radius: 11px;
          background: rgba(18,14,29,.65);
          border: 1px solid #a855f7;
          box-shadow: 0 0 17px rgba(168,85,247,.12);
          color: #d5b5ff;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: .5px;
          text-decoration: none;
          transition: .2s;
        }

        .top-login:hover {
          background: rgba(168,85,247,.15);
          box-shadow: 0 0 25px rgba(168,85,247,.3);
          transform: translateY(-2px);
        }

        .register-content {
          flex: 1;
          width: 100%;
          max-width: 1250px;
          margin: auto;
          padding: 55px 35px;
          display: grid;
          grid-template-columns: 1fr 440px;
          align-items: center;
          gap: 80px;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #c69aff;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
          margin-bottom: 25px;
        }

        .live-dot {
          width: 8px;
          height: 8px;
          background: #a855f7;
          border-radius: 50%;
          box-shadow: 0 0 12px #a855f7;
        }

        .intro h1 {
          font-size: clamp(38px,5vw,65px);
          line-height: 1.12;
          letter-spacing: -2.5px;
          margin: 0 0 23px;
          font-weight: 900;
        }

        .intro h1 span {
          color: #b77aff;
          text-shadow: 0 0 35px rgba(168,85,247,.3);
        }

        .intro > p {
          max-width: 520px;
          color: #b9b5c6;
          font-size: 16px;
          line-height: 1.8;
        }

        .features {
          display: grid;
          gap: 23px;
          margin-top: 38px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .feature-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #c69aff;
          background: rgba(168,85,247,.13);
          border: 1px solid rgba(168,85,247,.25);
          font-size: 21px;
        }

        .feature strong, .feature small {
          display: block;
        }

        .feature strong {
          font-size: 14px;
          margin-bottom: 5px;
        }

        .feature small {
          color: #9993a9;
          font-size: 12px;
        }

        .register-card {
          width: 100%;
          padding: 34px 38px;
          border-radius: 23px;
          background: rgba(17,14,29,.93);
          border: 1px solid rgba(183,122,255,.24);
          box-shadow: 0 25px 90px rgba(0,0,0,.5);
          backdrop-filter: blur(18px);
        }

        .card-heading {
          text-align: center;
          margin-bottom: 24px;
        }

        .card-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          margin: 0 auto 15px;
          border-radius: 15px;
          color: white;
          font-weight: 900;
          background: linear-gradient(135deg,#a855f7,#6d28d9);
          box-shadow: 0 0 25px rgba(168,85,247,.25);
        }

        .card-label {
          color: #b77aff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
          margin-bottom: 9px;
        }

        .card-heading h2 {
          font-size: 27px;
          margin: 0 0 8px;
          letter-spacing: -.7px;
        }

        .card-heading p {
          color: #a8a2b6;
          font-size: 12px;
          line-height: 1.6;
          margin: 0;
        }

        form > label {
          display: block;
          color: #e5e0ed;
          font-size: 12px;
          font-weight: 700;
          margin: 14px 0 8px;
        }

        form > input {
          width: 100%;
          height: 45px;
          border-radius: 10px;
          border: 1px solid #393247;
          outline: none;
          background: #0d0b17;
          color: white;
          padding: 0 14px;
          font-size: 13px;
          transition: .2s;
        }

        form > input:focus {
          border-color: #a855f7;
          box-shadow: 0 0 0 3px rgba(168,85,247,.12);
        }

        form > input::placeholder {
          color: #716b7e;
        }

        .security-label {
          margin-top: 16px !important;
        }

        .captcha-row {
          display: flex;
          gap: 9px;
          margin-bottom: 9px;
        }

        .captcha-code {
          flex: 1;
          height: 45px;
          display: grid;
          place-items: center;
          border: 1px dashed #a855f7;
          border-radius: 10px;
          background: rgba(168,85,247,.1);
          color: #d8b8ff;
          font-size: 21px;
          font-weight: 900;
          letter-spacing: 9px;
          text-decoration: line-through;
          user-select: none;
        }

        .refresh-code {
          width: 47px;
          border-radius: 10px;
          border: 1px solid #49345e;
          background: #21172f;
          color: #c99cff;
          font-size: 25px;
          cursor: pointer;
        }

        .terms {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #aaa3b8;
          font-size: 10px;
          line-height: 1.7;
          margin: 17px 0 !important;
          cursor: pointer;
        }

        .terms input {
          accent-color: #a855f7;
          width: 15px;
          height: 15px;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .terms a {
          color: #c18aff;
          text-decoration: none;
          font-weight: 700;
        }

        .register-button {
          width: 100%;
          height: 50px;
          border: 1px solid #bd85ff;
          border-radius: 11px;
          background: linear-gradient(135deg,#a855f7,#7628dc);
          color: white;
          font-weight: 900;
          font-size: 12px;
          letter-spacing: .6px;
          cursor: pointer;
          box-shadow: 0 7px 25px rgba(151,71,255,.25);
          transition: .2s;
        }

        .register-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 9px 30px rgba(151,71,255,.45);
        }

        .register-button:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .or-divider {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 20px 0;
        }

        .or-divider span {
          flex: 1;
          height: 1px;
          background: #393247;
        }

        .or-divider small {
          color: #827b90;
          font-size: 10px;
        }

        .google-button {
          width: 100%;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          border-radius: 10px;
          border: 1px solid #494253;
          background: #171321;
          color: white;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .google-button:hover {
          border-color: #a855f7;
          background: #21182f;
        }

        .google-g {
          color: white;
          font-size: 19px;
          font-weight: 900;
        }

        .login-bottom {
          text-align: center;
          color: #9992a7;
          font-size: 11px;
          margin-top: 21px;
        }

        .login-bottom a {
          color: #c18aff;
          font-weight: 800;
          text-decoration: none;
          margin-left: 5px;
        }

        .message {
          padding: 11px;
          border-radius: 9px;
          font-size: 11px;
          line-height: 1.5;
          margin: 12px 0;
          overflow-wrap: anywhere;
        }

        .error {
          background: rgba(239,68,68,.1);
          border: 1px solid rgba(239,68,68,.3);
          color: #ff9999;
        }

        .success {
          background: rgba(34,197,94,.1);
          border: 1px solid rgba(34,197,94,.3);
          color: #86efac;
        }

        .footer {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 22px 6%;
          border-top: 1px solid rgba(255,255,255,.08);
          color: #80798e;
          font-size: 10px;
        }

        .footer nav {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }

        .footer a {
          color: #aaa3b8;
          text-decoration: none;
        }

        .footer a:hover {
          color: #c69aff;
        }

        @media (max-width: 900px) {
          .register-content {
            grid-template-columns: 1fr;
            max-width: 550px;
            gap: 30px;
            padding: 40px 22px;
          }

          .intro {
            text-align: center;
          }

          .intro > p {
            margin-left: auto;
            margin-right: auto;
          }

          .features {
            display: none;
          }

          .intro h1 {
            font-size: 42px;
          }
        }

        @media (max-width: 550px) {
          .topbar {
            padding: 17px 18px;
          }

          .logo-mark {
            width: 37px;
            height: 37px;
          }

          .logo-name {
            font-size: 20px;
          }

          .top-question {
            display: none;
          }

          .top-login {
            padding: 12px 15px;
            font-size: 10px;
          }

          .register-content {
            padding: 30px 16px;
          }

          .intro h1 {
            font-size: 35px;
          }

          .intro > p {
            font-size: 13px;
          }

          .register-card {
            padding: 25px 20px;
          }

          .footer {
            flex-direction: column;
            text-align: center;
          }

          .footer nav {
            justify-content: center;
            gap: 13px;
          }
        }
      `}</style>
    </main>
  );
}
