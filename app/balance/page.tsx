'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { Wallet, ArrowLeft, Lock } from 'lucide-react';
type Order = { id: string; total_price: number; commission_amount: number | null; seller_earnings: number | null; created_at: string | null };
const money = (n: number) => n.toLocaleString('tr-TR', {style:'currency',currency:'TRY'});
export default function BalancePage() {
 const router = useRouter();
 const [orders,setOrders] = useState<Order[]>([]);
 const [loading,setLoading] = useState(true);
 const [error,setError] = useState('');
 useEffect(() => {
  const client = supabase; let active = true; let version = 0;
  if (!client) {setError('Bağlantı kurulamadı.');setLoading(false);return;}
  const {data:{subscription}} = client.auth.onAuthStateChange((_event,session)=>{
   const request = ++version; setOrders([]); setError(''); setLoading(true);
   if (!session?.user) {router.replace('/login');return;}
   const id = session.user.id;
   // Auth callback dışında veritabanı isteği.
   window.setTimeout(async()=>{
    if (!active || request !== version) return;
    try {
     const {data,error} = await client.from('orders').select('id,total_price,commission_amount,seller_earnings,created_at').eq('seller_id',id).eq('payment_status','unpaid').eq('status','pending').order('created_at',{ascending:false}).limit(100);
     if (!active || request !== version) return;
     if (error) throw error;
     setOrders((data || []) as Order[]);
    } catch {if(active && request===version) setError('Sipariş bilgileri yüklenemedi.');}
    finally {if(active && request===version) setLoading(false);}
   },0);
  });
  return ()=>{active=false;subscription.unsubscribe();};
 },[router]);
 const total = orders.reduce((a,o)=>a+Number(o.total_price),0);
 const commission = orders.reduce((a,o)=>a+Number(o.commission_amount || 0),0);
 const net = orders.reduce((a,o)=>a+Number(o.seller_earnings || 0),0);
 return <main className="min-h-screen bg-[#09090f] text-white">
 <header className="bg-[#14131e] border-b border-white/10"><div className="max-w-[1200px] mx-auto px-5 py-3 flex items-center justify-between"><Link href="/"><img src="/gamefrom-logo.png" alt="GameFrom" className="w-[145px] h-[48px] object-contain"/></Link><Link href="/orders" className="text-purple-300">Siparişlerim</Link></div></header>
 <section className="max-w-[1200px] mx-auto px-5 py-10 space-y-6">
 <Link href="/" className="inline-flex gap-2 items-center text-gray-400 text-sm"><ArrowLeft size={16}/> Ana sayfa</Link>
 <h1 className="text-3xl font-black flex gap-3 items-center"><Wallet className="text-purple-400"/> Bakiyem</h1>
 <p className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-200 text-sm">Test aşaması: Gerçek para yatırma, çekme ve ödeme işlemleri kapalıdır. Test siparişleri bakiyeye eklenmez.</p>
 {loading ? <p>Yükleniyor...</p> : error ? <p role="alert" className="text-red-400">{error}</p> : <>
 <div className="grid md:grid-cols-2 gap-4">
 <div className="rounded-2xl bg-[#20152e] border border-purple-500/30 p-6"><p className="text-gray-300">Kullanılabilir bakiye (test modu)</p><p className="text-4xl font-black mt-3">{money(0)}</p><div className="flex flex-wrap gap-3 mt-6">{['Para Yatır','Para Çek'].map(t=><button key={t} disabled className="flex items-center gap-2 bg-white/10 text-gray-400 rounded-xl px-4 py-3 cursor-not-allowed"><Lock size={15}/>{t}</button>)}</div></div>
 <div className="rounded-2xl bg-[#14131e] border border-white/10 p-6"><p className="text-gray-400">Tahmini test kazancı</p><p className="text-3xl font-black text-purple-300 mt-3">{money(net)}</p><p className="text-sm text-gray-400 mt-3">Ödenmemiş tutar: {money(total)}</p><p className="text-sm text-gray-400 mt-2">Tahmini komisyon: {money(commission)}</p><p className="text-xs text-gray-500 mt-3">Son 100 bekleyen, ödenmemiş satış üzerinden hesaplanır.</p></div>
 </div><div className="rounded-2xl bg-[#14131e] border border-white/10 p-6"><h2 className="font-bold text-xl mb-4">Bekleyen test satışları</h2>{orders.length===0 ? <p className="text-gray-400">Henüz bekleyen test satışın yok.</p> : orders.map(o=><div key={o.id} className="flex flex-wrap justify-between gap-3 border-t border-white/10 py-4"><div><p className="text-sm">Sipariş #{o.id.slice(0,8)}</p><p className="text-xs text-gray-400">{o.created_at ? new Date(o.created_at).toLocaleString('tr-TR') : ''} · Ödenmedi</p></div><div className="text-right"><p className="font-bold text-purple-300">{money(Number(o.seller_earnings || 0))}</p><p className="text-xs text-gray-400">Tahmini net kazanç</p></div></div>)}</div><p className="text-gray-400 text-sm">Gerçek finansal işlem geçmişi henüz mevcut değil.</p></>}
 </section></main>;
}
