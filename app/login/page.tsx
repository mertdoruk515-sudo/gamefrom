
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [mfaRequired, setMfaRequired] = useState(false);
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [mfaCode, setMfaCode] = useState('');

  useEffect(() => {
    setSecurityCode(createSecurityCode());

    const savedRemember =
      localStorage.getItem('gamefrom-remember-session');

    if (savedRemember === 'false') {
      setRemember(false);
    }
  }, []);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!supabase) {
      setError('Bağlantı kurulamadı. Lütfen daha sonra tekrar deneyin.');
      return;
    }

    if (enteredCode.trim().toUpperCase() !== securityCode) {
      setError('Güvenlik kodu yanlış. Yeni kod oluşturuldu.');
      setSecurityCode(createSecurityCode());
      setEnteredCode('');
      return;
    }

    setLoading(true);

    try {
      localStorage.setItem(
        'gamefrom-remember-session',
        remember ? 'true' : 'false'
      );

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      if (!data.user || !data.session) {
        throw new Error('GF-L01: Kullanıcı veya oturum bilgisi alınamadı.');
      }

      const { data: factorsData, error: factorsError } =
        await supabase.auth.mfa.listFactors();

      if (factorsError) throw factorsError;

      if (factorsData?.totp?.length) {
        const verifiedFactor = factorsData.totp.find(
          (factor) => factor.status === 'verified'
        );

        if (verifiedFactor) {
          const { data: assuranceData, error: assuranceError } =
            await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

          if (assuranceError) throw assuranceError;

          if (assuranceData?.nextLevel === 'aal2' && assuranceData.currentLevel !== 'aal2') {
            const { data: challengeData, error: challengeError } =
              await supabase.auth.mfa.challenge({
                factorId: verifiedFactor.id,
              });

            if (challengeError) throw challengeError;

            setFactorId(verifiedFactor.id);
            setChallengeId(challengeData.id);
            setMfaRequired(true);
            setLoading(false);
            return;
          }
        }
      }

      setSuccess('Giriş başarılı! Yönlendiriliyorsunuz...');
      const { data: saved, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!saved.session) throw new Error('GF-L02: Oturum kaydedilemedi.');
      const { data: checked, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!checked.user || checked.user.id !== saved.session.user.id) {
        throw new Error('GF-L03: Oturum doğrulanamadı.');
      }
      window.location.assign('/');
    } catch (err: unknown) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
      const message =
        err instanceof Error ? err.message : 'Giriş yapılamadı.';

      setError(message);
      setSecurityCode(createSecurityCode());
      setEnteredCode('');
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaVerification(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!supabase) return;

    if (!/^\d{6}$/.test(mfaCode)) {
      setError('Lütfen 6 haneli doğrulama kodunu girin.');
      return;
    }

    setLoading(true);

    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code: mfaCode,
      });

      if (verifyError) throw verifyError;
      const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) throw assuranceError;
      if (assurance?.currentLevel !== 'aal2') throw new Error('İki faktörlü doğrulama tamamlanamadı.');

      setSuccess('Hesabınız doğrulandı. Yönlendiriliyorsunuz...');
      const { data: saved, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!saved.session) throw new Error('GF-L02: Oturum kaydedilemedi.');
      const { data: checked, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!checked.user || checked.user.id !== saved.session.user.id) {
        throw new Error('GF-L03: Oturum doğrulanamadı.');
      }
      window.location.assign('/');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Doğrulama kodu kabul edilmedi.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');

    if (!supabase) {
      setError('Bağlantı kurulamadı.');
      return;
    }

    try {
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

      if (error) throw error;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Google ile giriş yapılamadı.'
      );
    }
  }

  return (
    <main className="login-page">
      <div className="background-overlay" />

      <header className="topbar">
        <Link href="/" className="logo" aria-label="GameFrom ana sayfa">
          <img
            src="/gamefrom-logo.png"
            alt="GameFrom"
            className="logo-image"
          />
        </Link>

        <div className="top-actions">
          <span className="top-question">Henüz hesabın yok mu?</span>
          <Link href="/register" className="top-register">
            ÜCRETSİZ KAYIT OL
            <span> →</span>
          </Link>
        </div>
      </header>

      <section className="login-content">
        <div className="intro">
          <div className="eyebrow">
            <span className="live-dot" />
            TÜRKİYE'NİN OYUN PAZARYERİ
          </div>

          <h1>
            Oyun dünyasında
            <br />
            <span>yeni bir pazar</span>
            <br />
            seni bekliyor.
          </h1>

          <p>
            Oyun hesapları, oyun paraları, özel kostümler ve
            çok daha fazlası. GameFrom ile oyun alışverişine
            yeni bir başlangıç yap.
          </p>

          <div className="features">
            <div className="feature">
              <span className="feature-icon">✦</span>
              <div>
                <strong>Oyun dünyası tek yerde</strong>
                <small>Aradığın oyun ürünlerini keşfet.</small>
              </div>
            </div>

            <div className="feature">
              <span className="feature-icon">◇</span>
              <div>
                <strong>Güvenli alışveriş hedefi</strong>
                <small>Güvenliği ön planda tutan pazar yeri.</small>
              </div>
            </div>

            <div className="feature">
              <span className="feature-icon">⚡</span>
              <div>
                <strong>Kolay ve hızlı kullanım</strong>
                <small>İlanları keşfet, alışverişe başla.</small>
              </div>
            </div>
          </div>
        </div>

        <div className="login-card">
          {!mfaRequired ? (
            <>
              <div className="card-heading">
                <img
                  src="/gamefrom-logo.png"
                  alt="GameFrom"
                  className="card-logo"
                />
                <div className="card-label">GAMEFROM HESABI</div>
                <h2>Tekrar hoş geldin!</h2>
                <p>Hesabına giriş yap ve oyun dünyasına katıl.</p>
              </div>

              <form onSubmit={handleLogin}>
                <label>E-posta adresi</label>
                <input
                  type="email"
                  placeholder="ornek@mail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <div className="password-label">
                  <label>Şifre</label>
                  <Link href="/forgot-password">
                    Şifremi unuttum
                  </Link>
                </div>

                <input
                  type="password"
                  placeholder="Şifrenizi girin"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <label className="security-label">
                  Güvenlik kontrolü
                </label>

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

                <label className="remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <span>Oturumu açık tut</span>
                </label>

                {error && <div className="message error">{error}</div>}
                {success && <div className="message success">{success}</div>}

                <button
                  type="submit"
                  className="login-button"
                  disabled={loading}
                >
                  {loading ? 'GİRİŞ YAPILIYOR...' : 'GİRİŞ YAP'}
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
                onClick={handleGoogleLogin}
              >
                <span className="google-g">G</span>
                Google ile devam et
              </button>

              <div className="register-bottom">
                Hesabın yok mu?
                <Link href="/register">Hemen ücretsiz kayıt ol</Link>
              </div>
            </>
          ) : (
            <>
              <div className="card-heading">
                <div className="card-icon">🔐</div>
                <div className="card-label">İKİ AŞAMALI DOĞRULAMA</div>
                <h2>Girişini doğrula</h2>
                <p>
                  Google Authenticator uygulamasındaki 6 haneli kodu gir.
                </p>
              </div>

              <form onSubmit={handleMfaVerification}>
                <label>Doğrulama kodu</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="000000"
                  value={mfaCode}
                  onChange={(e) =>
                    setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  maxLength={6}
                  required
                />

                {error && <div className="message error">{error}</div>}
                {success && <div className="message success">{success}</div>}

                <button
                  type="submit"
                  className="login-button"
                  disabled={loading}
                >
                  {loading ? 'KONTROL EDİLİYOR...' : 'DOĞRULA VE GİRİŞ YAP'}
                </button>
              </form>

              <button
                className="back-button"
                onClick={async () => {
                  if (supabase) {
                    const { error } = await supabase.auth.signOut({ scope: 'local' });
                    if (error) { setError(error.message); return; }
                  }
                  setMfaRequired(false);
                  setMfaCode('');
                  setError('');
                }}
              >
                Giriş ekranına dön
              </button>
            </>
          )}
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

        .login-page {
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

        .topbar, .login-content, .footer {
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
          text-decoration: none;
          flex-shrink: 0;
        }

        .logo-image {
          display: block;
          width: 175px;
          height: auto;
          max-height: 58px;
          object-fit: contain;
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

        .top-register {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 23px;
          border-radius: 11px;
          background: linear-gradient(135deg,#a855f7,#7628dc);
          border: 1px solid #bd85ff;
          box-shadow: 0 5px 25px rgba(151,71,255,.35);
          color: white;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: .5px;
          text-decoration: none;
          transition: .2s;
        }

        .top-register:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(151,71,255,.55);
        }

        .login-content {
          flex: 1;
          width: 100%;
          max-width: 1250px;
          margin: auto;
          padding: 65px 35px;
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

        .login-card {
          width: 100%;
          padding: 38px;
          border-radius: 23px;
          background: rgba(17,14,29,.91);
          border: 1px solid rgba(183,122,255,.24);
          box-shadow: 0 25px 90px rgba(0,0,0,.5);
          backdrop-filter: blur(18px);
        }

        .card-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .card-logo {
          display: block;
          width: 175px;
          height: auto;
          max-height: 64px;
          object-fit: contain;
          margin: 0 auto 20px;
        }

        .card-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          margin: 0 auto 17px;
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
          margin-bottom: 10px;
        }

        .card-heading h2 {
          font-size: 27px;
          margin: 0 0 9px;
          letter-spacing: -.7px;
        }

        .card-heading p {
          color: #a8a2b6;
          font-size: 12px;
          line-height: 1.6;
          margin: 0;
        }

        form > label, .password-label label {
          display: block;
          color: #e5e0ed;
          font-size: 12px;
          font-weight: 700;
          margin: 17px 0 9px;
        }

        form > input {
          width: 100%;
          height: 48px;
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

        .password-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 17px;
        }

        .password-label label {
          margin: 0 0 9px;
        }

        .password-label a {
          color: #b77aff;
          font-size: 11px;
          text-decoration: none;
          margin-bottom: 9px;
        }

        .security-label {
          margin-top: 19px !important;
        }

        .captcha-row {
          display: flex;
          gap: 9px;
          margin-bottom: 10px;
        }

        .captcha-code {
          flex: 1;
          height: 48px;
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
          width: 49px;
          border-radius: 10px;
          border: 1px solid #49345e;
          background: #21172f;
          color: #c99cff;
          font-size: 25px;
          cursor: pointer;
        }

        .remember {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #bcb6c9;
          font-size: 12px;
          margin: 17px 0;
          cursor: pointer;
        }

        .remember input {
          accent-color: #a855f7;
          width: 15px;
          height: 15px;
        }

        .login-button {
          width: 100%;
          height: 51px;
          border: 1px solid #bd85ff;
          border-radius: 11px;
          background: linear-gradient(135deg,#a855f7,#7628dc);
          color: white;
          font-weight: 900;
          font-size: 13px;
          letter-spacing: .8px;
          cursor: pointer;
          box-shadow: 0 7px 25px rgba(151,71,255,.25);
          transition: .2s;
        }

        .login-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 9px 30px rgba(151,71,255,.45);
        }

        .login-button:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .or-divider {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 23px 0;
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
          height: 48px;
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
          color: #fff;
          font-size: 19px;
          font-weight: 900;
        }

        .register-bottom {
          text-align: center;
          color: #9992a7;
          font-size: 11px;
          margin-top: 24px;
        }

        .register-bottom a {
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

        .back-button {
          width: 100%;
          margin-top: 15px;
          padding: 13px;
          border-radius: 10px;
          border: 1px solid #8b5bc0;
          background: transparent;
          color: #d3b2ff;
          cursor: pointer;
        }

        .footer {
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
          .login-content {
            grid-template-columns: 1fr;
            max-width: 550px;
            gap: 35px;
            padding: 45px 22px;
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

          .logo-image {
            width: 135px;
            max-height: 45px;
          }

          .card-logo {
            width: 150px;
          }

          .top-question {
            display: none;
          }

          .top-register {
            padding: 12px 13px;
            font-size: 10px;
          }

          .login-content {
            padding: 35px 16px;
          }

          .intro h1 {
            font-size: 35px;
          }

          .intro > p {
            font-size: 13px;
          }

          .login-card {
            padding: 26px 20px;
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
