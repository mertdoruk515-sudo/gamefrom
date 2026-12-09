'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

type Order = { id:string; buyer_id:string|null; seller_id:string|null; product_id:string|null; quantity:number; total_price:number; commission_amount:number|null; seller_earnings:number|null; payment_status:string; delivery_status:string; status:string; created_at:string|null; is_test:boolean; test_payment_confirmed_at:string|null };
const money = (n:number|null) => n === null ? '—' : Number(n).toLocaleString('tr-TR',{style:'currency',currency:'TRY'});
const labels:Record<string,string>={pending:'Bekliyor',unpaid:'Ödenmedi',waiting:'Teslimat bekliyor',paid:'Ödendi',delivered:'Teslim edildi',completed:'Tamamlandı',cancelled:'İptal edildi'};
const detail=(e:unknown)=>e&&typeof e==='object'&&'message' in e?String(e.message):'İşlem başarısız.';
export default function OrdersPage(){
 const [uid,setUid]=useState('');
 const [orders,setOrders]=useState<Order[]>([]);
 const [titles,setTitles]=useState<Record<string,string>>({});
 const [tab,setTab]=useState<'buyer'|'seller'>('buyer');
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [login,setLogin]=useState(false);
 const [busy,setBusy]=useState<string|null>(null);
 const [notice,setNotice]=useState('');
 const [version,setVersion]=useState(0);
 useEffect(()=>{
 let active=true;
 async function load(){
 setLoading(true);setError('');setLogin(false);
 try{
 if(!supabase)throw new Error('Veritabanı bağlantısı bulunamadı.');
 const {data:auth,error:authError}=await supabase.auth.getUser();
 if(!active)return;
 if(!auth.user){setLogin(true);return;}
 if(authError)throw authError;
 const id=auth.user.id;setUid(id);
 const {data,error:dbError}=await supabase.from('orders').select('id,buyer_id,seller_id,product_id,quantity,total_price,commission_amount,seller_earnings,payment_status,delivery_status,status,created_at,is_test,test_payment_confirmed_at').or(`buyer_id.eq.${id},seller_id.eq.${id}`).order('created_at',{ascending:false}).limit(100);
 if(dbError)throw dbError;
 if(!active)return;
 const rows=(data??[]) as Order[];setOrders(rows);
 const ids=Array.from(new Set(rows.map(o=>o.product_id).filter((x):x is string=>!!x)));
 if(ids.length){const {data:products}=await supabase.from('products').select('id,title').in('id',ids);if(active&&products)setTitles(Object.fromEntries(products.map(p=>[String(p.id),String(p.title)])));}
 }catch(e){if(active)setError(detail(e));}finally{if(active)setLoading(false);}
 }
 void load();return()=>{active=false;};
 },[version]);
 async function act(o:Order,action:'cancel_order'|'deliver_test_order'|'complete_test_order'){
 if(!supabase||busy||!o.is_test)return;
 const prompts={cancel_order:'Test siparişini iptal etmek istiyor musun?',deliver_test_order:'Yalnızca test teslimatını işaretle. Gerçek ürün veya şifre gönderme. Devam edilsin mi?',complete_test_order:'Test teslimatını onaylamak istiyor musun? Gerçek para aktarılmaz.'};
 if(!window.confirm(prompts[action]))return;
 setBusy(o.id);setNotice('');
 try{const {error}=await supabase.rpc(action,{p_order_id:o.id});if(error)throw error;
 setNotice(action==='cancel_order'?'Sipariş iptal edildi.':action==='deliver_test_order'?'Test teslimatı kaydedildi. Alıcı onayı bekleniyor.':'Test siparişi tamamlandı. Gerçek bakiye aktarılmadı.');
 }catch(e){setNotice(detail(e)+' — Güncel durum yeniden yükleniyor.');}finally{setVersion(v=>v+1);setBusy(null);}
 }
 const visible=orders.filter(o=>tab==='buyer'?o.buyer_id===uid:o.seller_id===uid);
 return <main className="min-h-screen bg-[#09090f] text-white">
 <header className="border-b border-white/10 bg-[#11111b]"><div className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between"><Link href="/"><img src="/gamefrom-logo.png" alt="GameFrom" className="w-[155px] h-[50px] object-contain"/></Link><Link href="/cart" className="text-purple-400">Sepetim</Link></div></header>
 <section className="max-w-6xl mx-auto px-5 py-10"><Link href="/" className="text-sm text-gray-400">← Ana sayfa</Link><h1 className="text-4xl font-black mt-5">Siparişlerim</h1><p className="text-gray-400 mt-2">Son 100 alış ve satış işlemini takip et.</p>
 <div className="my-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">Test aşaması: Gerçek ödeme alınmaz. Gerçek ürün, hesap şifresi veya dijital kod teslim etme.</div>
 <div className="flex flex-wrap gap-3 mb-6">{(['buyer','seller'] as const).map(t=><button key={t} onClick={()=>setTab(t)} className={`px-5 py-3 rounded-xl font-bold ${tab===t?'bg-purple-600':'bg-[#201d2c] text-gray-300'}`}>{t==='buyer'?'Satın Aldıklarım':'Satışlarım'}</button>)}<button disabled={loading||!!busy} onClick={()=>setVersion(v=>v+1)} className="px-5 py-3 rounded-xl bg-[#201d2c] disabled:opacity-50">Yenile</button></div>
 {notice&&<p role="status" className="mb-5 rounded-xl border border-purple-500/30 p-4 text-sm">{notice}</p>}
 {loading?<p>Yükleniyor...</p>:login?<Link href="/login" className="text-purple-400">Siparişlerini görmek için giriş yap.</Link>:error?<p role="alert" className="text-red-400">{error}</p>:visible.length===0?<div className="rounded-2xl bg-[#14131e] border border-white/10 p-12 text-center text-gray-400">Henüz bu bölümde siparişin yok.</div>:<div className="space-y-4">{visible.map(o=>{
 const pending=o.is_test&&o.status==='pending'&&o.payment_status==='unpaid';
 const confirmed=!!o.test_payment_confirmed_at;
 const stage=o.status==='completed'?3:o.delivery_status==='delivered'?2:confirmed?1:0;
 return <article key={o.id} className="rounded-2xl bg-[#14131e] border border-white/10 p-6"><div className="flex flex-wrap justify-between gap-4"><div><p className="text-xs text-gray-400 break-all">Sipariş: {o.id}</p><h2 className="text-xl font-bold mt-2">{o.product_id?titles[o.product_id]||'Oyun ürünü':'Ürün bilgisi yok'}</h2><p className="text-sm text-gray-400 mt-2">{o.created_at?new Date(o.created_at).toLocaleString('tr-TR'):'—'} · {o.quantity} adet {o.is_test?'· TEST':''}</p></div><div className="text-purple-400 text-2xl font-black">{money(o.total_price)}</div></div>
 <div className="grid sm:grid-cols-3 gap-3 mt-5 text-sm">{[['Sipariş',labels[o.status]||o.status],['Ödeme',o.is_test&&confirmed?'Test onaylandı (ödenmedi)':labels[o.payment_status]||o.payment_status],['Teslimat',labels[o.delivery_status]||o.delivery_status]].map(([name,value])=><div key={name} className="bg-[#201d2c] rounded-xl p-3"><p className="text-gray-400">{name}</p><p className="font-bold mt-1">{value}</p></div>)}</div>
 {o.is_test&&o.status!=='cancelled'&&<div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">{['Sipariş oluşturuldu','Test ödeme onayı','Test teslimatı','Alıcı onayı'].map((label,i)=><div key={label} className={`rounded-lg border p-3 text-xs ${i<=stage?'border-emerald-500/40 text-emerald-300 bg-emerald-500/10':'border-white/10 text-gray-400'}`}>{i<=stage?'✓ ':`${i+1}. `}{label}</div>)}</div>}
 {tab==='seller'&&o.status!=='cancelled'&&<div className="mt-4 text-sm text-gray-300">Komisyon: {money(o.commission_amount)} · Hesaplanan net tutar: {money(o.seller_earnings)} (kullanılabilir bakiye değildir)</div>}
 {o.product_id&&<Link href={`/product/${o.product_id}`} className="inline-block mt-4 text-sm text-purple-400">Ürünü görüntüle</Link>}
 {pending&&!confirmed&&o.delivery_status==='waiting'&&<button disabled={!!busy} onClick={()=>void act(o,'cancel_order')} className="block mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-400 disabled:opacity-50">Siparişi İptal Et</button>}
 {pending&&confirmed&&o.delivery_status==='waiting'&&tab==='seller'&&<button disabled={!!busy} onClick={()=>void act(o,'deliver_test_order')} className="block mt-4 rounded-xl bg-purple-600 px-4 py-3 font-bold disabled:opacity-50">Test Ürününü Teslim Et</button>}
 {pending&&confirmed&&o.delivery_status==='delivered'&&tab==='buyer'&&<button disabled={!!busy} onClick={()=>void act(o,'complete_test_order')} className="block mt-4 rounded-xl bg-emerald-700 px-4 py-3 font-bold disabled:opacity-50">Test Teslimatını Onayla</button>}
 {pending&&confirmed&&o.delivery_status==='waiting'&&tab==='buyer'&&<p className="mt-4 text-sm text-amber-300">Satıcının test teslimatı bekleniyor.</p>}
 {pending&&confirmed&&o.delivery_status==='delivered'&&tab==='seller'&&<p className="mt-4 text-sm text-amber-300">Alıcının onayı bekleniyor.</p>}
 {o.is_test&&o.status==='completed'&&<p className="mt-4 text-sm text-emerald-300">Test tamamlandı. Gerçek ödeme veya bakiye aktarımı yapılmadı.</p>}
 {busy===o.id&&<p className="mt-3 text-sm text-gray-400">İşlem yapılıyor...</p>}
 </article>;})}</div>}
 </section></main>;
}
