'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Volume2, VolumeX, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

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
  return <div ref={root} className="fixed bottom-5 right-5 z-[100] text-white">
    <button type="button" aria-label={`Bildirimler, ${count} okunmamış`} aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="relative flex items-center justify-center w-11 h-11 rounded-xl border border-white/10 bg-[#1b1824] hover:bg-purple-500/20"><Bell size={21} className="text-purple-300"/>{count>0&&<span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full min-w-[20px] h-5 px-1 text-[10px] font-bold flex items-center justify-center">{count>99?'99+':count}</span>}</button>
    {open&&<section aria-label="Bildirim merkezi" className="fixed left-3 right-3 bottom-20 md:left-auto md:right-5 md:w-[380px] z-[70] bg-[#1b1824] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10"><div className="flex items-center justify-between gap-2"><h2 className="font-bold text-lg">Bildirimler</h2><button type="button" onClick={toggleSound} className="flex items-center gap-1 text-xs text-purple-300" aria-pressed={sound}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>} {sound?'Ses açık':'Ses kapalı'}</button><button type="button" onClick={()=>setOpen(false)} aria-label="Kapat"><X size={18}/></button></div><div className="flex justify-between items-center mt-3 text-xs"><span className="text-gray-400">{count} okunmamış</span><button disabled={busy||count===0} onClick={()=>void mark()} className="text-purple-300 disabled:opacity-40">Tümünü okundu işaretle</button></div><div className="mt-3 flex items-center justify-between gap-2"><button type="button" onClick={()=>void play(true)} className="flex items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-xs font-bold"><Volume2 size={15}/> Sesi test et</button><span className="text-xs text-gray-400">{!sound?'Ses kapalı':ready?'Ses bağlantısı hazır':'Ses etkinleştirilmeli'}</span></div>{audioMessage&&<p role="status" className="text-xs text-purple-300 mt-2">{audioMessage}</p>}</div>
      {error&&<p role="alert" className="p-3 text-red-300 text-xs">{error}</p>}
      <div className="max-h-[55vh] overflow-y-auto">{items.length===0?<p className="p-8 text-center text-gray-400 text-sm">Henüz bildirim yok.</p>:items.map(n=><button key={n.id} type="button" disabled={busy} onClick={async()=>{if(!n.is_read&&!(await mark(n.id)))return;setOpen(false);if(n.link&&/^\/(?:orders|profile|messages\/[a-zA-Z0-9-]+|product\/[a-zA-Z0-9-]+|support(?:\/[a-zA-Z0-9-]+)?|admin\/support(?:\/[a-zA-Z0-9-]+)?)$/.test(n.link))router.push(n.link);}} className={'w-full text-left flex gap-3 p-4 border-b border-white/5 hover:bg-white/5 '+(!n.is_read?'bg-purple-500/10':'')}><Bell size={18} className="text-purple-400 shrink-0 mt-1"/><span className="min-w-0 flex-1"><span className="block font-bold text-sm break-words">{n.title}</span><span className="block text-xs text-gray-400 mt-1 break-words">{n.content}</span><span className="block text-[10px] text-gray-500 mt-2">{new Date(n.created_at).toLocaleString('tr-TR')}</span></span>{!n.is_read&&<span className="w-2 h-2 rounded-full bg-purple-400 shrink-0 mt-2"/>}</button>)}</div><p className="p-3 text-center text-xs text-gray-400">Son 100 bildirim</p>
    </section>}
  </div>;
}

export default function GlobalNotifications() {
  const [userId, setUserId] = useState('');
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id || '');
    });
    return () => subscription.unsubscribe();
  }, []);
  return userId ? <NotificationCenter key={userId} userId={userId} /> : null;
}
