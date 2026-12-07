
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage('Supabase bağlantısı bulunamadı.');
      return;
    }

    if (password.length < 6) {
      setMessage('Şifren en az 6 karakter olmalı.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    if (!accepted) {
      setMessage('Devam etmek için koşulları kabul etmelisin.');
      return;
    }

    setLoading(true);
    setMessage('');

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        },
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      'Kayıt isteğin alındı! E-posta adresine doğrulama bağlantısı gönderildiyse gelen kutunu kontrol et.'
    );
  }

  return (
    <main className="registerPage">
      <div className="backgroundImage" />
      <div className="overlay" />

      <header className="topBar">
        <Link href="/" className="logo">
          <span className="logoIcon">G</span>
          GAME<span className="logoPurple">FROM</span>
        </Link>

        <div className="topRight">
          <span>Zaten hesabın var mı?</span>
          <Link href="/login" className="topButton">
            GİRİŞ YAP <span>→</span>
          </Link>
        </div>
      </header>

      <div className="content">
        <section className="hero">
          <div className="eyebrow">
            <span className="liveDot" />
            TÜRKİYE'NİN OYUN PAZARYERİ
          </div>

          <h1>
            Oyun dünyasına
            <br />
            <span>sen de katıl.</span>
          </h1>

          <p className="heroText">
            GameFrom'da oyun hesaplarını keşfet, oyun paralarını bul,
            özel skin ve item ilanlarını incele. Oyuncuların
            buluştuğu yeni nesil pazaryerinde yerini al.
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

        <section className="registerCard">
          <div className="cardTop">
            <div className="cardIcon">G</div>
            <span>GAMEFROM HESABI</span>
          </div>

          <h2>Aramıza katıl!</h2>
          <p className="subtitle">
            Ücretsiz hesabını oluştur ve keşfetmeye başla.
          </p>

          <form onSubmit={handleRegister}>
            <label>Kullanıcı adı</label>
            <input
              type="text"
              placeholder="Kullanıcı adın"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />

            <label>E-posta adresi</label>
            <input
              type="email"
              placeholder="ornek@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label>Şifre</label>
            <input
              type="password"
              placeholder="En az 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <label>Şifreyi tekrar gir</label>
            <input
              type="password"
              placeholder="Şifreni tekrar yaz"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <label className="accept">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <span>
                <Link href="/terms">Kullanım Koşulları</Link> ve{' '}
                <Link href="/privacy">Gizlilik Politikası</Link>'nı
                okudum ve kabul ediyorum.
              </span>
            </label>

            <button
              className="registerButton"
              type="submit"
              disabled={loading}
            >
              {loading ? 'HESAP OLUŞTURULUYOR...' : 'HESAP OLUŞTUR　 →'}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <div className="separator">
            <span>HESABIN ZATEN VAR MI?</span>
          </div>

          <Link href="/login" className="loginButton">
            GİRİŞ YAP
          </Link>

          <div className="securityNote">
            <span>◈</span>
            GameFrom'a katıl, oyun dünyasını keşfet.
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

        .registerPage {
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
        }

        .overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, rgba(7,5,18,.96), rgba(8,5,20,.82) 48%, rgba(8,5,20,.48)),
            linear-gradient(0deg, rgba(5,4,12,.85), transparent 45%);
        }

        .topBar, .content, .footer {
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

        .logoIcon, .cardIcon {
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

        .topRight {
          display: flex;
          align-items: center;
          gap: 17px;
          color: #c4bfd0;
          font-size: 12px;
        }

        .topButton, .registerButton, .loginButton {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          height: 51px;
          padding: 0 25px;
          border-radius: 10px;
          color: white;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          background: linear-gradient(110deg, #9333ea, #6d28d9);
          border: none;
          box-shadow: 0 7px 28px rgba(147,51,234,.3);
          cursor: pointer;
        }

        .topButton {
          height: 48px;
        }

        .content {
          flex: 1;
          width: 100%;
          max-width: 1500px;
          margin: auto;
          padding: 65px 7%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 440px;
          align-items: center;
          gap: 90px;
        }

        .hero {
          max-width: 680px;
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
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          gap: 28px;
          margin-top: 50px;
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

        .feature strong, .feature small {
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
          margin-top: 75px;
          color: #9589a6;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .heroBottom span:first-child {
          color: #c084fc;
          font-weight: 900;
        }

        .registerCard {
          width: 100%;
          padding: 32px 35px;
          border-radius: 23px;
          background: rgba(15,12,28,.92);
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
          margin-bottom: 24px;
        }

        .cardIcon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
        }

        h2 {
          font-size: 29px;
          margin: 0 0 9px;
        }

        .subtitle {
          color: #aaa3b8;
          font-size: 13px;
          margin: 0 0 24px;
        }

        form > label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 8px;
          color: #e7e1ef;
        }

        form > input {
          width: 100%;
          height: 46px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 10px;
          background: rgba(255,255,255,.055);
          padding: 0 14px;
          color: white;
          outline: none;
          margin-bottom: 17px;
          font-size: 13px;
        }

        form > input:focus {
          border-color: #a855f7;
          box-shadow: 0 0 0 3px rgba(168,85,247,.12);
        }

        .accept {
          display: flex !important;
          align-items: flex-start;
          gap: 9px;
          color: #bcb4ca !important;
          font-size: 11px !important;
          line-height: 1.7;
          margin: 4px 0 20px;
          cursor: pointer;
        }

        .accept input {
          margin-top: 3px;
          accent-color: #a855f7;
        }

        .accept a {
          color: #c084fc;
          text-decoration: none;
        }

        .registerButton {
          width: 100%;
          height: 52px;
        }

        .registerButton:disabled {
          opacity: .6;
          cursor: wait;
        }

        .message {
          color: #d8b4fe;
          font-size: 12px;
          line-height: 1.6;
          margin-top: 15px;
        }

        .separator {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 23px 0;
          color: #82798f;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .separator:before, .separator:after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,.12);
        }

        .loginButton {
          width: 100%;
          height: 48px;
          background: rgba(255,255,255,.06);
          border: 1px solid rgba(255,255,255,.15);
          box-shadow: none;
        }

        .securityNote {
          border-top: 1px solid rgba(255,255,255,.09);
          padding-top: 17px;
          margin-top: 20px;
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
            grid-template-columns: minmax(0, 1fr) 410px;
            gap: 40px;
            padding-left: 5%;
            padding-right: 5%;
          }

          .features {
            gap: 17px;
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

          .topRight > span {
            display: none;
          }

          .topButton {
            height: 42px;
            padding: 0 14px;
            font-size: 10px;
          }

          .content {
            display: flex;
            flex-direction: column;
            padding: 45px 20px;
            gap: 40px;
          }

          .hero {
            text-align: center;
          }

          h1 {
            font-size: 46px;
            letter-spacing: -2px;
            margin-top: 28px;
          }

          .heroText {
            font-size: 14px;
            line-height: 1.8;
          }

          .features {
            justify-content: center;
            gap: 18px;
          }

          .heroBottom {
            justify-content: center;
            margin-top: 30px;
          }

          .registerCard {
            max-width: 440px;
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
