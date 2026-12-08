
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage('');

    if (!supabase) {
      setMessage('Bağlantı hatası. Lütfen daha sonra tekrar dene.');
      return;
    }

    if (username.trim().length < 3 || username.trim().length > 24) {
      setMessage('Kullanıcı adı 3-24 karakter arasında olmalıdır.');
      return;
    }

    if (password.length < 6) {
      setMessage('Şifren en az 6 karakter olmalıdır.');
      return;
    }

    if (password !== passwordAgain) {
      setMessage('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    if (!accepted) {
      setMessage('Devam etmek için koşulları kabul etmelisin.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            username: username.trim(),
          },
        },
      });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push('/');
        router.refresh();
        return;
      }

      setMessage(
        'Hesabın oluşturuldu! E-posta adresine gönderilen doğrulama bağlantısına tıklayarak hesabını aktifleştir.'
      );
      setLoading(false);
    } catch {
      setMessage('Bir bağlantı hatası oluştu. Tekrar dene.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white flex flex-col">

      <header className="h-20 border-b border-white/[0.08] flex items-center px-6 md:px-12">
        <Link href="/" className="inline-flex items-center">
          <img
            src="/gamefrom-logo.png"
            alt="GameFrom"
            className="w-[165px] h-auto object-contain"
          />
        </Link>

        <div className="ml-auto text-sm text-gray-400">
          Zaten hesabın var mı?{' '}
          <Link href="/login" className="text-purple-400 font-bold hover:text-purple-300">
            Giriş Yap
          </Link>
        </div>
      </header>

      <section className="flex-1 flex items-center justify-center px-5 py-12">

        <div className="w-full max-w-[480px]">

          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 text-purple-300 text-xs font-bold tracking-wider mb-5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              GAMEFROM TOPLULUĞU
            </div>

            <h1 className="text-3xl md:text-4xl font-black mb-3">
              Hesap Oluştur
            </h1>

            <p className="text-gray-400 text-sm">
              GameFrom dünyasına katıl, oyun pazarını keşfet.
            </p>
          </div>

          <div className="bg-[#12111b] border border-white/[0.09] rounded-2xl p-6 md:p-9 shadow-2xl">

            <div className="flex justify-center mb-7">
              <img
                src="/gamefrom-logo.png"
                alt="GameFrom"
                className="w-[190px] h-auto object-contain"
              />
            </div>

            <form onSubmit={handleRegister} className="space-y-5">

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Kullanıcı adı
                </label>

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Kullanıcı adını gir"
                  minLength={3}
                  maxLength={24}
                  required
                  autoComplete="username"
                  className="w-full h-12 px-4 rounded-xl bg-[#1c1a27] border border-white/10 outline-none focus:border-purple-500 transition text-white placeholder:text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  E-posta adresi
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  required
                  autoComplete="email"
                  className="w-full h-12 px-4 rounded-xl bg-[#1c1a27] border border-white/10 outline-none focus:border-purple-500 transition text-white placeholder:text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Şifre
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  minLength={6}
                  required
                  autoComplete="new-password"
                  className="w-full h-12 px-4 rounded-xl bg-[#1c1a27] border border-white/10 outline-none focus:border-purple-500 transition text-white placeholder:text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Şifre tekrar
                </label>

                <input
                  type="password"
                  value={passwordAgain}
                  onChange={(e) => setPasswordAgain(e.target.value)}
                  placeholder="Şifreni tekrar gir"
                  required
                  autoComplete="new-password"
                  className="w-full h-12 px-4 rounded-xl bg-[#1c1a27] border border-white/10 outline-none focus:border-purple-500 transition text-white placeholder:text-gray-500"
                />
              </div>

              <label className="flex items-start gap-3 text-sm text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 accent-purple-500"
                />

                <span>
                  <Link href="/terms" className="text-purple-400 hover:underline">
                    Kullanım koşullarını
                  </Link>
                  {' '}ve{' '}
                  <Link href="/privacy" className="text-purple-400 hover:underline">
                    gizlilik politikasını
                  </Link>
                  {' '}okudum ve kabul ediyorum.
                  {' '}
                  <Link href="/kvkk" className="text-purple-400 hover:underline">
                    KVKK
                  </Link>
                </span>
              </label>

              {message && (
                <div className="rounded-xl border border-purple-500/20 bg-purple-500/10 p-4 text-sm text-purple-200 leading-relaxed">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-13 min-h-[52px] rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold transition shadow-lg shadow-purple-900/20"
              >
                {loading ? 'Hesap oluşturuluyor...' : 'Hesap Oluştur →'}
              </button>

            </form>

            <div className="mt-7 pt-6 border-t border-white/[0.08] text-center text-sm text-gray-400">
              Zaten GameFrom hesabın var mı?{' '}
              <Link
                href="/login"
                className="text-purple-400 font-bold hover:text-purple-300"
              >
                Giriş Yap
              </Link>
            </div>

          </div>

          <p className="text-center text-xs text-gray-600 mt-7">
            © 2026 GameFrom. Tüm hakları saklıdır.
          </p>

        </div>
      </section>
    </main>
  );
}
