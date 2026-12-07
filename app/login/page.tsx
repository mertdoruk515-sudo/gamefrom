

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

    window.localStorage.setItem(
      'gamefrom-remember-session',
      rememberMe ? 'true' : 'false'
    );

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

  async function googleLogin() {
    if (!supabase) {
      setMessage('Supabase bağlantısı bulunamadı.');
      return;
    }

    window.localStorage.setItem(
      'gamefrom-remember-session',
      rememberMe ? 'true' : 'false'
    );

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) setMessage(error.message);
  }

  return (
    <main className="loginPage">
      <div className="backgroundImage" />
      <div className="overlay" />

      <header className="topBar">
        <Link href="/" className="logo">
          <span className="logoIcon">G</span>
          GAME<span className="logoPurple">FROM</span>
        </Link>

        <Link href="/register" className="topRegister">
          ÜCRETSİZ KAYIT OL <span>↗</span>
        </Link>
      </header>

      <div className="content">
        <section className="hero">
          <div className="eyebrow">
            <span className="liveDot" />
            TÜRKİYE'NİN OYUN PAZARYERİ
          </div>

          <h1>
            Türkiye'nin
            <br />
            <span>Oyun Pazaryeri.</span>
          </h1>

          <p className="heroText">
            GameFrom ile oyun dünyasının kapılarını arala.
            Oyun hesaplarını keşfet, oyun paralarını bul,
            özel skin ve item ilanlarını incele.
            Oyuncuların buluştuğu yeni nesil pazaryerine katıl.
          </p>

          <div className="features">
            <div className="feature">
              <span className="featureIcon">✦</span>
              <div>
                <strong>Oyun Hesapları</strong>
                <small>Farklı oyunlardan ilanlar</small>
              </div>
            </div>

            <div className="feature">
              <span className="featureIcon">◈</span>
              <div>
                <strong>Oyun Paraları</strong>
                <small>Oyun içi para ilanları</small>
              </div>
            </div>

            <div className="feature">
              <span className="featureIcon">◆</span>
              <div>
                <strong>Skin ve Item'lar</strong>
                <small>Özel oyun eşyalarını keşfet</small>
              </div>
            </div>
          </div>

          <div className="heroBottom">
            <span>GAMEFROM</span>
            <span>OYUNCULARIN YENİ BULUŞMA NOKTASI</span>
          </div>
        </section>

        <section className="loginCard">
          <div className="cardTop">
            <div className="cardIcon">G</div>
            <span>GAMEFROM HESABI</span>
          </div>

          <h2>Tekrar hoş geldin!</h2>
          <p className="subtitle">
            Hesabına giriş yap ve oyun dünyasına katıl.
          </p>

          <form onSubmit={handleLogin}>
            <label>E-posta adresi</label>
            <input
              type="email"
              placeholder="ornek@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <div className="passwordLabel">
              <label>Şifre</label>
              <Link href="/register">Şifreni mi unuttun?</Link>
            </div>

            <input
              type="password"
              placeholder="Şifreni gir"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <label className="remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Oturumu açık tut</span>
            </label>

            <button className="loginButton" type="submit" disabled={loading}>
              {loading ? 'Giriş yapılıyor...' : 'GİRİŞ YAP　 →'}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <div className="separator">
            <span>VEYA ŞUNUNLA DEVAM ET</span>
          </div>

          <button className="googleButton" onClick={googleLogin} type="button">
            <span className="googleG">G</span>
            Google ile giriş yap
          </button>

          <div className="steamButton">
            <span>♨</span>
            Steam ile giriş
            <small>YAKINDA</small>
          </div>

          <div className="registerBottom">
            Henüz hesabın yok mu?
            <Link href="/register">Hemen kayıt ol</Link>
          </div>

          <div className="securityNote">
            <span>◈</span>
            Hesap güvenliğin bizim için önemli.
          </div>
        </section>
      </div>

      <footer className="footer">
        <span>© 2026 GAMEFROM — TÜM HAKLARI SAKLIDIR.</span>
        <nav>
          <Link href="/privacy">Gizlilik</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Koşulları</Link>
          <Link href="/cookies">Çerezler</Link>
        </nav>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .loginPage {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background: #080711;
          color: white;
          font-family: Arial, Helvetica, sans-serif;
          display: flex;
          flex-direction: column;
        }

        .backgroundImage {
          position: absolute;
          inset: 0;
          background-image: url('/gamefrom-login-hero.png');
          background-size: cover;
          background-position: center;
          transform: scale(1.02);
        }

        .overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, rgba(7,5,18,.96) 0%, rgba(8,5,20,.83) 43%, rgba(8,5,20,.48) 100%),
            linear-gradient(0deg, rgba(5,4,12,.85), transparent 45%);
        }

        .topBar,
        .content,
        .footer {
          position: relative;
          z-index: 2;
        }

        .topBar {
          min-height: 90px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,.09);
        }

        .logo {
          color: white;
          text-decoration: none;
          font-size: 24px;
          font-weight: 900;
          letter-spacing: 2px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .logoIcon,
        .cardIcon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #a855f7, #6d28d9);
          box-shadow: 0 0 25px rgba(168,85,247,.4);
          color: white;
          font-weight: 900;
        }

        .logoPurple {
          color: #bd79ff;
        }

        .topRegister {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 15px 25px;
          border-radius: 10px;
          color: white;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          background: linear-gradient(110deg, #9333ea, #6d28d9);
          box-shadow: 0 7px 28px rgba(147,51,234,.35);
          transition: .2s;
        }

        .topRegister:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 35px rgba(147,51,234,.5);
        }

        .topRegister span {
          font-size: 17px;
        }

        .content {
          flex: 1;
          width: 100%;
          max-width: 1500px;
          margin: auto;
          padding: 75px 7%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 430px;
          align-items: center;
          gap: 100px;
        }

        .hero {
          max-width: 680px;
          padding: 15px 0;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          border: 1px solid rgba(192,132,252,.35);
          background: rgba(126,34,206,.16);
          color: #d8b4fe;
          border-radius: 30px;
          padding: 12px 19px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .liveDot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c084fc;
          box-shadow: 0 0 12px #c084fc;
        }

        h1 {
          font-size: clamp(48px, 5.3vw, 78px);
          line-height: 1.12;
          letter-spacing: -3px;
          margin: 38px 0 25px;
          font-weight: 900;
        }

        h1 span {
          color: #bd79ff;
          text-shadow: 0 0 35px rgba(168,85,247,.35);
        }

        .heroText {
          max-width: 590px;
          color: #d0c9da;
          font-size: 17px;
          line-height: 2;
          margin: 0;
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          gap: 30px;
          margin-top: 55px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .featureIcon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(192,132,252,.3);
          border-radius: 13px;
          background: rgba(147,51,234,.15);
          color: #d8b4fe;
          font-size: 20px;
        }

        .feature strong,
        .feature small {
          display: block;
        }

        .feature strong {
          font-size: 13px;
        }

        .feature small {
          margin-top: 7px;
          color: #aaa2b9;
          font-size: 11px;
        }

        .heroBottom {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 85px;
          color: #9589a6;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .heroBottom span:first-child {
          color: #c084fc;
          font-weight: 900;
        }

        .loginCard {
          width: 100%;
          padding: 36px;
          border-radius: 23px;
          background: rgba(15,12,28,.91);
          border: 1px solid rgba(255,255,255,.13);
          box-shadow: 0 25px 90px rgba(0,0,0,.48);
          backdrop-filter: blur(22px);
        }

        .cardTop {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #c4a1ed;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          margin-bottom: 30px;
        }

        .cardIcon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
        }

        h2 {
          font-size: 30px;
          margin: 0 0 10px;
          letter-spacing: -.8px;
        }

        .subtitle {
          color: #aaa3b8;
          font-size: 13px;
          margin: 0 0 30px;
          line-height: 1.7;
        }

        form > label,
        .passwordLabel label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 10px;
          color: #e7e1ef;
        }

        form > input {
          width: 100%;
          height: 51px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 10px;
          background: rgba(255,255,255,.055);
          padding: 0 15px;
          color: white;
          outline: none;
          margin-bottom: 24px;
          font-size: 13px;
        }

        form > input:focus {
          border-color: #a855f7;
          box-shadow: 0 0 0 3px rgba(168,85,247,.12);
        }

        .passwordLabel {
          display: flex;
          justify-content: space-between;
        }

        .passwordLabel a {
          font-size: 11px;
          color: #c084fc;
          text-decoration: none;
        }

        .remember {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #c5bfd2;
          font-size: 12px;
          margin: 0 0 24px;
          cursor: pointer;
        }

        .remember input {
          accent-color: #a855f7;
          width: 15px;
          height: 15px;
        }

        .loginButton {
          width: 100%;
          height: 53px;
          border: none;
          border-radius: 10px;
          color: white;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          background: linear-gradient(100deg, #9333ea, #6d28d9);
          box-shadow: 0 8px 25px rgba(126,34,206,.3);
        }

        .loginButton:disabled {
          opacity: .6;
          cursor: wait;
        }

        .message {
          color: #fca5a5;
          font-size: 12px;
          margin-top: 14px;
        }

        .separator {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 27px 0;
          color: #82798f;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .separator:before,
        .separator:after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,.12);
        }

        .googleButton,
        .steamButton {
          width: 100%;
          height: 49px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 12px;
          font-weight: 700;
        }

        .googleButton {
          background: white;
          color: #222;
          border: none;
          cursor: pointer;
        }

        .googleG {
          font-size: 19px;
          font-weight: 900;
          color: #4285f4;
        }

        .steamButton {
          margin-top: 12px;
          color: #b9b2c5;
          background: rgba(255,255,255,.045);
          border: 1px solid rgba(255,255,255,.12);
        }

        .steamButton small {
          color: #c084fc;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .registerBottom {
          text-align: center;
          color: #aaa3b8;
          font-size: 12px;
          margin-top: 27px;
        }

        .registerBottom a {
          color: #c084fc;
          text-decoration: none;
          font-weight: 800;
          margin-left: 5px;
        }

        .securityNote {
          border-top: 1px solid rgba(255,255,255,.09);
          padding-top: 19px;
          margin-top: 24px;
          text-align: center;
          color: #898197;
          font-size: 10px;
        }

        .securityNote span {
          color: #c084fc;
          margin-right: 6px;
        }

        .footer {
          min-height: 68px;
          padding: 16px 7%;
          border-top: 1px solid rgba(255,255,255,.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #81788e;
          font-size: 10px;
        }

        .footer nav {
          display: flex;
          gap: 23px;
          flex-wrap: wrap;
        }

        .footer a {
          color: #aaa2b9;
          text-decoration: none;
        }

        @media (max-width: 1050px) {
          .content {
            grid-template-columns: minmax(0, 1fr) 400px;
            gap: 45px;
            padding-left: 5%;
            padding-right: 5%;
          }

          .features {
            gap: 20px;
          }
        }

        @media (max-width: 760px) {
          .topBar {
            padding: 0 20px;
            min-height: 75px;
          }

          .logo {
            font-size: 19px;
          }

          .topRegister {
            padding: 12px 14px;
            font-size: 9px;
          }

          .content {
            display: flex;
            flex-direction: column;
            padding: 55px 20px;
            gap: 45px;
          }

          .hero {
            text-align: center;
          }

          h1 {
            font-size: 47px;
            letter-spacing: -2px;
            margin-top: 30px;
          }

          .heroText {
            font-size: 14px;
            line-height: 1.8;
          }

          .features {
            justify-content: center;
            gap: 20px;
          }

          .heroBottom {
            justify-content: center;
            margin-top: 35px;
          }

          .loginCard {
            max-width: 430px;
            padding: 27px 23px;
          }

          .footer {
            flex-direction: column;
            gap: 17px;
            text-align: center;
          }

          .footer nav {
            justify-content: center;
            gap: 15px;
          }
        }
      `}</style>
    </main>
  );
}
