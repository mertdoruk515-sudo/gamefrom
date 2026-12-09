'use client';

import { useEffect, useState, useRef } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import {
  ArrowLeft,
  Send,
  Gamepad2,
  RefreshCw,
  Check,
  CheckCheck,
  Wifi,
  WifiOff
} from 'lucide-react';

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
};

function mergeMessages(previous: Message[], incoming: Message[]) {
  const map = new Map(previous.map(m => [m.id, m]));

  for (const message of incoming) {
    const old = map.get(message.id);
    map.set(message.id, {
      ...message,
      read_at: message.read_at || old?.read_at || null
    });
  }

  return Array.from(map.values()).sort(
    (a, b) =>
      new Date(a.created_at).getTime() -
      new Date(b.created_at).getTime()
  );
}

function errorText(error: unknown) {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error
  ) {
    return String(error.message);
  }

  return 'Beklenmeyen bir hata oluştu.';
}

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
  const [connected, setConnected] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const client = supabase;

    if (!client) {
      setError('Veritabanı bağlantısı kurulamadı.');
      setLoading(false);
      return;
    }

    let active = true;

    setLoading(true);
    setAuthorized(false);
    setConnected(false);
    setMessages([]);
    setUserId('');
    setContent('');
    setError('');

    async function initialize() {
      if (!client) return;

      try {
        const { data: auth } = await client.auth.getUser();

        if (!active) return;

        if (!auth.user) {
          router.replace('/login');
          return;
        }

        const currentUser = auth.user.id;

        const {
          data: conversation,
          error: conversationError
        } = await client
          .from('conversations')
          .select('*')
          .eq('id', id)
          .single();

        if (!active) return;

        if (conversationError || !conversation) {
          throw new Error(
            'Sohbet bulunamadı veya erişim iznin yok.'
          );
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

        const [profileResult, productResult] =
          await Promise.all([
            client
              .from('profiles')
              .select('username')
              .eq('id', otherId)
              .maybeSingle(),

            client
              .from('products')
              .select('title')
              .eq('id', conversation.product_id)
              .maybeSingle()
          ]);

        if (!active) return;

        setOtherName(
          profileResult.data?.username ||
          'GameFrom kullanıcısı'
        );

        setProductTitle(
          productResult.data?.title || 'Ürün'
        );

        setUserId(currentUser);
        setAuthorized(true);

      } catch (err) {
        if (active) {
          setError(errorText(err));
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [id, router]);

  useEffect(() => {
    const client = supabase;

    if (!client || !authorized || !userId) return;

    let active = true;

    async function markRead() {
      if (!client || !active) return;
      if (document.visibilityState !== 'visible') return;

      const { error: readError } = await client
        .from('messages')
        .update({
          read_at: new Date().toISOString()
        })
        .eq('conversation_id', id)
        .neq('sender_id', userId)
        .is('read_at', null);

      if (readError) {
        console.error('Okundu hatası:', readError);
      }
    }

    async function refreshMessages() {
      if (!client || !active) return;

      try {
        const { data, error: messageError } = await client
          .from('messages')
          .select('*')
          .eq('conversation_id', id)
          .order('created_at', { ascending: false })
          .limit(200);

        if (!active) return;

        if (messageError) throw messageError;

        setMessages(previous =>
          mergeMessages(previous, (data || []) as Message[])
        );

        await markRead();

      } catch (err) {
        if (active) {
          setError(errorText(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const channel = client
      .channel(`gamefrom-chat-${id}`)

      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${id}`
        },
        payload => {
          if (!active) return;

          const message = payload.new as Message;

          setMessages(previous =>
            mergeMessages(previous, [message])
          );

          if (message.sender_id !== userId) {
            void markRead();
          }
        }
      )

      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${id}`
        },
        payload => {
          if (!active) return;

          const message = payload.new as Message;

          setMessages(previous =>
            mergeMessages(previous, [message])
          );
        }
      )

      .subscribe(status => {
        if (!active) return;

        setConnected(status === 'SUBSCRIBED');

        if (status === 'SUBSCRIBED') {
          void refreshMessages();
        }
      });

    void refreshMessages();

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshMessages();
      }
    }, 10000);

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        void refreshMessages();
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    );

    return () => {
      active = false;

      window.clearInterval(interval);

      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );

      void client.removeChannel(channel);
    };

  }, [id, userId, authorized]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }, [messages.length]);

  async function sendMessage(e: FormEvent) {
    e.preventDefault();

    const client = supabase;

    if (
      !client ||
      !authorized ||
      !userId ||
      !content.trim() ||
      sending
    ) return;

    const text = content.trim();

    if (text.length > 3000) {
      setError('Mesaj en fazla 3000 karakter olabilir.');
      return;
    }

    setSending(true);
    setError('');

    try {
      const { data, error: sendError } = await client
        .from('messages')
        .insert({
          conversation_id: id,
          sender_id: userId,
          content: text
        })
        .select('*')
        .single();

      if (sendError) throw sendError;

      if (data) {
        setMessages(previous =>
          mergeMessages(previous, [data as Message])
        );

        setContent(previous =>
          previous.trim() === text ? '' : previous
        );
      }

    } catch (err) {
      setError('Mesaj gönderilemedi: ' + errorText(err));
    } finally {
      setSending(false);
    }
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
          <RefreshCw
            size={32}
            className="animate-spin mx-auto text-purple-400 mb-4"
          />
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

          <div className="p-5 border-b border-white/10 flex items-center gap-4">

            <div className="w-12 h-12 shrink-0 rounded-full bg-purple-600 flex items-center justify-center">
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

            {connected ? (
              <span className="flex items-center gap-2 text-green-400 text-xs font-bold">
                <Wifi size={16} />
                Canlı bağlantı
              </span>
            ) : (
              <span className="flex items-center gap-2 text-yellow-400 text-xs">
                <WifiOff size={16} />
                Bağlantı bekleniyor
              </span>
            )}

          </div>

          <div className="h-[55vh] min-h-[350px] overflow-y-auto p-5 space-y-4">

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            {authorized && messages.length === 0 && !error && (
              <div className="h-full flex flex-col items-center justify-center text-center">

                <Gamepad2
                  size={48}
                  className="text-purple-400 mb-4"
                />

                <h2 className="font-bold text-lg">
                  Sohbet başladı!
                </h2>

                <p className="text-gray-400 text-sm mt-2">
                  İlk mesajını gönder.
                </p>

              </div>
            )}

            {authorized && messages.map(message => {
              const mine = message.sender_id === userId;

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    mine ? 'justify-end' : 'justify-start'
                  }`}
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

                    <div className="flex items-center justify-end gap-2 text-[10px] mt-2 text-gray-300">

                      <span>
                        {formatTime(message.created_at)}
                      </span>

                      {mine && (
                        message.read_at ? (
                          <>
                            <CheckCheck
                              size={15}
                              className="text-cyan-300"
                            />
                            <span>Okundu</span>
                          </>
                        ) : (
                          <Check size={15} />
                        )
                      )}

                    </div>

                  </div>
                </div>
              );
            })}

            <div ref={bottomRef} />

          </div>

          {authorized && (
            <>
              <form
                onSubmit={sendMessage}
                className="p-4 border-t border-white/10 flex gap-3 items-end"
              >

                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  onKeyDown={e => {
                    if (
                      e.key === 'Enter' &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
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
                  {sending ? (
                    <RefreshCw
                      size={20}
                      className="animate-spin"
                    />
                  ) : (
                    <Send size={20} />
                  )}
                </button>

              </form>

              <div className="flex justify-between gap-2 text-gray-500 text-[10px] px-5 pb-3">

                <span>
                  Enter: Gönder · Shift + Enter: Yeni satır
                </span>

                <span>
                  {content.length}/3000
                </span>

              </div>
            </>
          )}

        </section>
      </div>
    </main>
  );
}
