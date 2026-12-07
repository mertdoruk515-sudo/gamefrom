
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
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSecurityCode(createSecurityCode());
  }, []);

  function refreshCode() {
    setSecurityCode(createSecurityCode());
    setEnteredCode('');
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    if (enteredCode.trim().toUpperCase() !== securityCode) {
      setMessage('Güvenlik kodu hatalı. Lütfen yeni kodu girin.');
      refreshCode();
      return;
    }

    if (!accepted) {
      setMessage('Devam etmek için sözleşmeleri kabul etmelisin.');
      return;
    }

    if (password.length < 8) {
      setMessage('Şifren en az 8 karakter olmalıdır.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Girdiğin şifreler eşleşmiyor.');
      return;
    }

    if (!supabase) {
      setMessage('Sistem bağlantısı kurulamadı.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username.trim(),
          },
        },
      });

      if (error) {
        setMessage(error.message);
        refreshCode();
        return;
      }

      if (data.session) {
        router.push('/profile');
        router.refresh();
      } else {
        setMessage(
          'Kaydın oluşturuldu! E-posta adresine gönderilen doğrulama bağlantısına tıkla.'
        );
      }
    } catch {
      setMessage('Kayıt sırasında bir hata oluştu. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleRegister() {
    if (!supabase) return;

    if (enteredCode.trim().toUpperCase() !== securityCode) {
      setMessage('Önce güvenlik kodunu doğru gir.');
      refreshCode();
      return;
    }

    if (!accepted) {
      setMessage('Devam etmek için sözleşmeleri kabul etmelisin.');
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/profile`,
      },
    });

    if (error) setMessage('Google ile kayıt başlatılamadı.');
  }

  return (
    <main className="register-page">
      <div className="overlay" />

      <header className="topbar">
        <Link href="/" className="logo">
          GAME<span>FROM</span>
        </Link>

        <div className="top-actions">
          <span>TÜRKİYE'NİN OYUN PAZARYERİ</span>
          <Link href="/login" className="top-login">
            GİRİŞ YAP
          </Link>
        </div>
      </header>

      <section className="content">
        <div className="intro">
          <div className="eyebrow">GAMEFROM'A HOŞ GELDİN</div>

          <h1>
            Oyun dünyasına
            <br />
            <span>sen de katıl.</span>
          </h1>

          <p>
            Hesabını oluştur, oyun hesaplarını keşfet,
            oyun paralarını ve özel item'ları tek bir
            pazaryerinde bul.
          </p>

          <div className="categories">
            <div>🎮 Oyun Hesapları</div>
            <div>🪙 Oyun Paraları</div>
            <div>💎 Skin ve Item'lar</div>
          </div>

          <div className="trust">
            <span>OYUNCULAR İÇİN</span>
            <span>•</span>
            <span>KOLAY ÜYELİK</span>
            <span>•</span>
            <span>GAMEFROM</span>
          </div>
        </div>

        <div className="register-card">
          <div className="card-heading">
            <div className="card-icon">◆</div>
            <h2>Hesabını Oluştur</h2>
            <p>GameFrom ailesine katılmak için bilgilerini gir.</p>
          </div>

          <form onSubmit={handleRegister}>
            <label>KULLANICI ADI</label>
            <input
              type="text"
              placeholder="Kullanıcı adın"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={24}
              required
            />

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
              placeholder="En az 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label>ŞİFRE TEKRARI</label>
            <input
              type="password"
              placeholder="Şifreni tekrar gir"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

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
                placeholder="5 karakter"
                maxLength={5}
                required
              />
            </div>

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
                {' '}metinlerini kabul ediyorum.
              </span>
            </label>

            <button
              type="submit"
              className="register-button"
              disabled={loading || !securityCode}
            >
              {loading ? 'HESAP OLUŞTURULUYOR...' : 'ÜCRETSİZ HESAP OLUŞTUR'}
            </button>

            <div className="or"><span>VEYA</span></div>

            <button
              type="button"
              className="google-button"
              onClick={handleGoogleRegister}
            >
              <strong>G</strong> Google ile kayıt ol
            </button>

            <p className="login-text">
              Zaten hesabın var mı? <Link href="/login">Giriş yap</Link>
            </p>
          </form>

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
        * { box-sizing: border-box; }

        .register-page {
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
          background: linear-gradient(90deg, rgba(7,5,15,.96), rgba(7,5,15,.72) 48%, rgba(7,5,15,.88));
        }

        .topbar, .content, footer { position: relative; z-index: 1; }

        .topbar {
          min-height: 85px;
          padding: 20px 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid #ffffff18;
        }

        .logo {
          font-size: 27px;
          font-weight: 900;
          letter-spacing: 1px;
          color: white;
          text-decoration: none;
        }

        .logo span { color: #a855f7; }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 28px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .top-login {
          background: #8b35e9;
          padding: 14px 24px;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-size: 12px;
          letter-spacing: .5px;
        }

        .content {
          min-height: calc(100vh - 155px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 55px;
          padding: 45px 8%;
        }

        .intro { max-width: 570px; }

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

        h1 span { color: #b66aff; }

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
          margin-top: 35px;
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          color: #bba7d3;
          font-size: 10px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .register-card {
          width: 100%;
          max-width: 440px;
          flex-shrink: 0;
          padding: 30px 35px;
          border: 1px solid #ffffff24;
          border-radius: 17px;
          background: rgba(15, 12, 27, .94);
          box-shadow: 0 25px 90px #0009;
          backdrop-filter: blur(15px);
        }

        .card-heading { text-align: center; margin-bottom: 20px; }

        .card-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          margin: 0 auto 13px;
          border-radius: 12px;
          color: #d8b4fe;
          background: #8b35e933;
          font-size: 22px;
        }

        h2 { margin: 0 0 9px; font-size: 23px; }

        .card-heading p {
          color: #aaa4b8;
          font-size: 12px;
          line-height: 1.6;
          margin: 0;
        }

        form > label:not(.terms) {
          display: block;
          color: #d7cce6;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.3px;
          margin: 13px 0 7px;
        }

        form > input, .captcha-row > input {
          width: 100%;
          min-width: 0;
          padding: 12px;
          border: 1px solid #ffffff20;
          border-radius: 8px;
          background: #ffffff09;
          color: white;
          outline: none;
          font-size: 12px;
        }

        input:focus {
          border-color: #a855f7;
          box-shadow: 0 0 0 2px #a855f722;
        }

        input::placeholder { color: #777184; }

        .captcha-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .captcha-code {
          width: 105px;
          flex-shrink: 0;
          padding: 12px 5px;
          border-radius: 8px;
          text-align: center;
          background: repeating-linear-gradient(135deg, #38234e, #38234e 8px, #4a2865 8px, #4a2865 16px);
          color: white;
          font-size: 18px;
          font-weight: 900;
          letter-spacing: 3px;
          user-select: none;
        }

        .refresh-button {
          height: 42px;
          width: 40px;
          flex-shrink: 0;
          border: 1px solid #ffffff25;
          border-radius: 8px;
          color: white;
          background: #ffffff10;
          font-size: 24px;
          cursor: pointer;
        }

        .terms {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 17px;
          color: #bdb5ca;
          font-size: 11px;
          line-height: 1.6;
        }

        .terms input {
          margin-top: 3px;
          accent-color: #a855f7;
        }

        a { color: #c084fc; text-decoration: none; }

        .register-button {
          width: 100%;
          padding: 15px;
          margin-top: 19px;
          border: 0;
          border-radius: 8px;
          color: white;
          background: linear-gradient(100deg, #7625d1, #a044f2);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .8px;
          cursor: pointer;
        }

        .register-button:disabled { opacity: .6; cursor: wait; }

        .or {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #777184;
          font-size: 10px;
          margin: 17px 0;
        }

        .or:before, .or:after {
          content: '';
          flex: 1;
          height: 1px;
          background: #ffffff20;
        }

        .google-button {
          width: 100%;
          padding: 12px;
          border: 1px solid #ffffff25;
          border-radius: 8px;
          background: #ffffff0b;
          color: white;
          cursor: pointer;
          font-size: 12px;
        }

        .google-button strong { margin-right: 10px; font-size: 17px; }

        .login-text {
          text-align: center;
          color: #aaa4b8;
          font-size: 11px;
          margin: 19px 0 0;
        }

        .message {
          margin-top: 15px;
          padding: 11px;
          border: 1px solid #ef444455;
          border-radius: 8px;
          background: #ef444415;
          color: #ffaaaa;
          font-size: 11px;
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

        footer div { display: flex; flex-wrap: wrap; gap: 18px; }
        footer a { color: #aaa4b8; }

        @media (max-width: 900px) {
          .content { flex-direction: column; align-items: stretch; padding: 40px 6%; }
          .intro { max-width: 650px; }
          .register-card { max-width: 520px; margin: 0 auto; }
          .top-actions > span { display: none; }
        }

        @media (max-width: 520px) {
          .topbar { padding: 17px 5%; }
          .logo { font-size: 22px; }
          .top-login { padding: 12px; font-size: 10px; }
          .content { padding: 30px 5%; gap: 30px; }
          .register-card { padding: 25px 20px; }
          footer { flex-direction: column; }
          h1 { font-size: 43px; }
        }
      `}</style>
    </main>
  );
}
