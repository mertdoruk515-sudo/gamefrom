'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search, ShoppingCart, UserRound, Gamepad2,
  Coins, Gem, ArrowRight, SlidersHorizontal, X, MessageCircle, ChevronDown, LogOut, Headphones, Wallet, ShoppingBag, PlusCircle, ShieldCheck, Bell, Volume2, VolumeX
} from 'lucide-react';
import { supabase } from '../lib/supabase';

type Product = {
  id: string | number;
  title: string;
  description?: string;
  created_at?: string;
  game?: string;
  category?: string;
  price: number;
  image?: string;
  image_url?: string;
  image_urls?: string[];
};

const games = [
  {
    name: 'Valorant',
    desc: 'VP ve oyun hesapları',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1000&q=90'
  },
  {
    name: 'PUBG Mobile',
    desc: 'UC ve oyun hesapları',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg'
  },
  {
    name: 'Counter-Strike 2',
    desc: 'Skin ve itemler',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg'
  },
  {
    name: 'GTA V',
    desc: 'Hesaplar ve ürünler',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg'
  },
  {
    name: 'Minecraft',
    desc: 'Hesaplar ve ürünler',
    image: 'https://images.unsplash.com/photo-1607513746994-51f730a44832?w=1000&q=90'
  },
  {
    name: 'Apex Legends',
    desc: 'Hesaplar ve içerikler',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1172470/header.jpg'
  },
  {
    name: 'Elden Ring',
    desc: 'Oyun ürünleri',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg'
  },
  {
    name: 'Cyberpunk 2077',
    desc: 'Hesaplar ve ürünler',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg'
  },
];

const categories = [
  { name: 'Oyun Parası', desc: 'UC, VP ve oyun içi para', icon: Coins },
  { name: 'Oyun Hesapları', desc: 'Hazır oyun hesapları', icon: Gamepad2 },
  { name: 'Skin & Item', desc: 'Özel kostümler ve itemler', icon: Gem },
];

const weaponGroups = {
  Tabancalar: ['Glock-18','USP-S','P2000','P250','Desert Eagle','Dual Berettas','Five-SeveN','Tec-9','CZ75-Auto','R8 Revolver'],
  Tüfekler: ['AK-47','M4A4','M4A1-S','FAMAS','Galil AR','AUG','SG 553','AWP','SSG 08','SCAR-20','G3SG1'],
  SMG: ['MAC-10','MP9','MP7','MP5-SD','UMP-45','P90','PP-Bizon'],
  Ağır: ['Nova','XM1014','MAG-7','Sawed-Off','M249','Negev'],
  Bıçaklar: ['Bayonet','Bowie Knife','Butterfly Knife','Classic Knife','Falchion Knife','Flip Knife','Gut Knife','Huntsman Knife','Karambit','Kukri Knife','M9 Bayonet','Navaja Knife','Nomad Knife','Paracord Knife','Shadow Daggers','Skeleton Knife','Stiletto Knife','Survival Knife','Talon Knife','Ursus Knife'],
  Eldivenler: ['Sport Gloves','Driver Gloves','Hand Wraps','Moto Gloves','Specialist Gloves','Hydra Gloves','Bloodhound Gloves','Broken Fang Gloves'],
  Diğer: ['Zeus x27','Sticker','Charm','Ajan','Kasa','Anahtar','Müzik Kiti','Graffiti','Pin','Name Tag']
};
const normalize = (v?: string) => (v || '').toLocaleLowerCase('tr-TR').trim();
const categoryKey = (v?: string) => ['skin & item','skin ve item'].includes(normalize(v)) ? 'skin item' : normalize(v);
const gameKey = (v?: string) => { const k = normalize(v); return ['cs2','counter-strike 2','counter strike 2'].includes(k) ? 'cs2' : ['pubg','pubg mobile'].includes(k) ? 'pubg' : k; };

type GFNotice = { id: string; title: string; content: string; link: string | null; is_read: boolean; created_at: string };

function NotificationCenter({ userId }: { userId: string }) {
  const [items, setItems] = useState<GFNotice[]>([]);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const enabled = useRef(true);
  const root = useRef<HTMLDivElement>(null);
  const refreshRef = useRef<() => Promise<void>>(async () => {});
  const [audioMessage, setAudioMessage] = useState('');
  async function unlockAudio(): Promise<AudioContext | null> {
    try {
      if (!audio.current || audio.current.state === 'closed') audio.current = new AudioContext();
      const ctx = audio.current;
      if (ctx.state !== 'running') {
        await Promise.race([ctx.resume(), new Promise<void>(resolve => window.setTimeout(resolve, 1500))]);
      }
      if (audio.current !== ctx) return null;
      const running = ctx.state === 'running';
      setReady(running);
      return running ? ctx : null;
    } catch { setReady(false); return null; }
  }
  async function play(test = false) {
    if (!enabled.current && !test) return;
    const ctx = await unlockAudio();
    if (!ctx) { setAudioMessage('Ses engellendi. Sesi test et butonuna bas.'); return; }
    if (!enabled.current && !test) return;
    try {
      [740, 988].forEach((frequency, i) => {
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        const start = ctx.currentTime + 0.03 + i * 0.19;
        osc.type = 'sine'; osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.30, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        osc.start(start); osc.stop(start + 0.26);
      });
      setAudioMessage(test ? 'Test sesi gönderildi. Duyamıyorsan sekme ve cihaz sesini kontrol et.' : '');
    } catch { setReady(false); setAudioMessage('Ses oynatılamadı. Tekrar test et.'); }
  }
  useEffect(() => {
    try { enabled.current = localStorage.getItem('gamefrom-notification-sound') !== 'off'; } catch {}
    setSound(enabled.current);
    const unlock = () => { if (enabled.current) void unlockAudio(); };
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      const ctx = audio.current; audio.current = null;
      if (ctx) void ctx.close().catch(() => {});
    };
  }, []);
  useEffect(() => {
    const client = supabase; if (!client || !userId) return;
    let active = true; let version = 0; let initialized = false;
    const seen = new Set<string>();
    async function refresh() {
      if (!client || !active) return;
      const v = ++version;
      const [rows, total] = await Promise.all([
        client.from('notifications').select('id,title,content,link,is_read,created_at').eq('user_id', userId).order('created_at', {ascending:false}).limit(100),
        client.from('notifications').select('id', {count:'exact',head:true}).eq('user_id',userId).eq('is_read',false)
      ]);
      if (!active || v !== version) return;
      if (rows.error || total.error) { setError('Bildirimler yüklenemedi.'); return; }
      const next = (rows.data || []) as GFNotice[];
      const fresh = initialized && next.some(n => !n.is_read && !seen.has(n.id));
      next.forEach(n => seen.add(n.id)); initialized = true;
      setItems(next); setCount(total.count || 0); setError('');
      if (fresh) void play();
    }
    refreshRef.current = refresh;
    const channel = client.channel('home-notifications-'+userId).on('postgres_changes', {event:'*',schema:'public',table:'notifications',filter:'user_id=eq.'+userId}, () => { void refresh(); }).subscribe(status => { if(status==='SUBSCRIBED') void refresh(); });
    void refresh(); const timer = window.setInterval(() => { void refresh(); }, 10000);
    return () => { active=false; window.clearInterval(timer); void client.removeChannel(channel); };
  }, [userId]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if(e.key==='Escape') setOpen(false); };
    document.addEventListener('pointerdown',outside); document.addEventListener('keydown',escape);
    return () => { document.removeEventListener('pointerdown',outside); document.removeEventListener('keydown',escape); };
  }, [open]);
  function toggleSound() {
    const next = !enabled.current; enabled.current=next; setSound(next);
    try { localStorage.setItem('gamefrom-notification-sound',next?'on':'off'); } catch {}
    setAudioMessage('');
    if(next) void play(true);
  }
  async function mark(id?: string) {
    if(!supabase || busy) return false;
    setBusy(true);
    try {
      let q=supabase.from('notifications').update({is_read:true}).eq('user_id',userId).eq('is_read',false);
      if(id) q=q.eq('id',id);
      const {error:err}=await q; if(err) throw err;
      await refreshRef.current(); return true;
    } catch {setError('Bildirim okundu olarak işaretlenemedi.');return false;} finally {setBusy(false);}
  }
  const router=useRouter();
  return <div ref={root} className="relative shrink-0">
    <button type="button" aria-label={`Bildirimler, ${count} okunmamış`} aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="relative flex items-center justify-center w-11 h-11 rounded-xl border border-white/10 bg-[#1b1824] hover:bg-purple-500/20"><Bell size={21} className="text-purple-300"/>{count>0&&<span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full min-w-[20px] h-5 px-1 text-[10px] font-bold flex items-center justify-center">{count>99?'99+':count}</span>}</button>
    {open&&<section aria-label="Bildirim merkezi" className="fixed left-3 right-3 top-[112px] md:absolute md:left-auto md:right-0 md:top-full md:mt-2 md:w-[380px] z-[70] bg-[#1b1824] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10"><div className="flex items-center justify-between gap-2"><h2 className="font-bold text-lg">Bildirimler</h2><button type="button" onClick={toggleSound} className="flex items-center gap-1 text-xs text-purple-300" aria-pressed={sound}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>} {sound?'Ses açık':'Ses kapalı'}</button><button type="button" onClick={()=>setOpen(false)} aria-label="Kapat"><X size={18}/></button></div><div className="flex justify-between items-center mt-3 text-xs"><span className="text-gray-400">{count} okunmamış</span><button disabled={busy||count===0} onClick={()=>void mark()} className="text-purple-300 disabled:opacity-40">Tümünü okundu işaretle</button></div><div className="mt-3 flex items-center justify-between gap-2"><button type="button" onClick={()=>void play(true)} className="flex items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-xs font-bold"><Volume2 size={15}/> Sesi test et</button><span className="text-xs text-gray-400">{!sound?'Ses kapalı':ready?'Ses bağlantısı hazır':'Ses etkinleştirilmeli'}</span></div>{audioMessage&&<p role="status" className="text-xs text-purple-300 mt-2">{audioMessage}</p>}</div>
      {error&&<p role="alert" className="p-3 text-red-300 text-xs">{error}</p>}
      <div className="max-h-[55vh] overflow-y-auto">{items.length===0?<p className="p-8 text-center text-gray-400 text-sm">Henüz bildirim yok.</p>:items.map(n=><button key={n.id} type="button" disabled={busy} onClick={async()=>{if(!n.is_read&&!(await mark(n.id)))return;setOpen(false);if(n.link&&/^\/(?:orders|profile|messages\/[a-zA-Z0-9-]+|product\/[a-zA-Z0-9-]+)$/.test(n.link))router.push(n.link);}} className={'w-full text-left flex gap-3 p-4 border-b border-white/5 hover:bg-white/5 '+(!n.is_read?'bg-purple-500/10':'')}><Bell size={18} className="text-purple-400 shrink-0 mt-1"/><span className="min-w-0 flex-1"><span className="block font-bold text-sm break-words">{n.title}</span><span className="block text-xs text-gray-400 mt-1 break-words">{n.content}</span><span className="block text-[10px] text-gray-500 mt-2">{new Date(n.created_at).toLocaleString('tr-TR')}</span></span>{!n.is_read&&<span className="w-2 h-2 rounded-full bg-purple-400 shrink-0 mt-2"/>}</button>)}</div><p className="p-3 text-center text-xs text-gray-400">Son 100 bildirim</p>
    </section>}
  </div>;
}

export default function HomePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState('');
  const [weapon, setWeapon] = useState('');
  const [skin, setSkin] = useState('');
  const [wear, setWear] = useState('');
  const [admin, setAdmin] = useState(false);
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('new');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(false);
  const [userId, setUserId] = useState('');
  const [unread, setUnread] = useState(0);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [result] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .limit(100)
      ]);

      if (!result.error) {
        setProducts((result.data || []) as Product[]);
      } else {
        console.error(result.error);
      }

      
      setLoading(false);
    }

    load();
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUser(!!session?.user);
      setUserId(session?.user.id || '');
      if (!session) setAccountOpen(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const client = supabase;
    setUnread(0);
    if (!client || !userId) return;
    let active = true;
    let version = 0;
    async function refresh() {
      if (!client || !active) return;
      const request = ++version;
      const { count, error } = await client.from('messages')
        .select('id', { count: 'exact', head: true })
        .neq('sender_id', userId).is('read_at', null);
      if (!active || request !== version) return;
      if (!error) setUnread(count || 0);
      else console.error('Mesaj sayacı:', error);
    }
    const channel = client.channel(`home-unread-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => { void refresh(); })
      .subscribe(status => { if (status === 'SUBSCRIBED') void refresh(); });
    void refresh();
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 10000);
    const visible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', visible);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
      void client.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    setAdmin(false);
    if (!supabase || !userId) return;
    let active = true;
    supabase.rpc('is_admin').then(({data,error}) => { if (active) setAdmin(!error && data === true); });
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    const client = supabase;
    setPendingOrders(0);
    if (!client || !userId) return;
    let active = true;
    let version = 0;
    async function refresh() {
      if (!client || !active) return;
      const request = ++version;
      const { count, error } = await client.from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('seller_id', userId).eq('status', 'pending');
      if (active && request === version && !error) setPendingOrders(count || 0);
    }
    void refresh();
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 10000);
    const visible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', visible);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, [userId]);

  function resetFilters() {
    setCategory(''); setSelectedGame(''); setWeapon(''); setSkin(''); setWear(''); setMinPrice(''); setMaxPrice(''); setSort('new');
  }
  function selectGame(value: string) { setSelectedGame(value); setWeapon(''); setSkin(''); setWear(''); }

  async function logout() {
    if (!supabase || loggingOut) return;
    setLoggingOut(true);
    setLogoutError('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setAccountOpen(false);
      setMobileMenu(false);
      router.refresh();
    } catch {
      setLogoutError('Çıkış yapılamadı. Tekrar dene.');
    } finally { setLoggingOut(false); }
  }

  const unreadBadge = unread > 0 ? (
    <span className="bg-red-600 text-white rounded-full min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center text-[10px] font-bold" aria-label={`${unread} okunmamış mesaj`}>{unread > 99 ? '99+' : unread}</span>
  ) : null;

  const orderBadge = pendingOrders > 0 ? <span className="ml-auto bg-red-600 text-white rounded-full min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center text-[10px] font-bold" title="Bekleyen satış siparişleri" aria-label={`${pendingOrders} bekleyen satış siparişi`}>{pendingOrders > 99 ? '99+' : pendingOrders}</span> : null;

  const accountItems = (
    <>
      {admin && <Link href="/admin" className="accountItem text-purple-300 font-bold"><ShieldCheck size={17}/> Yönetici Paneli</Link>}
      <Link href="/profile" className="accountItem"><UserRound size={17}/> Profilim</Link>
      <Link href="/messages" className="accountItem"><MessageCircle size={17}/> Mesajlarım {unreadBadge}</Link>
      <Link href="/sell" className="accountItem"><PlusCircle size={17}/> İlan Oluştur</Link>
      <Link href="/balance" className="accountItem"><Wallet size={17}/> Bakiyem <small className="ml-auto">₺0,00</small></Link>
      <Link href="/orders" className="accountItem"><ShoppingBag size={17}/> Siparişlerim {orderBadge}</Link>
      <span className="accountItem opacity-50" aria-disabled="true"><Headphones size={17}/> Müşteri Desteği <small className="ml-auto">Yakında</small></span>
      <button type="button" onClick={logout} disabled={loggingOut} className="accountItem text-red-400 border-t border-white/10 mt-2"><LogOut size={17}/> {loggingOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}</button>
      {logoutError && <p role="alert" className="text-red-400 text-xs p-2">{logoutError}</p>}
    </>
  );

  function search() {
    if (!query.trim()) {
      router.push('/search');
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  function openCategory(value: string) {
    resetFilters(); setCategory(value);
    document.getElementById('ilanlar')?.scrollIntoView({behavior:'smooth'});
  }

  function openGame(name: string) {
    resetFilters(); selectGame(name);
    document.getElementById('ilanlar')?.scrollIntoView({behavior:'smooth'});
  }

  function imageOf(p: Product) {
    return p.image_urls?.[0] || p.image_url || p.image || '';
  }

  function priceOf(price: number) {
    return Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2
    });
  }

  const filtered = products
    .filter(p => !category || categoryKey(p.category) === categoryKey(category))
    .filter(p => !selectedGame || gameKey(p.game) === gameKey(selectedGame))
    .filter(p => gameKey(selectedGame) !== 'cs2' || [weapon, skin, wear].every(value => !value || normalize(`${p.title} ${p.description || ''}`).includes(normalize(value))))
    .filter(p => !minPrice || p.price >= Number(minPrice))
    .filter(p => !maxPrice || p.price <= Number(maxPrice))
    .sort((a, b) => {
      if (sort === 'cheap') return a.price - b.price;
      if (sort === 'expensive') return b.price - a.price;
      return 0;
    });

  return (
    <main className="gamefrom-home min-h-screen bg-[#09090f] text-white">

      {/* ÜST BİLGİ */}
      <div className="bg-[#191326] border-b border-white/5">
        <div className="max-w-[1400px] mx-auto px-5 py-2 flex justify-between text-xs text-gray-400">
          <span>🎮 Türkiye'nin oyun pazaryeri</span>
          <span>GameFrom dünyasına hoş geldin!</span>
        </div>
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#100e17]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-3 md:px-5 min-h-[75px] flex items-center gap-2 md:gap-3">

          <Link href="/" className="shrink-0">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[90px] md:w-[145px] h-[48px] object-contain"
            />
          </Link>

          <form
            onSubmit={e => {
              e.preventDefault();
              search();
            }}
            className="min-w-0 flex-1 flex items-center bg-[#1c1925] border border-white/10 rounded-xl px-4 h-12"
          >
            <Search size={18} className="text-gray-500" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Oyun, ürün veya ilan ara..."
              className="min-w-0 w-full bg-transparent outline-none px-3 text-sm"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')}>
                <X size={16} />
              </button>
            )}
          </form>

          {user && userId && <NotificationCenter key={userId} userId={userId}/> }

          <div className="hidden md:flex items-center gap-2">
            <Link href="/cart" className="headerBtn">
              <ShoppingCart size={16} /> Sepetim
            </Link>

            <Link href="/messages" className="headerBtn">
              <MessageCircle size={16} /> Mesajlarım {unreadBadge}
            </Link>

            {user ? (
              <div className="relative" onMouseEnter={() => setAccountOpen(true)} onMouseLeave={() => setAccountOpen(false)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setAccountOpen(false); }} onKeyDown={e => { if (e.key === 'Escape') setAccountOpen(false); }}>
                <button type="button" className="headerBtn" aria-expanded={accountOpen} onClick={() => setAccountOpen(v => !v)}>
                  <UserRound size={16}/> Hesabım {orderBadge} <ChevronDown size={14}/>
                </button>
                {accountOpen && <div className="absolute right-0 top-full pt-2 w-[260px] z-[60]">
                  <div className="bg-[#1b1824] border border-white/10 rounded-xl shadow-2xl p-2">
                    <p className="px-3 py-3 text-purple-300 font-bold text-sm border-b border-white/10">Hesabım</p>
                    {accountItems}
                  </div>
                </div>}
              </div>
            ) : <Link href="/login" className="headerBtn"><UserRound size={16}/> Giriş Yap</Link>}

            {!user && (
              <Link href="/register" className="headerBtn">
                Kayıt Ol
              </Link>
            )}

            <Link href="/sell" className="bg-purple-600 hover:bg-purple-500 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap">
              + İlan Ver
            </Link>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <SlidersHorizontal />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden p-5 border-t border-white/10 flex flex-col gap-4">
            <Link href="/cart">Sepetim</Link>
            <Link href="/messages" className="flex items-center gap-2">
              <MessageCircle size={17} /> Mesajlarım {unreadBadge}
            </Link>
            {user ? <details className="rounded-xl bg-[#1b1824] p-3"><summary className="cursor-pointer font-bold">Hesabım {orderBadge}</summary><div className="mt-2">{accountItems}</div></details> : <><Link href="/login">Giriş Yap</Link><Link href="/register">Kayıt Ol</Link></>}
            <Link href="/sell">İlan Ver</Link>
          </div>
        )}

        <nav className="max-w-[1400px] mx-auto px-5 flex gap-8 h-12 items-center overflow-x-auto">
          {['Tümü', 'Oyun Parası', 'Oyun Hesapları', 'Skin & Item'].map(item => (
            <button
              key={item}
              onClick={() => openCategory(item === 'Tümü' ? '' : item)}
              className="text-sm text-gray-400 hover:text-purple-300 whitespace-nowrap"
            >
              {item}
            </button>
          ))}
        </nav>
      </header>

      {/* HERO */}
      <section className="max-w-[1400px] mx-auto px-5 pt-8">
        <div className="overflow-hidden rounded-[24px] border border-purple-500/20 bg-gradient-to-r from-[#28143e] via-[#191327] to-[#101019] min-h-[390px] grid md:grid-cols-2 items-center">

          <div className="p-8 md:p-14">
            <span className="inline-block bg-purple-500/15 text-purple-300 rounded-full px-4 py-2 text-xs font-bold mb-6">
              ● GAMEFROM PAZARYERİ
            </span>

            <h1 className="text-4xl md:text-6xl font-black leading-tight">
              Oyun dünyasının
              <br />
              <span className="text-purple-400">yeni pazarı.</span>
            </h1>

            <p className="text-gray-300 mt-5 max-w-lg leading-7">
              Oyun hesapları, oyun paraları, özel skinler ve dijital ürünler.
              Aradığın her şey tek bir pazaryerinde.
            </p>

            <div className="flex flex-wrap gap-3 mt-7">
              <button
                onClick={() => document.getElementById('ilanlar')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-purple-600 hover:bg-purple-500 rounded-xl px-6 py-4 font-bold text-sm"
              >
                Ürünleri keşfet →
              </button>

              <Link href="/sell" className="border border-white/20 hover:bg-white/5 rounded-xl px-7 py-4 font-bold text-sm">
                Satış yap
              </Link>
            </div>

            <div className="flex gap-6 mt-7 text-xs text-gray-300">
              <span>✓ Geniş ürün seçeneği</span>
              <span>✓ Kolay alışveriş</span>
            </div>
          </div>

          <div className="p-6 md:p-12">
            <img
              src="/gamefrom-login-hero.png"
              alt="GameFrom oyun dünyası"
              className="w-full h-[250px] md:h-[290px] object-cover rounded-2xl border border-white/10 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* POPÜLER OYUNLAR */}
      <section className="max-w-[1400px] mx-auto px-5 pt-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-purple-400 text-[10px] font-black tracking-[3px]">
              OYUNUNU KEŞFET
            </span>
            <h2 className="text-3xl font-black mt-2">
              Popüler oyunlar
            </h2>
            <p className="text-gray-500 text-sm mt-2">
              Favori oyununu seç, ilgili ilanları görüntüle.
            </p>
          </div>

          <Link
            href="/search"
            className="hidden sm:flex items-center gap-2 border border-purple-500/40 rounded-xl px-5 py-3 text-purple-300 hover:bg-purple-600 hover:text-white transition text-sm font-bold"
          >
            Tüm oyunları gör <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {games.map(game => (
            <button
              key={game.name}
              onClick={() => openGame(game.name)}
              className="relative overflow-hidden rounded-2xl h-[180px] md:h-[220px] text-left group border border-white/10"
            >
              <img
                src={game.image}
                alt={game.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-black text-lg text-white">
                  {game.name}
                </h3>
                <p className="text-xs text-gray-300 mt-1">
                  {game.desc}
                </p>
                <span className="text-purple-300 text-xs mt-3 inline-flex items-center gap-2">
                  İlanları gör <ArrowRight size={13} />
                </span>
              </div>
            </button>
          ))}
        </div>

        <Link
          href="/search"
          className="sm:hidden flex justify-center items-center gap-2 mt-5 bg-[#171321] border border-white/10 rounded-xl p-4 text-purple-300 font-bold"
        >
          Tüm oyunları gör <ArrowRight size={16} />
        </Link>
      </section>

      {/* KATEGORİLER */}
      <section className="max-w-[1400px] mx-auto px-5 pt-14">
        <span className="text-purple-400 text-[10px] font-black tracking-[3px]">
          ALIŞVERİŞ
        </span>
        <h2 className="text-3xl font-black mt-2 mb-6">Kategoriler</h2>

        <div className="grid md:grid-cols-3 gap-4">
          {categories.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => openCategory(item.name)}
                className="flex items-center gap-5 text-left p-6 rounded-2xl bg-[#15121e] border border-white/10 hover:border-purple-500 transition"
              >
                <Icon size={30} className="text-purple-300" />
                <div>
                  <h3 className="font-bold">{item.name}</h3>
                  <p className="text-xs text-gray-500 mt-2">{item.desc}</p>
                </div>
                <ArrowRight className="ml-auto text-purple-400" />
              </button>
            );
          })}
        </div>
      </section>

      {/* İLANLAR */}
      <section id="ilanlar" className="max-w-[1400px] mx-auto px-5 pt-14 pb-12">
        <span className="text-purple-400 text-[10px] font-black tracking-[3px]">
          GAMEFROM VİTRİNİ
        </span>
        <h2 className="text-3xl font-black mt-2">Oyun ilanları</h2>
        <p className="text-gray-500 text-sm mt-2 mb-7">
          Aradığın ürünü bul, ilanları karşılaştır.
        </p>

        <div className="grid lg:grid-cols-[255px_1fr] gap-6">

          <aside className="bg-[#15121e] border border-white/10 rounded-2xl p-5 h-fit">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black">Filtreler</h3>
              <button
                onClick={resetFilters}
                className="text-purple-400 text-xs"
              >
                Temizle
              </button>
            </div>

            <h4 className="font-bold text-sm mb-3">Oyun</h4>
            <select className="filterInput mb-5" value={selectedGame} onChange={e => selectGame(e.target.value)}>
              <option value="">Tüm oyunlar</option>
              {[...new Set([...games.map(g=>g.name),'Fortnite','Roblox','Free Fire','League of Legends','Diğer',...products.map(p=>p.game || '').filter(Boolean)])].map(g=><option key={g} value={g}>{g}</option>)}
            </select>
            {gameKey(selectedGame) === 'cs2' && <div className="space-y-3 mb-6 border-b border-white/10 pb-5">
              <h4 className="font-bold text-purple-300">CS2 detaylı filtreler</h4>
              <select aria-label="Silah veya eşya" className="filterInput" value={weapon} onChange={e=>{setWeapon(e.target.value);setSkin('');}}>
                <option value="">Tüm silahlar ve eşyalar</option>
                {Object.entries(weaponGroups).map(([group,items])=><optgroup key={group} label={group}>{items.map(item=><option key={item}>{item}</option>)}</optgroup>)}
              </select>
              <input className="filterInput" placeholder="Skin adı (Doppler, Fade...)" value={skin} onChange={e=>setSkin(e.target.value)} />
              <select aria-label="Aşınma" className="filterInput" value={wear} onChange={e=>setWear(e.target.value)}><option value="">Tüm aşınma durumları</option>{['Factory New','Minimal Wear','Field-Tested','Well-Worn','Battle-Scarred'].map(w=><option key={w}>{w}</option>)}</select>
              <p className="text-xs text-gray-400">İlan başlığı ve açıklamasındaki ürün bilgilerine göre arar.</p>
            </div>}
            <h4 className="font-bold text-sm mb-4">Kategoriler</h4>

            <div className="space-y-4 mb-7">
              {['Tümü', ...categories.map(c => c.name)].map(item => (
                <label key={item} className="flex gap-3 items-center text-sm text-gray-300 cursor-pointer">
                  <input
                    type="radio"
                    checked={category === (item === 'Tümü' ? '' : item)}
                    onChange={() => setCategory(item === 'Tümü' ? '' : item)}
                    className="accent-purple-500"
                  />
                  {item}
                </label>
              ))}
            </div>

            <div className="border-t border-white/10 pt-6">
              <h4 className="font-bold text-sm mb-4">Fiyat aralığı</h4>
              <div className="space-y-3">
                <input
                  type="number"
                  value={minPrice}
                  onChange={e => setMinPrice(e.target.value)}
                  placeholder="Minimum ₺"
                  className="filterInput"
                />
                <input
                  type="number"
                  value={maxPrice}
                  onChange={e => setMaxPrice(e.target.value)}
                  placeholder="Maksimum ₺"
                  className="filterInput"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 mt-6">
              <h4 className="font-bold text-sm mb-4">Sıralama</h4>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="filterInput"
              >
                <option value="new">En yeni</option>
                <option value="cheap">En düşük fiyat</option>
                <option value="expensive">En yüksek fiyat</option>
              </select>
            </div>
          </aside>

          <div>
            <div className="flex justify-between items-center mb-5">
              <span className="text-sm text-gray-400">
                <strong className="text-white">{filtered.length}</strong> ilan bulundu
              </span>
              <button
                onClick={resetFilters}
                className="text-purple-400 text-xs"
              >
                Filtreleri sıfırla
              </button>
            </div>

            {loading ? (
              <div className="rounded-2xl bg-[#15121e] p-16 text-center text-gray-400">
                İlanlar yükleniyor...
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-[#15121e] border border-white/10 p-16 text-center">
                <Gamepad2 size={42} className="mx-auto text-purple-400 mb-5" />
                <h3 className="font-bold text-xl">İlan bulunamadı</h3>
                <p className="text-gray-500 text-sm mt-3">
                  Filtrelerini değiştirebilir veya yeni bir arama yapabilirsin.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-6 bg-purple-600 rounded-xl px-6 py-3 font-bold"
                >
                  Filtreleri temizle
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map(p => (
                  <Link
                    key={p.id}
                    href={`/product/${p.id}`}
                    className="bg-[#15121e] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500 transition group"
                  >
                    <div className="h-[155px] md:h-[190px] bg-[#201b2b] overflow-hidden">
                      {imageOf(p) ? (
                        <img
                          src={imageOf(p)}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center">
                          <Gamepad2 size={42} className="text-purple-400" />
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <span className="text-purple-400 text-xs">
                        {p.game || p.category}
                      </span>
                      <h3 className="font-bold mt-2 text-sm min-h-10">
                        {p.title}
                      </h3>
                      <div className="border-t border-white/10 mt-4 pt-4 flex justify-between items-center">
                        <strong className="text-purple-300">
                          {priceOf(p.price)}
                        </strong>
                        <span className="text-gray-400 text-xs">İncele →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SATIŞ BANNER */}
      <section className="max-w-[1400px] mx-auto px-5 pb-16">
        <div className="rounded-2xl bg-gradient-to-r from-[#28143e] to-[#15111e] border border-purple-500/20 p-8 md:p-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <span className="text-purple-300 text-[10px] font-black tracking-[3px]">
              GAMEFROM'DA SATIŞ YAP
            </span>
            <h2 className="text-3xl font-black mt-3">
              Oyun ürünlerini sen de sat!
            </h2>
            <p className="text-gray-400 text-sm mt-3">
              İlanını oluştur ve oyun topluluğuna ulaş.
            </p>
          </div>
          <Link href="/sell" className="bg-purple-600 hover:bg-purple-500 rounded-xl px-7 py-4 font-bold text-sm whitespace-nowrap">
            Ücretsiz ilan oluştur →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#11101a] border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 py-10">
          <div className="flex flex-col md:flex-row justify-between gap-7">
            <div>
              <img
                src="/gamefrom-logo.png"
                alt="GameFrom"
                className="w-[130px] h-[45px] object-contain"
              />
              <p className="text-gray-500 text-xs mt-4">
                Türkiye'nin oyun pazaryeri.
              </p>
            </div>
            <div className="flex flex-wrap gap-6 text-xs text-gray-400">
              <Link href="/terms">Kullanım şartları</Link>
              <Link href="/privacy">Gizlilik</Link>
              <Link href="/kvkk">KVKK</Link>
              <Link href="/cookies">Çerez politikası</Link>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-6 text-xs text-gray-600">
            © 2026 GameFrom. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>

      <style jsx global>{`
        .gamefrom-home .accountItem { display:flex; align-items:center; gap:10px; width:100%; padding:11px 12px; border-radius:8px; font-size:13px; text-align:left; }
        .gamefrom-home .accountItem:not([aria-disabled="true"]):hover { background:#30243f; }

        .gamefrom-home .headerBtn {
          display:flex;
          align-items:center;
          gap:8px;
          background:#1b1824;
          border:1px solid rgba(255,255,255,.1);
          border-radius:10px;
          padding:12px 14px;
          font-size:12px;
          font-weight:700;
          white-space:nowrap;
        }
        .gamefrom-home .filterInput {
          width:100%;
          background:#201c2a;
          color:white;
          border:1px solid rgba(255,255,255,.12);
          border-radius:9px;
          padding:13px;
          outline:none;
          font-size:13px;
        }
        .gamefrom-home .filterInput:focus {
          border-color:#853cff;
        }
      `}</style>
    </main>
  );
}
