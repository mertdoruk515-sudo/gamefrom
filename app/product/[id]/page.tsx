
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import {
  ShoppingCart,
  ArrowLeft,
  Gamepad2,
  Star,
  ShieldCheck,
  Store,
  MessageCircle,
  RefreshCw
} from 'lucide-react';

type Product = {
  id: string | number;
  seller_id: string;
  title: string;
  description: string | null;
  category: string | null;
  game: string | null;
  price: number;
  stock: number | null;
  reserved_stock: number | null;
  status: string;
  image_url: string | null;
  image_urls: string[] | null;
};

type Comment = {
  id: string;
  product_id: string;
  user_id: string;
  display_name: string;
  content: string;
  rating: number | null;
  created_at: string;
};

type Profile = {
  id: string;
  username: string | null;
};

const CART_KEY = 'gamefrom-cart';

function availableStock(item: Product) {
  return Math.max(0, Number(item.stock ?? 0) - Number(item.reserved_stock ?? 0));
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [seller, setSeller] = useState<Profile | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);

  const [sellerRating, setSellerRating] = useState(0);
  const [sellerReviewCount, setSellerReviewCount] = useState(0);
  const [sellerProductCount, setSellerProductCount] = useState(0);

  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);
  const [messageStarting, setMessageStarting] = useState(false);

  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState('Kullanıcı');

  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadPage();
  }, [id]);

  useEffect(() => {
    let active = true;
    async function refreshStock() {
      if (!supabase) return;
      const { data, error } = await supabase.from('products')
        .select('id, stock, reserved_stock, status, price').eq('id', id).maybeSingle();
      if (!active || error) return;
      setProduct(previous => previous && String(previous.id) === id
        ? data ? { ...previous, ...data } : null
        : previous);
    }
    const timer = window.setInterval(() => { void refreshStock(); }, 10000);
    window.addEventListener('focus', refreshStock);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshStock);
    };
  }, [id]);

  async function loadPage() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const { data: authData } = await supabase.auth.getUser();
      setUser(authData.user ?? null);

      if (authData.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, username')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (profile?.username) {
          setUsername(profile.username);
        }
      }

      const { data: item, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !item) {
        setProduct(null);
        setLoading(false);
        return;
      }

      setProduct(item as Product);
      setSelectedImage(0);

      // SATICI PROFİLİ
      if (item.seller_id) {
        const { data: sellerData } = await supabase
          .from('profiles')
          .select('id, username')
          .eq('id', item.seller_id)
          .maybeSingle();

        setSeller(sellerData);

        const { data: sellerProducts } = await supabase
          .from('products')
          .select('id')
          .eq('seller_id', item.seller_id)
          .eq('status', 'approved');

        const sellerIds = (sellerProducts || []).map(p => p.id);

        setSellerProductCount(sellerIds.length);

        if (sellerIds.length > 0) {
          const { data: sellerComments } = await supabase
            .from('product_comments')
            .select('rating')
            .in('product_id', sellerIds);

          const ratings = (sellerComments || [])
            .map(c => Number(c.rating))
            .filter(r => Number.isFinite(r) && r >= 1 && r <= 5);

          setSellerReviewCount(ratings.length);

          setSellerRating(
            ratings.length
              ? ratings.reduce((sum, value) => sum + value, 0) / ratings.length
              : 0
          );
        }
      }

      // BENZER İLANLAR
      let similarQuery = supabase
        .from('products')
        .select('*')
        .eq('status', 'approved')
        .neq('id', item.id)
        .eq('category', item.category);

      if (item.game) {
        similarQuery = similarQuery.eq('game', item.game);
      }

      const { data: similarData } = await similarQuery.limit(4);

      setSimilar((similarData || []) as Product[]);

      // YORUMLAR
      const { data: commentData } = await supabase
        .from('product_comments')
        .select('*')
        .eq('product_id', id)
        .order('created_at', { ascending: false });

      setComments((commentData || []) as Comment[]);
    } catch (error) {
      console.error('Ürün sayfası yüklenemedi:', error);
    }

    setLoading(false);
  }

  function getImages(item: Product): string[] {
    const images = Array.isArray(item.image_urls)
      ? item.image_urls.filter(Boolean)
      : [];

    if (images.length > 0) return images;
    if (item.image_url) return [item.image_url];

    return [];
  }

  function formatPrice(price: number) {
    return Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2
    });
  }

  // SEPETE EKLE
  async function addToCart(item: Product) {
    if (cartLoading || !supabase) return;

    setCartLoading(true);

    try {
      const { data: fresh, error } = await supabase
        .from('products').select('*').eq('id', item.id).maybeSingle();
      if (error) throw error;
      if (!fresh) {
        setProduct(null);
        setMessage('İlan artık satışta değil.');
        return;
      }
      item = fresh as Product;
      setProduct(item);
      if (item.status !== 'approved' || user?.id === item.seller_id || availableStock(item) < 1) {
        setMessage('Bu ilan şu anda satın alınamaz.');
        return;
      }
      const saved = localStorage.getItem(CART_KEY);
      const cart = saved ? JSON.parse(saved) : [];

      if (!Array.isArray(cart)) {
        throw new Error('Sepet verisi geçersiz.');
      }

      const existing = cart.find(
        (x: any) => String(x.id) === String(item.id)
      );

      if (existing) {
        const nextQuantity = Math.max(1, Number(existing.quantity) || 1) + 1;
        if (nextQuantity > availableStock(item)) {
          setMessage('Sepetindeki adet satılabilir stok sınırına ulaştı.');
          return;
        }
        existing.quantity = nextQuantity;
        existing.price = Number(item.price);
      } else {
        cart.push({
          id: String(item.id),
          title: item.title,
          price: Number(item.price),
          image: getImages(item)[0] || '',
          quantity: 1
        });
      }

      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));

      setMessage('Ürün sepetine eklendi!');
    } catch (error) {
      console.error(error);
      setMessage('Sepete ekleme başarısız oldu.');
    } finally {
      setCartLoading(false);
    }
  }

  // SATICIYLA SOHBET BAŞLAT
  async function startConversation() {
    if (!supabase || !product || messageStarting) return;

    setMessageStarting(true);
    setMessage('');

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.push('/login');
        return;
      }

      const currentUser = authData.user.id;

      if (currentUser === product.seller_id) {
        setMessage('Kendi ilanına mesaj gönderemezsin.');
        return;
      }

      // ÖNCE MEVCUT SOHBETİ ARA
      const { data: existing, error: findError } = await supabase
        .from('conversations')
        .select('id')
        .eq('product_id', product.id)
        .eq('buyer_id', currentUser)
        .maybeSingle();

      if (findError) throw findError;

      if (existing) {
        router.push(`/messages/${existing.id}`);
        return;
      }

      // YENİ SOHBET OLUŞTUR
      const { data: conversation, error: createError } = await supabase
        .from('conversations')
        .insert({
          product_id: product.id,
          buyer_id: currentUser,
          seller_id: product.seller_id
        })
        .select('id')
        .single();

      if (createError) throw createError;

      router.push(`/messages/${conversation.id}`);
    } catch (error) {
      console.error('Sohbet başlatma hatası:', error);

      setMessage(
        error instanceof Error
          ? 'Sohbet açılamadı: ' + error.message
          : 'Sohbet açılamadı.'
      );
    } finally {
      setMessageStarting(false);
    }
  }

  // YORUM GÖNDER
  async function submitComment() {
    if (!supabase || !product) return;

    if (!user) {
      router.push('/login');
      return;
    }

    if (!commentText.trim()) {
      setMessage('Lütfen yorumunu yaz.');
      return;
    }

    setSending(true);
    setMessage('');

    const { error } = await supabase
      .from('product_comments')
      .insert({
        product_id: product.id,
        user_id: user.id,
        display_name: username,
        content: commentText.trim(),
        rating
      });

    if (error) {
      setMessage('Yorum gönderilemedi: ' + error.message);
    } else {
      setCommentText('');
      setRating(5);
      setMessage('Değerlendirmen gönderildi!');
      await loadPage();
    }

    setSending(false);
  }

  const validRatings = comments
    .map(c => Number(c.rating))
    .filter(r => Number.isFinite(r) && r >= 1 && r <= 5);

  const averageRating = validRatings.length
    ? validRatings.reduce((sum, value) => sum + value, 0) / validRatings.length
    : 0;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        <div className="text-center">
          <RefreshCw size={35} className="mx-auto text-purple-400 mb-4 animate-spin" />
          Ürün yükleniyor...
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-3">Ürün bulunamadı</h1>
          <Link href="/" className="bg-purple-600 px-6 py-3 rounded-xl font-bold">
            Ana sayfaya dön
          </Link>
        </div>
      </main>
    );
  }

  const images = getImages(product);
  const currentImage = images[selectedImage];
  const available = availableStock(product);
  const inStock = available > 0;
  const isSeller = user?.id === product.seller_id;
  const canBuy = inStock && product.status === 'approved' && !isSeller;

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      {/* HEADER */}
      <header className="border-b border-white/10 bg-[#101019]">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[130px] h-[45px] object-contain"
            />
          </Link>

          <div className="flex gap-4 items-center">
            <Link href="/" className="text-gray-300 hover:text-white text-sm">
              Ana sayfa
            </Link>
            <Link
              href="/messages"
              className="text-gray-300 hover:text-white text-sm"
            >
              Mesajlarım
            </Link>
            <Link
              href="/cart"
              className="bg-purple-600 hover:bg-purple-500 px-4 py-3 rounded-xl font-bold text-sm flex gap-2 items-center"
            >
              <ShoppingCart size={18} />
              Sepetim
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-8">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8"
        >
          <ArrowLeft size={17} />
          Ana sayfaya dön
        </Link>

        {message && (
          <div className="mb-5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 text-purple-200">
            {message}
          </div>
        )}

        {/* ÜRÜN VE SATIN ALMA */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* FOTOĞRAFLAR */}
          <div>
            <div className="bg-[#151521] border border-white/10 rounded-3xl overflow-hidden">
              <div className="aspect-[4/3] flex items-center justify-center bg-[#11111b]">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={product.title}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Gamepad2 size={80} className="text-purple-400" />
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-3 mt-4">
                {images.slice(0, 5).map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-xl border-2 ${
                      selectedImage === index
                        ? 'border-purple-500'
                        : 'border-white/10'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Ürün fotoğrafı ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SATIN ALMA KARTI */}
          <div className="bg-[#151521] border border-white/10 rounded-3xl p-6 md:p-8">

            <div className="flex flex-wrap gap-2 mb-5">
              {product.game && (
                <span className="bg-purple-500/15 text-purple-300 px-3 py-2 rounded-full text-xs font-bold">
                  {product.game}
                </span>
              )}
              <span className="bg-purple-500/15 text-purple-300 px-3 py-2 rounded-full text-xs font-bold">
                {product.category || 'Oyun Ürünü'}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black leading-tight mb-5">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <div className="text-yellow-400 text-lg">
                {averageRating > 0
                  ? '★'.repeat(Math.round(averageRating)) + '☆'.repeat(5 - Math.round(averageRating))
                  : '☆☆☆☆☆'}
              </div>
              <span className="text-gray-400 text-sm">
                {averageRating > 0
                  ? `${averageRating.toFixed(1)} / 5 (${validRatings.length} puan)`
                  : 'Henüz değerlendirme yok'}
              </span>
            </div>

            <div className="border-y border-white/10 py-6 mb-6">
              <p className="text-gray-400 text-sm mb-2">Satış fiyatı</p>
              <div className="text-4xl font-black text-purple-300">
                {formatPrice(Number(product.price))}
              </div>
            </div>

            {/* SATICI PROFİLİ */}
            <div className="mb-6">
              <p className="text-gray-400 text-sm mb-3">Satıcı bilgileri</p>

              <Link
                href={`/seller/${product.seller_id}`}
                className="flex items-center gap-4 bg-[#20202d] rounded-2xl p-5 border border-white/10 hover:border-purple-500 transition"
              >
                <div className="w-14 h-14 shrink-0 rounded-full bg-purple-600 flex items-center justify-center text-2xl font-black">
                  {(seller?.username || 'S').charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-black text-lg">
                    {seller?.username || 'GameFrom Satıcısı'}
                  </p>

                  <p className="text-yellow-400 text-sm mt-1">
                    {sellerRating > 0
                      ? `★ ${sellerRating.toFixed(1)}`
                      : 'Henüz puan yok'}
                    <span className="text-gray-500 ml-2">
                      ({sellerReviewCount} değerlendirme)
                    </span>
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {sellerProductCount} aktif ilan
                  </p>
                </div>

                <span className="text-purple-300 text-xs font-bold whitespace-nowrap">
                  Profili gör →
                </span>
              </Link>
            </div>

            {/* STOK */}
            <div className="mb-7">
              <p className="text-gray-400 text-sm mb-2">Stok durumu</p>
              <p className={`font-semibold ${inStock && product.status === 'approved' ? 'text-green-400' : 'text-red-400'}`}>
                {product.status !== 'approved' ? 'Satışa kapalı' : inStock ? `Stokta Var • ${available} adet` : Number(product.stock) > 0 ? 'Tüm stok rezerve edildi' : 'Stok Tükendi'}
              </p>
            </div>

            {/* SEPET */}
            <button
              onClick={() => addToCart(product)}
              disabled={!canBuy || cartLoading}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-2xl py-4 font-black text-lg transition flex items-center justify-center gap-3"
            >
              <ShoppingCart size={21} />
              {cartLoading
                ? 'EKLENİYOR...'
                : isSeller
                  ? 'KENDİ İLANIN'
                  : product.status !== 'approved'
                    ? 'SATIŞA KAPALI'
                    : inStock ? 'SEPETE EKLE' : 'STOKTA YOK'}
            </button>

            <button
              onClick={() => router.push('/cart')}
              className="w-full mt-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl py-4 font-bold"
            >
              SEPETİME GİT
            </button>

            {/* MESAJ GÖNDER */}
            {!isSeller && (
              <button
                onClick={startConversation}
                disabled={messageStarting}
                className="w-full mt-3 bg-[#252536] hover:bg-[#34344a] border border-purple-500/40 rounded-2xl py-4 font-bold flex items-center justify-center gap-3 transition disabled:opacity-50"
              >
                <MessageCircle size={21} />
                {messageStarting
                  ? 'SOHBET AÇILIYOR...'
                  : 'SATICIYA MESAJ GÖNDER'}
              </button>
            )}

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-5">
              <ShieldCheck size={16} className="text-purple-400" />
              GameFrom dijital oyun pazaryeri
            </div>
          </div>
        </section>

        {/* AÇIKLAMA */}
        <section className="mt-10 bg-[#151521] border border-white/10 rounded-3xl p-6 md:p-8">
          <h2 className="text-2xl font-black mb-5">Ürün açıklaması</h2>
          <p className="text-gray-300 leading-8 whitespace-pre-wrap">
            {product.description || 'Bu ürün için henüz açıklama eklenmemiş.'}
          </p>
        </section>

        {/* BENZER İLANLAR */}
        <section className="mt-12">
          <div className="mb-6">
            <span className="text-purple-400 text-xs font-bold tracking-[3px]">
              SENİN İÇİN
            </span>
            <h2 className="text-2xl font-black mt-2">Benzer ilanlar</h2>
            <p className="text-gray-400 text-sm mt-2">
              Aynı oyun ve kategorideki diğer ilanlar.
            </p>
          </div>

          {similar.length === 0 ? (
            <div className="bg-[#151521] border border-white/10 rounded-2xl p-8 text-center text-gray-400">
              Şimdilik benzer ilan bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {similar.map(item => {
                const itemImage = getImages(item)[0];

                return (
                  <Link
                    key={item.id}
                    href={`/product/${item.id}`}
                    className="bg-[#151521] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500 transition group"
                  >
                    <div className="aspect-[4/3] bg-[#20202d]">
                      {itemImage ? (
                        <img
                          src={itemImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center">
                          <Gamepad2 size={40} className="text-purple-400" />
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <p className="text-purple-300 text-xs">
                        {item.game || item.category}
                      </p>
                      <h3 className="font-bold text-sm mt-2 line-clamp-2 min-h-10">
                        {item.title}
                      </h3>
                      <strong className="text-purple-300 block mt-4">
                        {formatPrice(Number(item.price))}
                      </strong>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* YORUMLAR */}
        <section className="mt-12 bg-[#151521] border border-white/10 rounded-3xl p-6 md:p-8">

          <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
            <div>
              <span className="text-purple-400 text-xs font-bold tracking-[3px]">
                TOPLULUK
              </span>
              <h2 className="text-2xl font-black mt-2">
                Yorumlar ve değerlendirmeler
              </h2>
              <p className="text-gray-400 text-sm mt-2">
                Kullanıcıların ürün hakkındaki görüşleri.
              </p>
            </div>

            <div className="text-right">
              <div className="text-yellow-400 text-3xl font-black">
                {averageRating > 0 ? averageRating.toFixed(1) : '—'} ★
              </div>
              <p className="text-gray-500 text-xs">
                {validRatings.length} puan
              </p>
            </div>
          </div>

          {/* YORUM FORMU */}
          <div className="bg-[#20202d] rounded-2xl p-5 mb-8">
            <h3 className="font-bold mb-4">Ürünü değerlendir</h3>

            <p className="text-sm text-gray-400 mb-2">Puanın</p>

            <div className="flex gap-2 mb-5">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-3xl transition ${
                    star <= rating ? 'text-yellow-400' : 'text-gray-600'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder="Ürün hakkındaki düşüncelerini yaz..."
              rows={4}
              maxLength={1500}
              className="w-full bg-[#11111b] border border-white/10 rounded-xl p-4 outline-none focus:border-purple-500 resize-none"
            />

            <button
              onClick={submitComment}
              disabled={sending}
              className="mt-4 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-6 py-3 rounded-xl font-bold"
            >
              {sending ? 'Gönderiliyor...' : 'YORUMU GÖNDER'}
            </button>

            {!user && (
              <p className="text-xs text-gray-500 mt-3">
                Yorum yazmak için giriş yapmalısın.
              </p>
            )}
          </div>

          {/* YORUM LİSTESİ */}
          <div className="space-y-5">
            {comments.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <MessageCircle size={38} className="mx-auto mb-3 text-purple-400" />
                <p>Bu ürüne henüz yorum yapılmamış.</p>
                <p className="text-sm mt-2">
                  İlk değerlendirmeyi sen yapabilirsin.
                </p>
              </div>
            ) : (
              comments.map(comment => (
                <div
                  key={comment.id}
                  className="border-b border-white/10 pb-5"
                >
                  <div className="flex justify-between flex-wrap gap-3">
                    <div>
                      <p className="font-bold">
                        {comment.display_name || 'Kullanıcı'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(comment.created_at).toLocaleDateString('tr-TR')}
                      </p>
                    </div>

                    {comment.rating && (
                      <div className="text-yellow-400">
                        {'★'.repeat(comment.rating)}
                        <span className="text-gray-600">
                          {'☆'.repeat(5 - comment.rating)}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-gray-300 mt-3 leading-7">
                    {comment.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <footer className="text-center text-gray-600 text-xs py-12">
          © 2026 GameFrom. Tüm hakları saklıdır.
        </footer>

      </div>
    </main>
  );
}
