
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import {
  MessageCircle,
  ArrowLeft,
  Search,
  RefreshCw,
  Gamepad2
} from 'lucide-react';

type Conversation = {
  id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
};

type Product = {
  id: string;
  title: string;
  image_url: string | null;
  image_urls: string[] | null;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
};

type Profile = {
  id: string;
  username: string | null;
};

type InboxItem = {
  conversation: Conversation;
  product: Product | null;
  otherUser: Profile | null;
  lastMessage: Message | null;
  unread: number;
};

export default function MessagesPage() {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    if (!supabase) {
      setError('Veritabanı bağlantısı kurulamadı.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        window.location.href = '/login';
        return;
      }

      const currentUser = authData.user.id;
      setUserId(currentUser);

      const { data: conversations, error: conversationError } =
        await supabase
          .from('conversations')
          .select('*')
          .or(`buyer_id.eq.${currentUser},seller_id.eq.${currentUser}`)
          .order('created_at', { ascending: false });

      if (conversationError) throw new Error('Konuşmalar: ' + conversationError.message);

      const conversationList = (conversations || []) as Conversation[];

      if (conversationList.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      const conversationIds = conversationList.map(c => c.id);
      const productIds = [...new Set(conversationList.map(c => c.product_id))];

      const otherUserIds = [
        ...new Set(
          conversationList.map(c =>
            c.buyer_id === currentUser ? c.seller_id : c.buyer_id
          )
        )
      ];

      const [
        { data: products, error: productsError },
        { data: messages, error: messagesError },
        { data: profiles, error: profilesError }
      ] = await Promise.all([
        supabase.from('products').select('id,title,image_url,image_urls')
          .in('id', productIds),

        supabase.from('messages').select('*')
          .in('conversation_id', conversationIds)
          .order('created_at', { ascending: false }),

        supabase.from('profiles').select('id,username')
          .in('id', otherUserIds)
      ]);

      if (productsError) console.warn('Ürün bilgileri:', productsError);
      if (messagesError) throw new Error('Mesajlar: ' + messagesError.message);
      if (profilesError) console.warn('Profil bilgileri:', profilesError);

      const productMap = new Map(
        ((products || []) as Product[]).map(p => [String(p.id), p])
      );

      const profileMap = new Map(
        ((profiles || []) as Profile[]).map(p => [p.id, p])
      );

      const messageList = (messages || []) as Message[];

      const result: InboxItem[] = conversationList.map(conversation => {
        const conversationMessages = messageList.filter(
          m => m.conversation_id === conversation.id
        );

        const lastMessage = conversationMessages[0] || null;

        const unread = conversationMessages.filter(
          m => m.sender_id !== currentUser && !m.read_at
        ).length;

        const otherId =
          conversation.buyer_id === currentUser
            ? conversation.seller_id
            : conversation.buyer_id;

        return {
          conversation,
          product: productMap.get(String(conversation.product_id)) || null,
          otherUser: profileMap.get(otherId) || null,
          lastMessage,
          unread
        };
      });

      result.sort((a, b) =>
        new Date(b.lastMessage?.created_at || b.conversation.created_at).getTime() -
        new Date(a.lastMessage?.created_at || a.conversation.created_at).getTime()
      );
      setItems(result);
    } catch (err) {
      console.error('Mesajlar yüklenemedi:', err);
      setError(
        err instanceof Error ? err.message :
        typeof err === 'object' && err !== null && 'message' in err
          ? String(err.message) : 'Mesajlar yüklenirken hata oluştu.'
      );
    }

    setLoading(false);
  }

  const filteredItems = items.filter(item => {
    const text = search.toLocaleLowerCase('tr-TR');

    return (
      (item.product?.title || '').toLocaleLowerCase('tr-TR').includes(text) ||
      (item.otherUser?.username || '').toLocaleLowerCase('tr-TR').includes(text) ||
      (item.lastMessage?.content || '').toLocaleLowerCase('tr-TR').includes(text)
    );
  });

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short'
    });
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

          <Link href="/" className="text-gray-400 hover:text-white text-sm">
            Ana sayfa
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 py-9">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-7"
        >
          <ArrowLeft size={17} />
          Ana sayfa
        </Link>

        <div className="flex items-center justify-between gap-4 mb-7">
          <div>
            <span className="text-purple-400 text-xs font-bold tracking-[3px]">
              GAMEFROM
            </span>
            <h1 className="text-3xl md:text-4xl font-black mt-2">
              Mesajlarım
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Alıcı ve satıcı konuşmalarını buradan yönet.
            </p>
          </div>

          <button
            onClick={loadMessages}
            className="bg-[#20202d] border border-white/10 rounded-xl p-3 hover:border-purple-500"
            aria-label="Mesajları yenile"
          >
            <RefreshCw size={19} />
          </button>
        </div>

        <div className="flex items-center gap-3 bg-[#151521] border border-white/10 rounded-2xl px-4 mb-6">
          <Search size={19} className="text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Satıcı, ürün veya mesaj ara..."
            className="flex-1 min-w-0 bg-transparent py-4 outline-none text-white"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-300 mb-5">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-24 text-gray-400">
            <RefreshCw className="animate-spin mx-auto mb-4" size={30} />
            Mesajlar yükleniyor...
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <button onClick={loadMessages} className="bg-purple-600 px-6 py-3 rounded-xl font-bold">Tekrar dene</button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-[#151521] border border-white/10 rounded-3xl py-20 px-5 text-center">
            <MessageCircle size={55} className="mx-auto text-purple-400 mb-5" />
            <h2 className="text-xl font-black mb-2">
              {search.trim() ? 'Aramana uygun sohbet bulunamadı' : 'Henüz mesajın yok'}
            </h2>
            <p className="text-gray-400 text-sm mb-7">
              Bir ilana girerek satıcıyla konuşmaya başlayabilirsin.
            </p>
            <Link
              href="/search"
              className="inline-block bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-bold"
            >
              İlanları keşfet
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map(item => {
              const image =
                item.product?.image_urls?.[0] ||
                item.product?.image_url;

              return (
                <Link
                  key={item.conversation.id}
                  href={`/messages/${item.conversation.id}`}
                  className="flex items-center gap-4 bg-[#151521] border border-white/10 hover:border-purple-500 rounded-2xl p-4 transition"
                >
                  <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-[#252536]">
                    {image ? (
                      <img
                        src={image}
                        alt={item.product?.title || 'Ürün'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Gamepad2 size={28} className="text-purple-400" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-3">
                      <h3 className="font-bold truncate">
                        {item.otherUser?.username || 'GameFrom kullanıcısı'}
                      </h3>

                      <span className="text-xs text-gray-500 shrink-0">
                        {item.lastMessage
                          ? formatDate(item.lastMessage.created_at)
                          : formatDate(item.conversation.created_at)}
                      </span>
                    </div>

                    <p className="text-purple-300 text-xs mt-1 truncate">
                      {item.product?.title || 'Ürün'}
                    </p>

                    <p className="text-gray-400 text-sm mt-2 truncate">
                      {item.lastMessage
                        ? `${item.lastMessage.sender_id === userId ? 'Sen: ' : ''}${item.lastMessage.content}`
                        : 'Henüz mesaj gönderilmedi.'}
                    </p>
                  </div>

                  {item.unread > 0 && (
                    <span className="bg-purple-600 rounded-full min-w-6 h-6 px-2 flex items-center justify-center text-xs font-bold">
                      {item.unread}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}

      </div>
    </main>
  );
}
