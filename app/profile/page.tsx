
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

type Profile = {
  username: string | null;
  role: string | null;
  created_at: string | null;
};

export default function ProfilePage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('Kullanıcı');
  const [createdAt, setCreatedAt] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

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

      const user = data.user;

      setEmail(user.email || '');
      setUsername(
        user.user_metadata?.username ||
        user.email?.split('@')[0] ||
        'Kullanıcı'
      );

      const { data: profile } = await supabase
        .from('profiles')
        .select('username, role, created_at')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        const p = profile as Profile;
        setUsername(p.username || user.user_metadata?.username || user.email?.split('@')[0] || 'Kullanıcı');
        setRole(p.role || 'Kullanıcı');
        setCreatedAt(p.created_at || '');
      }

      const { data: factors } = await supabase.auth.mfa.listFactors();

      setMfaEnabled(
        !!factors?.totp?.some((factor) => factor.status === 'verified')
      );

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  async function handleLogout() {
    if (!supabase) return;

    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Çıkış yapılamadı: ' + error.message);
      setLoggingOut(false);
      return;
    }

    router.replace('/');
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        Hesabın yükleniyor...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      <header className="border-b border-white/10 bg-[#11111b]">
        <div className="max-w-7xl mx-auto px-5 h-20 flex items-center justify-between">
          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[155px] h-auto"
            />
          </Link>

          <div className="flex gap-3">
            <Link href="/" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-sm">
              Ana Sayfa
            </Link>
            <Link href="/sell" className="px-4 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-bold">
              + İlan Ver
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-10">

        <div className="mb-9">
          <p className="text-purple-400 text-xs font-bold tracking-[3px]">
            GAMEFROM HESABI
          </p>
          <h1 className="text-3xl md:text-4xl font-black mt-3">
            Hesabım
          </h1>
          <p className="text-gray-400 mt-2">
            Hesap bilgilerini ve güvenlik durumunu yönet.
          </p>
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-6">

          <aside className="bg-[#14131e] border border-white/10 rounded-2xl p-6 h-fit">

            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-900 flex items-center justify-center text-3xl font-black mx-auto">
              {username.charAt(0).toUpperCase()}
            </div>

            <h2 className="text-center text-xl font-bold mt-5">
              {username}
            </h2>

            <p className="text-center text-gray-500 text-sm mt-2 break-all">
              {email}
            </p>

            <div className="mt-6 border-t border-white/10 pt-5 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Hesap türü</span>
                <span className="text-purple-300 font-bold">{role}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Durum</span>
                <span className="text-green-400 font-bold">Aktif</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full mt-7 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 py-3 font-bold text-sm disabled:opacity-50"
            >
              {loggingOut ? 'Çıkış yapılıyor...' : '↪ Çıkış Yap'}
            </button>
          </aside>

          <div className="space-y-6">

            <section className="bg-[#14131e] border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold">Hesap Bilgileri</h2>
              <p className="text-gray-500 text-sm mt-2">
                GameFrom hesabına ait bilgiler.
              </p>

              <div className="grid md:grid-cols-2 gap-4 mt-7">

                <div className="bg-[#1c1a27] rounded-xl p-5">
                  <p className="text-gray-500 text-xs mb-3">KULLANICI ADI</p>
                  <p className="font-bold">{username}</p>
                </div>

                <div className="bg-[#1c1a27] rounded-xl p-5">
                  <p className="text-gray-500 text-xs mb-3">E-POSTA</p>
                  <p className="font-bold break-all">{email}</p>
                </div>

                <div className="bg-[#1c1a27] rounded-xl p-5">
                  <p className="text-gray-500 text-xs mb-3">HESAP TÜRÜ</p>
                  <p className="font-bold">{role}</p>
                </div>

                <div className="bg-[#1c1a27] rounded-xl p-5">
                  <p className="text-gray-500 text-xs mb-3">KAYIT TARİHİ</p>
                  <p className="font-bold">
                    {createdAt
                      ? new Date(createdAt).toLocaleDateString('tr-TR')
                      : 'Bilgi bulunamadı'}
                  </p>
                </div>

              </div>
            </section>

            <section className="bg-[#14131e] border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold">Güvenlik Merkezi</h2>

              <p className="text-gray-500 text-sm mt-2">
                Hesabının güvenlik durumunu kontrol et.
              </p>

              <div className="mt-6 flex items-center justify-between gap-4 bg-[#1c1a27] rounded-xl p-5">
                <div>
                  <h3 className="font-bold">İki Faktörlü Doğrulama</h3>
                  <p className="text-gray-500 text-xs mt-2">
                    Google Authenticator ile ek hesap koruması.
                  </p>
                </div>

                <span className={`shrink-0 text-xs font-bold px-3 py-2 rounded-lg ${
                  mfaEnabled
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-yellow-500/10 text-yellow-400'
                }`}>
                  {mfaEnabled ? 'Aktif' : 'Aktif değil'}
                </span>
              </div>

              <div className="mt-4 bg-[#1c1a27] rounded-xl p-5">
                <h3 className="font-bold">Hesap güvenliği</h3>
                <p className="text-gray-500 text-xs mt-2">
                  Şifreni ve giriş bilgilerini kimseyle paylaşma.
                </p>
              </div>
            </section>

            <section className="bg-gradient-to-r from-[#291344] to-[#171124] border border-purple-500/20 rounded-2xl p-6">
              <h2 className="text-xl font-black">GameFrom'da satış yap!</h2>
              <p className="text-gray-300 text-sm mt-2">
                Oyun hesaplarını, oyun paralarını ve dijital ürünlerini satışa çıkar.
              </p>

              <Link
                href="/sell"
                className="inline-flex mt-5 bg-purple-600 hover:bg-purple-500 rounded-xl px-6 py-3 font-bold text-sm"
              >
                İlan Oluştur →
              </Link>
            </section>

          </div>
        </div>
      </div>

      <footer className="border-t border-white/10 py-7 text-center text-xs text-gray-600">
        © 2026 GameFrom. Tüm hakları saklıdır.
      </footer>
    </main>
  );
}
