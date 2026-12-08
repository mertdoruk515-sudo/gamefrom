
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { ArrowLeft, Send, Gamepad2, RefreshCw } from 'lucide-react';

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
};

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [userId, setUserId] = useState('');
  const [otherName, setOtherName] = useState('Kullanıcı');
  const [productTitle, setProductTitle] = useState('Ürün');
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChat();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadChat() {
    if (!supabase) {
      setError('Veritabanı bağlantısı kurulamadı.');
      setLoading(false);
      return;
    }

    try {
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        router.replace('/login');
        return;
      }

      const currentUser = auth.user.id;
      setUserId(currentUser);

      const { data: conversation, error: conversationError } =
        await supabase
          .from('conversations')
          .select('*')
          .eq('id', id)
          .single();

      if (conversationError || !conversation) {
        throw new Error('Sohbet bulunamadı veya erişim iznin yok.');
      }

      if (
        conversation.buyer_id !== currentUser &&
        conversation.seller_id !== currentUser
      ) {
        throw new Error('Bu sohbete erişim iznin yok.');
      }

      const otherId =
        conversation.buyer_id === currentUser
          ? conversation.seller_id
          : conversation.buyer_id;

      const [
        { data: profile },
        { data: product },
        { data: messageData, error: messageError }
      ] = await Promise.all([
        supabase.from('profiles')
          .select('username')
          .eq('id', otherId)
          .maybeSingle(),

        supabase.from('products')
          .select('title')
          .eq('id', conversation.product_id)
          .maybeSingle(),

        supabase.from('messages')
          .select('*')
          .eq('conversation_id', id)
          .order('created_at', { ascending: true })
      ]);

      if (messageError) throw messageError;

      setOtherName(profile?.username || 'GameFrom kullanıcısı');
      setProductTitle(product?.title || 'Ürün');

      setMessages((messageData || []) as Message[]);

      // Gelen okunmamış mesajları okundu yap.
      await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('conversation_id', id)
        .neq('sender_id', currentUser)
        .is('read_at', null);

      setError('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Sohbet yüklenemedi.'
      );
    }

    setLoading(false);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();

    if (!supabase || !userId || !content.trim() || sending) return;

    const text = content.trim();

    if (text.length > 3000) {
      setError('Mesaj en fazla 3000 karakter olabilir.');
      return;
    }

    setSending(true);
    setError('');

    const { data, error: sendError } = await supabase
      .from('messages')
      .insert({
        conversation_id: id,
        sender_id: userId,
        content: text
      })
      .select('*')
      .single();

    if (sendError) {
      setError('Mesaj gönderilemedi: ' + sendError.message);
    } else if (data) {
      setMessages(previous => [...previous, data as Message]);
      setContent('');
    }

    setSending(false);
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        <div className="text-center">
          <RefreshCw size={32} className="animate-spin mx-auto text-purple-400 mb-4" />
          Sohbet yükleniyor...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      <header className="bg-[#101019] border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 h-20 flex items-center justify-between">
          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[130px] h-[45px] object-contain"
            />
          </Link>

          <Link
            href="/messages"
            className="text-gray-300 hover:text-white text-sm"
          >
            Mesajlarım
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">

        <Link
          href="/messages"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-5"
        >
          <ArrowLeft size={17} />
          Gelen kutusu
        </Link>

        <section className="bg-[#151521] border border-white/10 rounded-3xl overflow-hidden">

          {/* SOHBET BAŞLIĞI */}
          <div className="p-5 border-b border-white/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center">
              <Gamepad2 size={25} />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="font-black text-lg truncate">
                {otherName}
              </h1>
              <p className="text-gray-400 text-xs truncate">
                İlan: {productTitle}
              </p>
            </div>

            <span className="text-green-400 text-xs font-bold">
              Sohbet
            </span>
          </div>

          {/* MESAJLAR */}
          <div className="h-[55vh] min-h-[350px] overflow-y-auto p-5 space-y-4">

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <Gamepad2 size={48} className="text-purple-400 mb-4" />
                <h2 className="font-bold text-lg">
                  Sohbet başladı!
                </h2>
                <p className="text-gray-400 text-sm mt-2">
                  İlk mesajını gönder.
                </p>
              </div>
            ) : (
              messages.map(message => {
                const mine = message.sender_id === userId;

                return (
                  <div
                    key={message.id}
                    className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 ${
                        mine
                          ? 'bg-purple-600 rounded-br-sm'
                          : 'bg-[#292938] rounded-bl-sm'
                      }`}
                    >
                      <p className="text-sm leading-6 whitespace-pre-wrap break-words">
                        {message.content}
                      </p>

                      <p className={`text-[10px] mt-2 text-right ${
                        mine ? 'text-purple-200' : 'text-gray-500'
                      }`}>
                        {formatTime(message.created_at)}
                        {mine && message.read_at ? ' · Okundu' : ''}
                      </p>
                    </div>
                  </div>
                );
              })
            )}

            <div ref={bottomRef} />
          </div>

          {/* MESAJ GÖNDERME */}
          <form
            onSubmit={sendMessage}
            className="p-4 border-t border-white/10 flex gap-3 items-end"
          >
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Mesajını yaz..."
              maxLength={3000}
              rows={2}
              className="flex-1 min-w-0 resize-none bg-[#20202d] border border-white/10 rounded-xl p-3 outline-none focus:border-purple-500 text-sm"
            />

            <button
              type="submit"
              disabled={!content.trim() || sending}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed p-4 rounded-xl transition"
              aria-label="Mesaj gönder"
            >
              <Send size={20} />
            </button>
          </form>

          <p className="text-gray-600 text-[10px] px-5 pb-3">
            Enter: Gönder · Shift + Enter: Yeni satır
          </p>

        </section>
      </div>
    </main>
  );
}
