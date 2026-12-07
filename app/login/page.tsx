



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

  async function socialLogin(provider: 'google' | 'discord') {
    if (!supabase) {
      setMessage('Supabase bağlantısı bulunamadı.');
      return;
    }

    setMessage('');
    window.localStorage.setItem(
      'gamefrom-remember-session',
      rememberMe ? 'true' : 'false'
    );

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) setMessage(error.message);
  }

  return (
    <main className="loginPage">
      <header className="topBar">
        <Link href="/" className="logo">
          <span className="logoMark">G</span>
          GAME<span>FROM</span>
        </Link>
        <div>Hesabın yok mu? <Link href="/register">Kayıt Ol ↗</Link></div>
      </header>

      <div className="mainLayout">
        <section className="loginCard">
          <h1>Tekrar Hoş Geldin! 👋</h1>
          <p className="subtitle">Hesabına giriş yaparak devam et.</p>

          <form onSubmit={handleLogin}>
            <label>E-posta adresin</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="E-posta adresin"
              autoComplete="email"
              required
            />

            <label>Şifren</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Şifren"
              autoComplete="current-password"
              required
            />

            <div className="remember">
              <label className="rememberCheck">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                />
                Beni hatırla
              </label>
              <span>Güvenli giriş</span>
            </div>

            <button className="mainButton" type="submit" disabled={loading}>
              {loading ? 'Giriş yapılıyor...' : '↪　Giriş Yap'}
            </button>
          </form>

          {message && <p className="error">{message}</p>}

          <div className="orLine"><span>veya</span></div>

          <div className="socialButtons">
            <button type="button" onClick={() => socialLogin('google')}>
              <b className="googleIcon">G</b>
              Google ile giriş
            </button>
            <button type="button" onClick={() => socialLogin('discord')}>
              <b className="discordIcon">◈</b>
              Discord ile giriş
            </button>
            <button type="button" disabled title="Steam entegrasyonu henüz kurulmadı">
              <b>♨</b>
              Steam ile giriş · Yakında
            </button>
          </div>

          <div className="mobileRegister">
            Hesabın yok mu? <Link href="/register">Kayıt Ol ↗</Link>
          </div>
        </section>

        <section className="hero">
          <div className="heroBadge">🎮　GAMING MARKETPLACE</div>

          <h2>
            Oyun dünyasında
            <span> yeni bir seviye.</span>
          </h2>

          <p>
            Oyun hesapları, oyun paraları ve özel item'lar
            tek bir pazaryerinde.
          </p>

          <div className="heroImage">
            <img
              src="/gamefrom-login-hero.png"
              alt="GameFrom neon mor ışıklı oyun kolu"
            />
          </div>

          <div className="features">
            <div><span>♢</span><b>Güvenli</b><small>alışveriş deneyimi</small></div>
            <div><span>🎮</span><b>Oyuncular için</b><small>tasarlandı</small></div>
            <div><span>▣</span><b>Kolay ilan</b><small>oluşturma</small></div>
          </div>
        </section>
      </div>

      <footer className="footer">
        <p>© 2026 GAMEFROM — Oyun dünyasının pazaryeri.</p>
        <nav>
          <Link href="/privacy">Gizlilik Politikası</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Koşulları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </nav>
      </footer>

      <style jsx>{`
        .loginPage {
          min-height: 100vh;
          box-sizing: border-box;
          padding: 25px 4%;
          background: #080610;
          color: white;
          font-family: Arial, sans-serif;
        }
        .topBar {
          max-width: 1500px;
          margin: 0 auto 45px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 14px;
        }
        .logo {
          color: white;
          font-size: 27px;
          font-weight: 900;
          text-decoration: none;
        }
        .logo > span:last-child { color: #a34cff; }
        .logoMark {
          display: inline-grid;
          place-items: center;
          width: 38px;
          height: 38px;
          background: #7628e8;
          border-radius: 10px;
          margin-right: 9px;
        }
        a { color: #b66aff; text-decoration: none; }
        .mainLayout {
          max-width: 1500px;
          margin: auto;
          display: grid;
          grid-template-columns: minmax(390px, 0.8fr) minmax(450px, 1.2fr);
          gap: 5%;
          align-items: center;
        }
        .loginCard {
          padding: 40px;
          background: linear-gradient(145deg, #100d19, #100b1a);
          border: 1px solid #493365;
          border-radius: 22px;
          box-shadow: 0 0 45px #7124c51a;
        }
        .loginCard h1 { font-size: 31px; margin: 0 0 10px; }
        .subtitle { color: #aaa3b7; margin: 0 0 35px; }
        .loginCard form > label {
          display: block;
          margin: 20px 0 9px;
          font-size: 14px;
        }
        .loginCard form > input {
          width: 100%;
          box-sizing: border-box;
          padding: 16px;
          border: 1px solid #393047;
          border-radius: 11px;
          background: #0c0a14;
          color: white;
          outline: none;
        }
        .loginCard form > input:focus { border-color: #a34cff; }
        .remember {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 20px 0 25px;
          color: #aaa3b7;
          font-size: 13px;
        }
        .rememberCheck { display: flex; align-items: center; gap: 8px; cursor: pointer; }
        .rememberCheck input { accent-color: #922cff; width: 17px; height: 17px; }
        .mainButton {
          width: 100%;
          padding: 17px;
          border: 0;
          border-radius: 11px;
          background: linear-gradient(100deg, #9233f5, #5720df);
          color: white;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
        }
        .mainButton:disabled { opacity: .6; }
        .error { color: #ff7777; font-size: 13px; }
        .orLine {
          display: flex;
          align-items: center;
          gap: 14px;
          color: #aaa3b7;
          margin: 24px 0;
          font-size: 13px;
        }
        .orLine:before, .orLine:after {
          content: '';
          flex: 1;
          height: 1px;
          background: #393047;
        }
        .socialButtons { display: grid; gap: 10px; }
        .socialButtons button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 13px;
          border: 1px solid #393047;
          border-radius: 10px;
          background: #100d19;
          color: white;
          cursor: pointer;
        }
        .socialButtons button:hover { border-color: #9b4cf2; }
        .socialButtons button:disabled { opacity: .45; cursor: not-allowed; }
        .googleIcon { color: #4285f4; font-size: 20px; }
        .discordIcon { color: #7289da; font-size: 20px; }
        .mobileRegister { display: none; }
        .hero { position: relative; min-width: 0; }
        .heroBadge {
          display: inline-block;
          padding: 12px 19px;
          border: 1px solid #60318e;
          border-radius: 30px;
          background: #20132e;
          color: #d9b8ff;
          font-size: 12px;
          letter-spacing: 1px;
        }
        .hero h2 {
          font-size: clamp(38px, 4.5vw, 65px);
          line-height: 1.08;
          margin: 30px 0 18px;
        }
        .hero h2 span { display: block; color: #a34cff; }
        .hero > p {
          max-width: 480px;
          color: #bcb5c9;
          font-size: 18px;
          line-height: 1.6;
        }
        .heroImage {
          width: 100%;
          height: 330px;
          margin: 5px 0;
          overflow: hidden;
          position: relative;
        }
        .heroImage img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 65% center;
          mix-blend-mode: screen;
          -webkit-mask-image: linear-gradient(to right, transparent 0%, black 18%, black 100%);
          mask-image: linear-gradient(to right, transparent 0%, black 18%, black 100%);
        }
        .features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          margin-top: 8px;
        }
        .features div {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          text-align: center;
          padding: 10px;
          border-right: 1px solid #382743;
        }
        .features div:last-child { border: 0; }
        .features span { color: #b66aff; font-size: 27px; }
        .features b { font-size: 13px; }
        .features small { color: #9b93a7; font-size: 11px; }
        .footer {
          max-width: 1500px;
          margin: 45px auto 0;
          padding-top: 20px;
          border-top: 1px solid #292232;
          text-align: center;
          color: #888;
          font-size: 12px;
        }
        .footer nav {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 22px;
          margin-top: 15px;
        }
        .footer a { color: #aaa0ba; }
        @media (max-width: 900px) {
          .loginPage { padding: 20px; }
          .topBar { margin-bottom: 25px; }
          .mainLayout { grid-template-columns: 1fr; max-width: 540px; gap: 30px; }
          .loginCard { padding: 28px 22px; }
          .hero { padding: 10px 0; }
          .hero h2 { font-size: 42px; }
          .heroImage { height: 230px; }
          .footer { margin-top: 25px; }
        }
        @media (max-width: 480px) {
          .topBar { font-size: 12px; }
          .logo { font-size: 20px; }
          .loginCard h1 { font-size: 25px; }
          .features b { font-size: 11px; }
        }
      `}</style>
    </main>
  );
}

}

