

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import {
  UserRound,
  ShieldCheck,
  Smartphone,
  Mail,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  QrCode
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [phoneStep, setPhoneStep] = useState(false);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [qrCode, setQrCode] = useState('');

  const [tcStatus] = useState('Henüz doğrulanmadı');

  useEffect(() => {
    async function loadProfile() {
      if (!supabase) {
        router.replace('/login');
        return;
      }

      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      setEmail(data.user.email ?? '');
      setPhone(data.user.phone ?? '');

      const { data: factors } = await supabase.auth.mfa.listFactors();

      if (factors) {
        const activeFactor = factors.totp?.find(
          (factor) => factor.status === 'verified'
        );

        if (activeFactor) {
          setTwoFactorEnabled(true);
          setFactorId(activeFactor.id);
        }
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  async function sendPhoneCode() {
    setError('');
    setMessage('');

    if (!supabase) return;

    if (!newPhone.trim()) {
      setError('Lütfen telefon numaranı gir.');
      return;
    }

    const { error } = await supabase.auth.updateUser({
      phone: newPhone.trim(),
    });

    if (error) {
      setError(error.message);
      return;
    }

    setPhoneStep(true);
    setMessage('Doğrulama kodu gönderme isteği oluşturuldu.');
  }

  async function verifyPhone() {
    setError('');
    setMessage('');

    if (!supabase) return;

    const { error } = await supabase.auth.verifyOtp({
      phone: newPhone.trim(),
      token: phoneCode.trim(),
      type: 'phone_change',
    });

    if (error) {
      setError(error.message);
      return;
    }

    setPhone(newPhone.trim());
    setPhoneStep(false);
    setPhoneCode('');
    setMessage('Telefon numaran başarıyla doğrulandı!');
  }

  async function startTwoFactor() {
    setError('');
    setMessage('');

    if (!supabase) return;

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'GameFrom Güvenlik',
    });

    if (error) {
      setError(error.message);
      return;
    }

    setFactorId(data.id);
    setQrCode(data.totp.qr_code);

    setMessage('QR kodu güvenlik uygulamanla tara ve kodu gir.');
  }

  async function verifyTwoFactor() {
    setError('');
    setMessage('');

    if (!supabase || !factorId) return;

    const { data: challenge, error: challengeError } =
      await supabase.auth.mfa.challenge({
        factorId,
      });

    if (challengeError) {
      setError(challengeError.message);
      return;
    }

    setChallengeId(challenge.id);

    const { error } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: totpCode.trim(),
    });

    if (error) {
      setError(error.message);
      return;
    }

    setTwoFactorEnabled(true);
    setQrCode('');
    setTotpCode('');
    setMessage('İki faktörlü doğrulama başarıyla etkinleştirildi!');
  }

  async function disableTwoFactor() {
    setError('');
    setMessage('');

    if (!supabase || !factorId) return;

    const { error } = await supabase.auth.mfa.unenroll({
      factorId,
    });

    if (error) {
      setError(error.message);
      return;
    }

    setTwoFactorEnabled(false);
    setFactorId('');
    setMessage('İki faktörlü doğrulama kapatıldı.');
  }

  async function handleLogout() {
    if (!supabase) return;

    await supabase.auth.signOut();
    router.replace('/');
  }

  if (loading) {
    return (
      <main className="authPage">
        Hesap bilgileri yükleniyor...
      </main>
    );
  }

  const cardStyle = {
    background: '#171522',
    border: '1px solid #302943',
    borderRadius: '16px',
    padding: '22px',
    marginTop: '18px',
    textAlign: 'left' as const,
  };

  const inputStyle = {
    width: '100%',
    padding: '13px',
    borderRadius: '9px',
    border: '1px solid #403653',
    background: '#0f0d18',
    color: 'white',
    marginTop: '8px',
    marginBottom: '12px',
    boxSizing: 'border-box' as const,
  };

  const buttonStyle = {
    width: '100%',
    padding: '13px',
    borderRadius: '9px',
    border: 'none',
    background: '#8b5cf6',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
  };

  return (
    <main
      className="authPage"
      style={{ padding: '35px 15px', minHeight: '100vh' }}
    >
      <div
        style={{
          maxWidth: '650px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <div
          className="authCard"
          style={{
            maxWidth: 'none',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <h1 style={{ color: '#a78bfa' }}>GAMEFROM</h1>
          <h2>Hesap Merkezi</h2>
          <p>Hesap bilgilerini ve güvenlik ayarlarını yönet.</p>

          {message && (
            <div style={{
              background: '#123b2b',
              color: '#86efac',
              padding: '12px',
              borderRadius: '9px',
              marginTop: '15px',
            }}>
              <CheckCircle2 size={17} style={{ display: 'inline', marginRight: 7 }} />
              {message}
            </div>
          )}

          {error && (
            <div style={{
              background: '#451d28',
              color: '#fca5a5',
              padding: '12px',
              borderRadius: '9px',
              marginTop: '15px',
            }}>
              <AlertCircle size={17} style={{ display: 'inline', marginRight: 7 }} />
              {error}
            </div>
          )}

          <section style={cardStyle}>
            <h3><UserRound size={19} style={{ display: 'inline', marginRight: 8 }} />Hesap Bilgileri</h3>

            <label>E-posta adresin</label>
            <input
              style={inputStyle}
              type="email"
              value={email}
              readOnly
            />

            <label>Telefon numaran</label>
            <input
              style={inputStyle}
              value={phone || 'Henüz telefon eklenmedi'}
              readOnly
            />

            {phone && (
              <p style={{ color: '#86efac', fontSize: 13 }}>
                <CheckCircle2 size={15} style={{ display: 'inline', marginRight: 5 }} />
                Telefon numarası doğrulanmış
              </p>
            )}
          </section>

          <section style={cardStyle}>
            <h3><Smartphone size={19} style={{ display: 'inline', marginRight: 8 }} />Telefon Doğrulama</h3>
            <p style={{ color: '#aaa', fontSize: 14 }}>
              Telefon numaranı ekle ve SMS koduyla doğrula.
            </p>

            {!phoneStep ? (
              <>
                <label>Yeni telefon numarası</label>
                <input
                  style={inputStyle}
                  placeholder="+905xxxxxxxxx"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                />

                <button style={buttonStyle} onClick={sendPhoneCode}>
                  SMS Kodu Gönder
                </button>
              </>
            ) : (
              <>
                <label>SMS doğrulama kodu</label>
                <input
                  style={inputStyle}
                  placeholder="Gelen kodu gir"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                />

                <button style={buttonStyle} onClick={verifyPhone}>
                  Telefonu Doğrula
                </button>
              </>
            )}
          </section>

          <section style={cardStyle}>
            <h3><LockKeyhole size={19} style={{ display: 'inline', marginRight: 8 }} />İki Faktörlü Doğrulama</h3>

            <p style={{ color: '#aaa', fontSize: 14 }}>
              Hesabını ek bir güvenlik koduyla koru.
              Google Authenticator veya benzeri bir uygulama kullanabilirsin.
            </p>

            {twoFactorEnabled ? (
              <>
                <p style={{ color: '#86efac' }}>
                  <CheckCircle2 size={16} style={{ display: 'inline', marginRight: 6 }} />
                  İki faktörlü doğrulama açık.
                </p>

                <button
                  style={{ ...buttonStyle, background: '#9f3547' }}
                  onClick={disableTwoFactor}
                >
                  İki Faktörlü Doğrulamayı Kapat
                </button>
              </>
            ) : (
              <>
                {!qrCode ? (
                  <button style={buttonStyle} onClick={startTwoFactor}>
                    İki Faktörlü Doğrulamayı Kur
                  </button>
                ) : (
                  <>
                    <p style={{ color: '#ddd', fontSize: 14 }}>
                      QR kodunu Google Authenticator gibi bir uygulamayla tara.
                    </p>

                    <img
                      src={qrCode}
                      alt="İki faktörlü doğrulama QR kodu"
                      style={{
                        width: '190px',
                        maxWidth: '100%',
                        display: 'block',
                        margin: '15px auto',
                        background: 'white',
                        padding: '10px',
                        borderRadius: '10px',
                      }}
                    />

                    <label>Uygulamadaki 6 haneli kod</label>
                    <input
                      style={inputStyle}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="000000"
                      inputMode="numeric"
                      maxLength={6}
                    />

                    <button style={buttonStyle} onClick={verifyTwoFactor}>
                      Kodu Onayla ve Etkinleştir
                    </button>
                  </>
                )}
              </>
            )}
          </section>

          <section style={cardStyle}>
            <h3><ShieldCheck size={19} style={{ display: 'inline', marginRight: 8 }} />TC Kimlik Doğrulama</h3>

            <p style={{ color: '#aaa', fontSize: 14 }}>
              Kimlik doğrulama, güvenilir bir kimlik doğrulama sağlayıcısı
              üzerinden yapılacaktır.
            </p>

            <div style={{
              padding: '12px',
              borderRadius: '9px',
              background: '#292236',
              marginBottom: '12px',
            }}>
              <span style={{ color: '#fbbf24' }}>
                <AlertCircle size={16} style={{ display: 'inline', marginRight: 6 }} />
                {tcStatus}
              </span>
            </div>

            <button
              style={{
                ...buttonStyle,
                opacity: 0.55,
                cursor: 'not-allowed',
              }}
              disabled
            >
              Kimliğimi Doğrula — Yakında
            </button>

            <p style={{ color: '#888', fontSize: 12, marginTop: 12 }}>
              Kimlik doğrulama sağlayıcısı bağlanmadan TC kimlik numaranı
              bu sayfaya girme. Güvenliğin için henüz kimlik numarası
              toplamıyoruz.
            </p>
          </section>

          <section style={cardStyle}>
            <h3><ShieldCheck size={19} style={{ display: 'inline', marginRight: 8 }} />Hesap Durumu</h3>

            <p style={{ color: '#aaa', fontSize: 14 }}>
              E-posta: <span style={{ color: '#86efac' }}>Giriş yapılmış</span>
            </p>

            <p style={{ color: '#aaa', fontSize: 14 }}>
              Telefon: {phone ? 'Doğrulanmış' : 'Doğrulanmamış'}
            </p>

            <p style={{ color: '#aaa', fontSize: 14 }}>
              İki faktörlü doğrulama: {twoFactorEnabled ? 'Açık' : 'Kapalı'}
            </p>

            <p style={{ color: '#aaa', fontSize: 14 }}>
              Kimlik: Henüz doğrulanmadı
            </p>
          </section>

          <button
            onClick={handleLogout}
            style={{
              ...buttonStyle,
              background: '#a33445',
              marginTop: 20,
            }}
          >
            Çıkış Yap
          </button>

          <a
            href="/"
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: '20px',
              color: '#b77aff',
            }}
          >
            Ana sayfaya dön
          </a>
        </div>
      </div>
    </main>
  );
}

