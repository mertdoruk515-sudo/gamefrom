'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { UserRound, ShieldCheck, ShoppingBag, Package, Wallet, MessageCircle, LayoutDashboard, LogOut, Plus, Store, Lock, Mail, Phone, CreditCard, ChevronRight, RefreshCw, Camera, Trash2 } from 'lucide-react';

type Listing = { id: string; title: string; status: string; price: number; stock: number; reserved_stock: number };
export default function ProfilePage() {
 const router = useRouter();
 const [loading,setLoading]=useState(true);
 const [email,setEmail]=useState('');
 const [uid,setUid]=useState('');
 const [avatar,setAvatar]=useState('');
 const [avatarReady,setAvatarReady]=useState(false);
 const [avatarBusy,setAvatarBusy]=useState(false);
 const [username,setUsername]=useState('Kullanıcı');
 const [created,setCreated]=useState('');
 const [verified,setVerified]=useState(false);
 const [mfa,setMfa]=useState<boolean|null>(null);
 const [admin,setAdmin]=useState(false);
 const [tab,setTab]=useState('account');
 const [listings,setListings]=useState<Listing[]>([]);
 const [listingError,setListingError]=useState(false);
 const [counts,setCounts]=useState<(number|null)[]>([null,null,null]);
 const [notice,setNotice]=useState('');
 const [password,setPassword]=useState('');
 const [repeat,setRepeat]=useState('');
 const [busy,setBusy]=useState(false);
 const [setup,setSetup]=useState<{id:string;qr:string;secret:string}|null>(null);
 const [otp,setOtp]=useState('');
 const [mfaBusy,setMfaBusy]=useState(false);
 const [edit,setEdit]=useState<'username'|'email'|null>(null);
 const [newValue,setNewValue]=useState('');
 const [editCode,setEditCode]=useState('');
 async function saveAccount(){
  if(!supabase||!edit||busy||mfa!==true||!/^\d{6}$/.test(editCode))return;
  const value=newValue.trim();
  if(edit==='username'&&!/^[a-zA-Z0-9_]{3,20}$/.test(value)){setNotice('Kullanıcı adı 3-20 karakter olmalı; harf, rakam ve alt çizgi kullan.');return;}
  if(edit==='email'&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)||value.toLowerCase()===email.toLowerCase())){setNotice('Farklı ve geçerli bir e-posta adresi gir.');return;}
  setBusy(true);setNotice('');
  try{
   const {data,error}=await supabase.auth.mfa.listFactors();
   if(error)throw error;
   const factor=data?.totp.find(f=>f.status==='verified');
   if(!factor)throw new Error('Önce Authenticator kurmalısın.');
   const result=await supabase.auth.mfa.challengeAndVerify({factorId:factor.id,code:editCode});
   if(result.error)throw result.error;
   if(edit==='username'){
    const {error}=await supabase.rpc('change_username',{p_username:value});
    if(error)throw error;
    setUsername(value);setNotice('Kullanıcı adın güncellendi.');
   }else{
    const {error}=await supabase.auth.updateUser({email:value});
    if(error)throw error;
    setNotice('E-posta değişikliği talep edildi. Eski ve yeni e-posta adresindeki onay bağlantılarını kontrol et.');
   }
   setEdit(null);setNewValue('');
  }catch(e){setNotice('İşlem tamamlanamadı: '+(e instanceof Error?e.message:'Bilgilerini ve kodunu kontrol et.'));}
  finally{setBusy(false);setEditCode('');}
 }

 async function startMfa(){
  if(!supabase||mfaBusy||mfa!==false||setup)return;
  setMfaBusy(true);setNotice('');
  try{
   const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp',issuer:'GameFrom'});
   if(error||!data)throw error||new Error('Kurulum başlatılamadı.');
   setSetup({id:data.id,qr:data.totp.qr_code,secret:data.totp.secret});setOtp('');
  }catch(e){setNotice(e instanceof Error?e.message:'Authenticator kurulamadı.');}finally{setMfaBusy(false);}
 }
 async function verifyMfa(){
  if(!supabase||!setup||mfaBusy||!/^\d{6}$/.test(otp))return;
  setMfaBusy(true);setNotice('');
  try{
   const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:setup.id,code:otp});
   if(error)throw error;
   setMfa(true);setSetup(null);setOtp('');setNotice('Authenticator başarıyla etkinleştirildi.');
  }catch(e){setNotice('Doğrulama başarısız. Güncel kodu kontrol et.');}finally{setMfaBusy(false);}
 }
 async function cancelMfa(){
  if(!supabase||!setup||mfaBusy)return;
  setMfaBusy(true);
  try{const {error}=await supabase.auth.mfa.unenroll({factorId:setup.id});if(error)throw error;setSetup(null);setOtp('');setNotice('Kurulum iptal edildi.');}catch{setNotice('Kurulum iptal edilemedi. Tekrar dene.');}finally{setMfaBusy(false);}
 }

 useEffect(()=>{
  let alive=true;
  async function load(){
   if(!supabase){router.replace('/login');return;}
   try {
    const {data,error}=await supabase.auth.getUser();
    if(error||!data.user){router.replace('/login');return;}
    if(!alive)return;
    const u=data.user;
    setUid(u.id);setEmail(u.email||'');setVerified(!!u.email_confirmed_at);setCreated(u.created_at);
    setUsername(u.user_metadata?.username || u.email?.split('@')[0] || 'Kullanıcı');
    const [profile,role,factors,items,buy,sell,active]=await Promise.all([
     supabase.from('profiles').select('username,created_at,avatar_url').eq('id',u.id).maybeSingle(),
     supabase.rpc('is_admin'),supabase.auth.mfa.listFactors(),
     supabase.from('products').select('id,title,status,price,stock,reserved_stock').eq('seller_id',u.id).order('created_at',{ascending:false}).limit(100),
     supabase.from('orders').select('id',{count:'exact',head:true}).eq('buyer_id',u.id).eq('status','completed').eq('is_test',true),
     supabase.from('orders').select('id',{count:'exact',head:true}).eq('seller_id',u.id).eq('status','completed').eq('is_test',true),
     supabase.from('products').select('id',{count:'exact',head:true}).eq('seller_id',u.id).eq('status','approved')
    ]);
    if(!alive)return;
    setAvatarReady(!profile.error && !!profile.data);
    if(profile.data?.avatar_url) setAvatar(profile.data.avatar_url);
    if(profile.data?.username)setUsername(profile.data.username);
    if(profile.data?.created_at)setCreated(profile.data.created_at);
    setAdmin(!role.error && role.data===true);
    setMfa(factors.error?null:!!factors.data?.totp?.some(f=>f.status==='verified'));
    setListings((items.data||[]) as Listing[]);setListingError(!!items.error);
    setCounts([buy.error?null:buy.count,sell.error?null:sell.count,active.error?null:active.count]);
   }catch{if(alive)setNotice('Bazı hesap bilgileri yüklenemedi. Sayfayı yenileyebilirsin.');}
   finally{if(alive)setLoading(false);}
  }
  void load();return()=>{alive=false;};
 },[router]);
 async function logout(){if(!supabase||busy)return;setBusy(true);try{const {error}=await supabase.auth.signOut();if(error)throw error;router.replace('/');router.refresh();}catch{setNotice('Çıkış yapılamadı. Tekrar dene.');}finally{setBusy(false);}}
 async function changePassword(){
  if(!supabase||busy)return;
  if(password.length<12||password!==repeat){setNotice('Şifre en az 12 karakter olmalı ve iki alan eşleşmeli.');return;}
  setBusy(true);setNotice('');
  try{const {error}=await supabase.auth.updateUser({password});if(error){setNotice('Şifre değiştirilemedi: '+error.message);return;}setPassword('');setRepeat('');setNotice('Şifren güncellendi.');}catch{setNotice('İşlem başarısız. Tekrar dene.');}finally{setBusy(false);}
 }
 function ownAvatarPath(url:string){
  if(!supabase||!uid||!url)return null;
  const prefix=supabase.storage.from('avatars').getPublicUrl(uid+'/').data.publicUrl;
  if(!url.startsWith(prefix))return null;
  const name=url.slice(prefix.length);
  return /^[a-zA-Z0-9-]+\.(jpg|png|webp)$/.test(name)?uid+'/'+name:null;
 }
 async function saveAvatar(file:File|null){
  if(!supabase||!uid||!avatarReady||avatarBusy)return;
  const client=supabase;
  const extensions:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  if(file&&(!extensions[file.type]||file.size>2097152||file.size===0)){setNotice('JPG, PNG veya WEBP seç. Fotoğraf en fazla 2 MB olabilir.');return;}
  setAvatarBusy(true);setNotice('');
  let uploaded:string|null=null;
  try{
   const {data:auth,error:authError}=await client.auth.getUser();
   if(authError||auth.user?.id!==uid)throw new Error('Oturumunu yenile.');
   const oldPath=ownAvatarPath(avatar);
   let next:string|null=null;
   if(file){
    const path=uid+'/'+crypto.randomUUID()+'.'+extensions[file.type];
    const {error}=await client.storage.from('avatars').upload(path,file,{contentType:file.type,upsert:false});
    if(error)throw error;
    uploaded=path;next=client.storage.from('avatars').getPublicUrl(path).data.publicUrl;
   }
   const {data,error}=await client.from('profiles').update({avatar_url:next}).eq('id',uid).select('id,avatar_url').single();
   if(error||!data)throw error||new Error('Profil güncellenemedi.');
   uploaded=null;setAvatar(next||'');
   setNotice(file?'Profil fotoğrafın güncellendi.':'Profil fotoğrafın kaldırıldı.');
   if(oldPath){const {error:cleanup}=await client.storage.from('avatars').remove([oldPath]);if(cleanup)setNotice('Profil güncellendi ancak eski dosya silinemedi.');}
  }catch(error){
   if(uploaded)await client.storage.from('avatars').remove([uploaded]);
   setNotice('Fotoğraf işlemi başarısız. '+(error instanceof Error?error.message:'Tekrar dene.'));
  }finally{setAvatarBusy(false);}
 }
 const panel='rounded-2xl border border-white/10 bg-[#14131e] p-5 md:p-7';
 const links=[{label:'Alışverişlerim ve satışlarım',href:'/orders',icon:ShoppingBag},{label:'Bakiyem',href:'/balance',icon:Wallet},{label:'Mesajlarım',href:'/messages',icon:MessageCircle},{label:'Yeni ilan oluştur',href:'/sell',icon:Plus}];
 if(loading)return <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center gap-3"><RefreshCw className="animate-spin"/> Hesabın yükleniyor...</main>;
 return <main className="min-h-screen bg-[#09090f] text-white">
 <header className="border-b border-white/10 bg-[#11111b]"><div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-3"><Link href="/"><img src="/gamefrom-logo.png" alt="GameFrom" className="w-[130px] h-[45px] object-contain"/></Link><div className="flex gap-2"><Link href="/" className="rounded-xl bg-white/5 px-3 py-3 text-sm">Ana sayfa</Link><Link href="/sell" className="rounded-xl bg-purple-600 px-3 py-3 text-sm font-bold">+ İlan ver</Link></div></div></header>
 <div className="max-w-7xl mx-auto px-4 py-8"><p className="text-purple-400 text-xs font-bold tracking-widest">GAMEFROM / HESABIM</p><h1 className="text-3xl font-black mt-2 mb-2">Hesap yönetimi</h1><p className="text-gray-400 mb-7">Alışverişlerini, ilanlarını ve hesap güvenliğini yönet.</p>
 <div className="grid lg:grid-cols-[270px_1fr] gap-6"><aside className={panel+' h-fit'}><div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-900 flex items-center justify-center text-3xl font-black">{ownAvatarPath(avatar)?<img src={avatar} alt="Profil fotoğrafı" className="w-full h-full object-cover rounded-full"/>:username.charAt(0).toUpperCase()}</div><h2 className="font-bold text-xl mt-4 break-all">{username}</h2><p className="text-gray-400 text-xs break-all mt-1">{email}</p><p className="text-purple-300 text-xs mt-3">{admin?'Yönetici':'GameFrom üyesi'}</p><nav className="mt-6 space-y-1">
 {([{id:'overview',label:'Genel bakış',icon:LayoutDashboard},{id:'account',label:'Hesap bilgilerim',icon:UserRound},{id:'security',label:'Güvenlik merkezi',icon:ShieldCheck},{id:'listings',label:'İlanlarım',icon:Package}]).map(x=><button key={x.id} onClick={()=>{setTab(x.id);setNotice('');setEdit(null);setEditCode('');setNewValue('');}} className={'w-full flex items-center gap-3 text-left rounded-xl px-3 py-3 text-sm '+(tab===x.id?'bg-purple-600/20 text-purple-300':'text-gray-300 hover:bg-white/5')}><x.icon size={18}/>{x.label}</button>)}
 {links.map(x=><Link key={x.href} href={x.href} className="flex items-center gap-3 px-3 py-3 text-sm text-gray-300 hover:bg-white/5 rounded-xl"><x.icon size={18}/>{x.label}</Link>)}
 {admin&&<Link href="/admin" className="flex items-center gap-3 px-3 py-3 text-sm text-purple-300"><ShieldCheck size={18}/> Yönetici paneli</Link>}
 <button disabled={busy} onClick={logout} className="flex items-center gap-3 text-red-400 px-3 py-3 w-full text-sm"><LogOut size={18}/> Çıkış yap</button></nav></aside>
 <div className="min-w-0 space-y-5">{notice&&<p role="status" className="rounded-xl bg-purple-500/10 border border-purple-500/30 p-4 text-sm">{notice}</p>}
 {tab==='overview'&&<><section className="rounded-2xl bg-gradient-to-r from-[#321950] to-[#171124] border border-purple-500/20 p-7"><p className="text-purple-300 text-sm">HESAP ÖZETİ</p><h2 className="text-2xl font-black mt-2">Hoş geldin, {username}!</h2><p className="text-gray-300 text-sm mt-2">GameFrom hesabın tek bir panelde.</p></section><div className="grid sm:grid-cols-3 gap-3">{['Tamamlanan test alışverişi','Tamamlanan test satışı','Onaylı ilan'].map((label,i)=><div key={label} className={panel}><p className="text-gray-400 text-xs">{label}</p><p className="text-3xl font-black mt-3">{counts[i]??'—'}</p></div>)}</div><section className={panel}><h2 className="text-xl font-bold mb-4">Hızlı işlemler</h2><div className="grid sm:grid-cols-2 gap-3">{links.map(x=><Link key={x.href} href={x.href} className="flex items-center gap-3 rounded-xl bg-white/5 hover:bg-purple-500/10 p-4 text-sm"><x.icon className="text-purple-400" size={21}/><span className="flex-1">{x.label}</span><ChevronRight size={16}/></Link>)}</div></section></>}
 {tab==='account'&&<section className={panel}><h2 className="text-2xl font-black">Hesap bilgilerim</h2><p className="text-sm text-gray-400 mt-2 mb-6">Profilini ve kişisel bilgilerini yönet.</p>
 <div className="rounded-2xl border border-white/10 bg-[#1c1a27] p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-5">
 <div className="relative shrink-0 w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-purple-900 flex items-center justify-center text-3xl font-black">{ownAvatarPath(avatar)?<img src={avatar} alt="Profil fotoğrafı" className="w-full h-full object-cover rounded-full"/>:username.charAt(0).toUpperCase()}<span className="absolute bottom-0 right-0 bg-purple-600 border-2 border-[#1c1a27] rounded-full p-2"><Camera size={15}/></span></div>
 <div className="min-w-0 flex-1"><h3 className="font-bold text-lg">Profil fotoğrafı</h3><p className="text-xs text-gray-400 mt-1">JPG, PNG veya WEBP · En fazla 2 MB</p><div className="flex flex-wrap gap-2 mt-4"><label className={'inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-bold '+(!avatarReady||avatarBusy?'opacity-50 cursor-not-allowed':'cursor-pointer hover:bg-purple-500')}><Camera size={17}/>{avatarBusy?'İşleniyor...':avatar?'Fotoğrafı değiştir':'Fotoğraf yükle'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={!avatarReady||avatarBusy} className="sr-only" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void saveAvatar(file);}}/></label>{avatar&&<button type="button" disabled={avatarBusy||!avatarReady} onClick={()=>void saveAvatar(null)} className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"><Trash2 size={16}/> Kaldır</button>}</div><p className="text-xs text-gray-500 mt-3">Profil fotoğrafın herkese açık görüntülenebilir.</p>{!avatarReady&&<p className="text-xs text-yellow-400 mt-2">Profil kaydı okunamadı. Sayfayı yenile.</p>}</div></div><div className="grid sm:grid-cols-2 gap-3">{[['Kullanıcı adı',username],['E-posta',email],['Üyelik tarihi',created?new Date(created).toLocaleDateString('tr-TR'):'Bilinmiyor'],['Hesap türü',admin?'Yönetici':'Üye']].map(([label,value])=><div key={label} className="bg-white/5 rounded-xl p-4"><p className="text-gray-400 text-xs mb-2">{label}</p><p className="font-bold break-all">{value}</p>{(label==='Kullanıcı adı'||label==='E-posta')&&<button type="button" disabled={busy} onClick={()=>{setNotice('');setEditCode('');setNewValue('');if(mfa!==true){setTab('security');setNotice('Hesap bilgilerini değiştirmek için önce Authenticator etkinleştir.');return;}setEdit(label==='Kullanıcı adı'?'username':'email');}} className="mt-3 rounded-lg border border-purple-500/40 px-3 py-2 text-xs font-bold text-purple-300 hover:bg-purple-500/10">Değiştir</button>}</div>)}</div>
 {edit&&<form onSubmit={e=>{e.preventDefault();void saveAccount();}} className="mt-5 rounded-2xl border border-purple-500/30 bg-purple-500/5 p-5 space-y-4"><h3 className="flex items-center gap-2 font-bold text-lg"><ShieldCheck size={22} className="text-purple-400"/>{edit==='username'?'Kullanıcı adı değiştir':'E-posta değiştir'}</h3><label className="block text-sm">{edit==='username'?'Yeni kullanıcı adı':'Yeni e-posta adresi'}<input disabled={busy} required type={edit==='email'?'email':'text'} value={newValue} onChange={e=>setNewValue(e.target.value)} maxLength={edit==='username'?20:254} className="block w-full mt-2 rounded-xl bg-[#09090f] border border-white/10 p-3"/></label><label className="block text-sm">Google Authenticator kodu<input disabled={busy} required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={editCode} onChange={e=>setEditCode(e.target.value.replace(/\D/g,'').slice(0,6))} className="block w-full max-w-xs mt-2 rounded-xl bg-[#09090f] border border-white/10 p-3 text-center text-xl tracking-widest"/></label>{edit==='email'&&<p className="text-xs text-gray-400">Eski ve yeni e-posta adresine gönderilen onayları tamamlaman gerekir.</p>}<div className="flex flex-wrap gap-3"><button disabled={busy||editCode.length!==6} className="rounded-xl bg-purple-600 px-5 py-3 font-bold disabled:opacity-50">{busy?'Doğrulanıyor...':'Doğrula ve kaydet'}</button><button type="button" disabled={busy} onClick={()=>{setEdit(null);setEditCode('');setNewValue('');}} className="rounded-xl border border-white/10 px-5 py-3">İptal</button></div></form>}{uid&&<Link href={`/seller/${uid}`} className="inline-flex items-center gap-2 mt-5 text-purple-300"><Store size={18}/> Herkese açık satıcı profilim</Link>}</section>}
 {tab==='security'&&<><section className={panel}><h2 className="text-xl font-bold mb-5">Güvenlik merkezi</h2>{[{icon:Mail,label:'E-posta doğrulama',status:verified?'Doğrulandı':'Doğrulanmadı',ok:verified},{icon:ShieldCheck,label:'Authenticator (TOTP)',status:mfa===null?'Kontrol edilemedi':mfa?'Aktif':'Aktif değil',ok:mfa===true},{icon:Phone,label:'Telefon doğrulama',status:'Henüz kullanılamıyor',ok:false},{icon:CreditCard,label:'Kimlik doğrulama',status:'Henüz kullanılamıyor',ok:false}].map(x=><div key={x.label} className="flex flex-wrap items-center gap-3 p-4 bg-white/5 rounded-xl mb-3"><x.icon size={21} className="text-purple-400"/><span className="flex-1 text-sm font-semibold">{x.label}</span><span className={'text-xs '+(x.ok?'text-green-400':'text-gray-400')}>{x.status}</span></div>)}
 <div className="mt-5 rounded-2xl border border-purple-500/30 bg-purple-500/5 p-5">
 <h3 className="font-bold text-lg">Google Authenticator</h3>
 <p className="text-sm text-gray-400 mt-2">Hesabını tek kullanımlık güvenlik kodlarıyla koru.</p>
 {mfa===true?<p className="mt-4 text-green-400 font-bold">İki faktörlü doğrulama etkin.</p>:mfa===null?<p className="mt-4 text-yellow-400">Durum okunamadı. Sayfayı yenile.</p>:!setup?<button type="button" disabled={mfaBusy} onClick={()=>void startMfa()} className="mt-4 bg-purple-600 rounded-xl px-5 py-3 font-bold disabled:opacity-50">{mfaBusy?'Hazırlanıyor...':'Authenticator kur'}</button>:<form className="mt-5 space-y-4" onSubmit={e=>{e.preventDefault();void verifyMfa();}}>
 <p className="text-sm">1. Telefonunda Google Authenticator uygulamasını aç ve QR kodunu okut.</p>
 <img src={setup.qr} alt="Authenticator kurulum QR kodu" className="w-48 h-48 bg-white rounded-xl p-2"/>
 <details className="text-sm"><summary className="cursor-pointer text-purple-300">QR okutamıyorum</summary><p className="mt-2 break-all select-all">{setup.secret}</p></details>
 <p className="text-xs text-yellow-400">QR kodunu ve kurulum anahtarını kimseyle paylaşma.</p>
 <label className="block text-sm">2. Uygulamadaki 6 haneli kod<input value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required pattern="[0-9]{6}" className="block mt-2 w-full max-w-xs rounded-xl bg-[#09090f] border border-white/10 p-4 text-center text-xl tracking-widest"/></label>
 <div className="flex flex-wrap gap-3"><button disabled={mfaBusy||otp.length!==6} className="bg-purple-600 rounded-xl px-5 py-3 font-bold disabled:opacity-50">Doğrula ve etkinleştir</button><button type="button" disabled={mfaBusy} onClick={()=>void cancelMfa()} className="border border-white/10 rounded-xl px-5 py-3">İptal</button></div>
 </form>}
 </div></section><section className={panel}><h2 className="flex items-center gap-2 text-xl font-bold"><Lock size={20}/> Şifre değiştir</h2><form className="mt-5 space-y-3" onSubmit={e=>{e.preventDefault();void changePassword();}}><label className="block text-sm">Yeni şifre<input type="password" autoComplete="new-password" required minLength={12} value={password} onChange={e=>setPassword(e.target.value)} className="block w-full mt-2 rounded-xl bg-[#09090f] border border-white/10 p-3"/></label><label className="block text-sm">Yeni şifre tekrar<input type="password" autoComplete="new-password" required minLength={12} value={repeat} onChange={e=>setRepeat(e.target.value)} className="block w-full mt-2 rounded-xl bg-[#09090f] border border-white/10 p-3"/></label><button disabled={busy} className="bg-purple-600 rounded-xl px-5 py-3 font-bold disabled:opacity-50">Şifreyi güncelle</button></form></section></>}
 {tab==='listings'&&<section className={panel}><div className="flex justify-between items-center gap-3 mb-5"><h2 className="text-xl font-bold">İlanlarım</h2><Link href="/sell" className="bg-purple-600 rounded-xl px-4 py-2 text-sm">+ Yeni ilan</Link></div><p className="text-xs text-gray-400 mb-4">Son 100 ilan</p>{listingError?<p>İlanlar yüklenemedi.</p>:listings.length===0?<p className="text-gray-400">Henüz ilanın yok.</p>:listings.map(x=><Link key={x.id} href={`/product/${x.id}`} className="flex flex-wrap items-center gap-3 border-b border-white/10 py-4"><div className="flex-1 min-w-[140px]"><p className="font-bold break-all">{x.title}</p><p className="text-gray-400 text-xs mt-1">Satılabilir stok: {Math.max(0,Number(x.stock)-Number(x.reserved_stock))}</p></div><span className="text-purple-300 text-sm">{Number(x.price).toLocaleString('tr-TR',{style:'currency',currency:'TRY'})}</span><span className={'text-xs '+(x.status==='approved'?'text-green-400':x.status==='rejected'?'text-red-400':'text-yellow-400')}>{({approved:'Onaylı',pending:'Onay bekliyor',rejected:'Reddedildi'} as Record<string,string>)[x.status]||x.status}</span><ChevronRight size={16}/></Link>)}</section>}
 </div></div></div><footer className="border-t border-white/10 text-center text-gray-500 text-xs py-7">© 2026 GameFrom. Tüm hakları saklıdır.</footer></main>;
}
