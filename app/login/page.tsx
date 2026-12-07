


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
      setMessage('Giriş başarısız: ' + error.message);
      return;
    }

    window.location.href = '/';
  }

  return (
    <main className="authPage">
      <div className="authTop">
        <Link href="/" className="brand">
          <span className="brandIcon">G</span>
          GAME<span>FROM</span>
        </Link>
        <div>
          Hesabın yok mu? <Link href="/register">Kayıt Ol ↗</Link>
        </div>
      </div>

      <div className="authLayout">
        <form className="authCard" onSubmit={handleLogin}>
          <div className="mobileBrand">GAMEFROM</div>
          <div className="welcomeIcon">👋</div>
          <h1>Tekrar Hoş Geldin!</h1>
          <p className="formSubtitle">
            Hesabına giriş yaparak devam et.
          </p>

          <label>E-posta adresin</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@mail.com"
            autoComplete="email"
            required
          />

          <label>Şifren</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifreni gir"
            autoComplete="current-password"
            required
          />

          <div className="rememberRow">
            <label className="rememberLabel">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Beni hatırla
            </label>
            <span className="rememberHint">Güvenli giriş</span>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap →'}
          </button>

          {message && <p className="errorMessage">{message}</p>}

          <div className="switchText">
            Hesabın yok mu? <Link href="/register">Kayıt Ol ↗</Link>
          </div>
        </form>

        <section className="heroPanel">
          <div className="heroBadge">🎮 GAMING MARKETPLACE</div>

          <h2>
            Oyun dünyasında
            <span> yeni bir seviye.</span>
          </h2>

          <p className="heroDescription">
            Oyun hesapları, oyun paraları ve özel item'lar
            tek bir pazaryerinde.
          </p>

          <div className="controllerArea">
            <div className="controllerGlow"></div>
            <div className="controller">🎮</div>
            <div className="floatingSymbol symbolOne">✦</div>
            <div className="floatingSymbol symbolTwo">◇</div>
            <div className="floatingSymbol symbolThree">＋</div>
          </div>

          <div className="featureGrid">
            <div>
              <span>♢</span>
              <strong>Güvenli alışveriş</strong>
              <small>Güven odaklı deneyim</small>
            </div>
            <div>
              <span>🎮</span>
              <strong>Oyuncular için</strong>
              <small>Oyun tutkunlarına özel</small>
            </div>
            <div>
              <span>▣</span>
              <strong>Kolay ilan</strong>
              <small>Ürünlerini sergile</small>
            </div>
          </div>
        </section>
      </div>

      <footer className="authFooter">
        <p>© 2026 GAMEFROM — Oyun dünyasının pazaryeri.</p>
        <nav>
          <Link href="/privacy">Gizlilik Politikası</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Koşulları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </nav>
      </footer>

      <style jsx>{`
        .authPage {
          min-height: 100vh;
          background: #080710;
          color: #fff;
          padding: 25px 5%;
          font-family: Arial, sans-serif;
        }
        .authTop {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1450px;
          margin: 0 auto 45px;
          font-size: 14px;
        }
        .brand {
          color: white;
          font-size: 25px;
          font-weight: 900;
          text-decoration: none;
        }
        .brand span:last-child { color: #a855f7; }
        .brandIcon {
          display: inline-grid;
          place-items: center;
          width: 36px;
          height: 36px;
          margin-right: 10px;
          border-radius: 10px;
          background: #7025dc;
          color: white !important;
        }
        a { color: #b66aff; text-decoration: none; }
        .authLayout {
          max-width: 1450px;
          margin: auto;
          display: grid;
          grid-template-columns: minmax(340px, 0.85fr) minmax(400px, 1.15fr);
          gap: 7%;
          align-items: center;
        }
        .authCard {
          background: linear-gradient(145deg, #15111f, #0e0b17);
          border: 1px solid #453064;
          border-radius: 22px;
          padding: 42px;
          box-shadow: 0 0 50px #701bd51a;
        }
        .mobileBrand { display: none; }
        .welcomeIcon { font-size: 30px; margin-bottom: 12px; }
        h1 { font-size: 32px; margin: 0 0 10px; }
        .formSubtitle { color: #aaa4b8; margin-bottom: 32px; }
        .authCard > label {
          display: block;
          margin: 20px 0 9px;
          font-size: 14px;
          color: #ded8e9;
        }
        .authCard > input {
          width: 100%;
          box-sizing: border-box;
          padding: 16px;
          border-radius: 11px;
          border: 1px solid #393047;
          background: #100d19;
          color: white;
          outline: none;
          font-size: 15px;
        }
        .authCard > input:focus { border-color: #a855f7; }
        .rememberRow {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 20px 0 25px;
          font-size: 13px;
        }
        .rememberLabel { display: flex; align-items: center; gap: 9px; cursor: pointer; }
        .rememberLabel input { accent-color: #8b35ed; width: 17px; height: 17px; }
        .rememberHint { color: #8e879b; }
        .authCard button {
          width: 100%;
          padding: 17px;
          border: 0;
          border-radius: 11px;
          color: white;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          background: linear-gradient(100deg, #852cf2, #5520dc);
        }
        .authCard button:disabled { opacity: .6; cursor: wait; }
        .errorMessage { color: #ff7777; font-size: 13px; }
        .switchText { text-align: center; margin-top: 25px; font-size: 14px; color: #bcb5c9; }
        .heroPanel { position: relative; padding: 35px 10px; overflow: hidden; }
        .heroBadge {
          display: inline-block;
          padding: 12px 19px;
          border: 1px solid #6933a0;
          background: #251438;
          border-radius: 30px;
          color: #d9b8ff;
          font-size: 12px;
          letter-spacing: 2px;
        }
        .heroPanel h2 { font-size: clamp(38px, 4.5vw, 65px); line-height: 1.08; margin: 30px 0 18px; }
        .heroPanel h2 span { display: block; color: #a855f7; }
        .heroDescription { max-width: 470px; color: #bcb5c9; font-size: 18px; line-height: 1.6; }
        .controllerArea {
          position: relative;
          height: 230px;
          display: grid;
          place-items: center;
        }
        .controllerGlow {
          position: absolute;
          width: 250px;
          height: 160px;
          border-radius: 50%;
          background: #7b22ed;
          filter: blur(85px);
          opacity: .55;
        }
        .controller {
          position: relative;
          font-size: 150px;
          filter: drop-shadow(0 0 25px #922cff);
          transform: rotate(-12deg);
        }
        .floatingSymbol { position: absolute; color: #b66aff; font-size: 36px; }
        .symbolOne { top: 20px; left: 20%; }
        .symbolTwo { top: 30px; right: 20%; }
        .symbolThree { bottom: 20px; right: 12%; }
        .featureGrid { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 15px; }
        .featureGrid div { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 10px; border-right: 1px solid #352742; }
        .featureGrid div:last-child { border: 0; }
        .featureGrid span { font-size: 27px; color: #b66aff; }
        .featureGrid strong { font-size: 13px; }
        .featureGrid small { color: #9b93a7; font-size: 11px; }
        .authFooter {
          max-width: 1450px;
          margin: 55px auto 0;
          padding: 22px 0;
          border-top: 1px solid #292232;
          color: #888;
          text-align: center;
          font-size: 12px;
        }
        .authFooter nav { display: flex; justify-content: center; flex-wrap: wrap; gap: 22px; margin-top: 15px; }
        .authFooter a { color: #aaa0ba; }
        @media (max-width: 850px) {
          .authPage { padding: 20px; }
          .authTop { margin-bottom: 25px; }
          .authLayout { grid-template-columns: 1fr; gap: 25px; max-width: 520px; }
          .authCard { padding: 28px 22px; }
          .heroPanel { padding: 25px 5px; }
          .heroPanel h2 { font-size: 42px; }
          .controllerArea { height: 170px; }
          .controller { font-size: 115px; }
          .authFooter { margin-top: 30px; }
        }
      `}</style>
    </main>
  );
}

