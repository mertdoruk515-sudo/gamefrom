
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import {
  ShoppingCart,
  Star,
  ArrowLeft,
  ShieldCheck,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
} from 'lucide-react';

type Product = {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  category: string | null;
  price: number;
  stock: number | null;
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

type CartItem = {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

const CART_KEY = 'gamefrom-cart';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [seller, setSeller] = useState<Profile | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);

  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [username, setUsername] = useState('Kullanıcı');

  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [cartLoading, setCartLoading] = useState(false);

  useEffect(() => {
    loadPage();
  }, [id]);

  async function loadPage() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();
    setUser(authData.user ? { id: authData.user.id } : null);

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

    if (item.seller_id) {
      const { data: sellerData } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('id', item.seller_id)
        .maybeSingle();

      setSeller(sellerData);
    }

    const { data: similarData } = await supabase
      .from('products')
      .select('*')
      .eq('category', item.category)
      .eq('status', 'approved')
      .neq('id', item.id)
      .limit(4);

    setSimilar((similarData || []) as Product[]);

    const { data: commentData } = await supabase
      .from('product_comments')
      .select('*')
      .eq('product_id', id)
      .order('created_at', { ascending: false });

    setComments((commentData || []) as Comment[]);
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

  function addToCart(item: Product) {
    if (cartLoading) return;

    setCartLoading(true);
    setMessage('');

    try {
      const saved = localStorage.getItem(CART_KEY);
      const cart: CartItem[] = saved ? JSON.parse(saved) : [];

      if (!Array.isArray(cart)) {
        throw new Error('Sepet verisi geçersiz.');
      }

      const existing = cart.find(
        (x) => String(x.id) === String(item.id)
      );

      if (existing) {
        existing.quantity = Math.max(1, Number(existing.quantity) || 1) + 1;
      } else {
        cart.push({
          id: String(item.id),
          title: item.title,
          price: Number(item.price),
          image: getImages(item)[0] || '',
          quantity: 1,
        });
      }

      localStorage.setItem(CART_KEY, JSON.stringify(cart));

      window.dispatchEvent(new Event('gamefrom-cart-updated'));

      setMessage('✓ Ürün başarıyla sepetine eklendi!');
    } catch (error) {
      console.error('GameFrom sepet hatası:', error);
      setMessage('Sepete ekleme başarısız oldu. Tekrar deneyin.');
    } finally {
      setCartLoading(false);
    }
  }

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
        rating,
      });

    if (error) {
      setMessage('Yorum gönderilemedi: ' + error.message);
    } else {
      setCommentText('');
      setRating(5);
      setMessage('Değerlendirmen başarıyla gönderildi!');

      const { data } = await supabase
        .from('product_comments')
        .select('*')
        .eq('product_id', product.id)
        .order('created_at', { ascending: false });

      setComments((data || []) as Comment[]);
    }

    setSending(false);
  }

  const validRatings = comments.filter(
    (c) => c.rating !== null && c.rating >= 1 && c.rating <= 5
  );

  const averageRating =
    validRatings.length > 0
      ? validRatings.reduce((sum, c) => sum + (c.rating || 0), 0) /
        validRatings.length
      : 0;

  const formatPrice = (price: number) =>
    Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2,
    });

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🎮</div>
          <p className="text-gray-400">Ürün yükleniyor...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-3">Ürün bulunamadı</h1>
          <p className="text-gray-400 mb-6">
            Bu ilan kaldırılmış veya artık mevcut değil.
          </p>
          <Link href="/" className="bg-purple-600 px-6 py-3 rounded-xl font-bold">
            Ana sayfaya dön
          </Link>
        </div>
      </main>
    );
  }

  const images = getImages(product);
  const currentImage = images[selectedImage];
  const inStock = Number(product.stock) > 0;

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      {/* HEADER */}
      <header className="border-b border-white/10 bg-[#11111b] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-5 h-20 flex items-center justify-between gap-4">
          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[155px] h-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/" className="hidden sm:flex text-gray-300 hover:text-white text-sm">
              Ana sayfa
            </Link>

            <Link
              href="/cart"
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-4 py-3 rounded-xl font-bold text-sm"
            >
              <ShoppingCart size={18} />
              Sepetim
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-8">

        {/* BREADCRUMB */}
        <div className="text-sm text-gray-500 mb-7">
          <Link href="/" className="hover:text-purple-400">Ana Sayfa</Link>
          {' / '}
          <span>{product.category || 'Oyun Ürünleri'}</span>
          {' / '}
          <span className="text-gray-300">{product.title}</span>
        </div>

        {message && (
          <div className="mb-6 rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-4 text-purple-200">
            {message}
          </div>
        )}

        {/* PRODUCT */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* GALLERY */}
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
                  <div className="text-7xl">🎮</div>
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

          {/* PRODUCT INFO */}
          <div className="bg-[#151521] border border-white/10 rounded-3xl p-6 md:p-8">

            <span className="inline-block bg-purple-500/15 text-purple-300 px-3 py-2 rounded-full text-xs font-bold mb-5">
              {product.category || 'Oyun Ürünü'}
            </span>

            <h1 className="text-3xl md:text-4xl font-black leading-tight mb-5">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <div className="text-yellow-400 text-lg">
                {averageRating > 0
                  ? '★'.repeat(Math.round(averageRating))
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

            {/* SELLER */}
            <div className="mb-6">
              <p className="text-gray-400 text-sm mb-2">Satıcı</p>

              <div className="flex items-center gap-3 bg-[#20202d] rounded-2xl p-4">
                <div className="w-11 h-11 rounded-full bg-purple-600 flex items-center justify-center text-xl font-bold">
                  {(seller?.username || 'S').charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-bold">
                    {seller?.username || 'GameFrom Satıcısı'}
                  </p>
                  <p className="text-xs text-gray-400">
                    GameFrom satıcısı
                  </p>
                </div>
              </div>
            </div>

            {/* STOCK */}
            <div className="mb-7">
              <p className="text-gray-400 text-sm mb-2">Stok durumu</p>

              <p className={`font-semibold ${inStock ? 'text-green-400' : 'text-red-400'}`}>
                {inStock
                  ? `${product.stock} adet mevcut`
                  : 'Stokta yok'}
              </p>
            </div>

            {/* ADD TO CART */}
            <button
              onClick={() => addToCart(product)}
              disabled={!inStock || cartLoading}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-2xl py-4 font-black text-lg transition flex items-center justify-center gap-3"
            >
              <ShoppingCart size={21} />
              {cartLoading
                ? 'EKLENİYOR...'
                : inStock
                  ? 'SEPETE EKLE'
                  : 'STOKTA YOK'}
            </button>

            <button
              onClick={() => router.push('/cart')}
              className="w-full mt-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl py-4 font-bold"
            >
              SEPETİME GİT
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-5">
              <ShieldCheck size={16} className="text-purple-400" />
              GameFrom dijital oyun pazaryeri
            </div>
          </div>
        </section>

        {/* DESCRIPTION */}
        <section className="mt-10 bg-[#151521] border border-white/10 rounded-3xl p-6 md:p-8">
          <h2 className="text-2xl font-black mb-5">Ürün açıklaması</h2>
          <p className="text-gray-300 leading-8 whitespace-pre-wrap">
            {product.description || 'Bu ürün için henüz açıklama eklenmemiş.'}
          </p>
        </section>

        {/* SIMILAR PRODUCTS */}
        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-black">Benzer ilanlar</h2>
            <p className="text-gray-400 text-sm mt-2">
              Bu kategoriye ait diğer ürünler
            </p>
          </div>

          {similar.length === 0 ? (
            <div className="bg-[#151521] border border-white/10 rounded-2xl p-8 text-center text-gray-400">
              Şimdilik benzer ilan bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {similar.map((item) => {
                const itemImage = getImages(item)[0];

                return (
                  <Link
                    key={item.id}
                    href={`/product/${item.id}`}
                    className="bg-[#151521] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/60 transition"
                  >
                    <div className="aspect-[4/3] bg-[#20202d] flex items-center justify-center">
                      {itemImage ? (
                        <img
                          src={itemImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl">🎮</span>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-sm line-clamp-2 min-h-10">
                        {item.title}
                      </h3>
                      <p className="text-purple-300 font-black mt-3">
                        {formatPrice(Number(item.price))}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* REVIEWS */}
        <section className="mt-12 bg-[#151521] border border-white/10 rounded-3xl p-6 md:p-8">

          <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
            <div>
              <h2 className="text-2xl font-black">
                Yorumlar ve değerlendirmeler
              </h2>
              <p className="text-gray-400 text-sm mt-2">
                Kullanıcıların ürün hakkındaki görüşleri
              </p>
            </div>

            <div className="text-right">
              <div className="text-yellow-400 text-2xl font-black">
                {averageRating > 0 ? averageRating.toFixed(1) : '—'} ★
              </div>
              <p className="text-gray-500 text-xs">
                {comments.length} yorum
              </p>
            </div>
          </div>

          {/* COMMENT FORM */}
          <div className="bg-[#20202d] rounded-2xl p-5 mb-8">
            <h3 className="font-bold mb-4">Değerlendirme yap</h3>

            <p className="text-sm text-gray-400 mb-2">Puanın</p>

            <div className="flex gap-2 mb-5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-3xl ${
                    star <= rating ? 'text-yellow-400' : 'text-gray-600'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Ürün hakkındaki düşüncelerini yaz..."
              rows={4}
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

          {/* COMMENT LIST */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <MessageCircle size={35} className="mx-auto mb-3" />
                <p>Bu ürüne henüz yorum yapılmamış.</p>
                <p className="text-sm mt-2">
                  İlk değerlendirmeyi sen yapabilirsin.
                </p>
              </div>
            ) : (
              comments.map((comment) => (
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
                          {'★'.repeat(5 - comment.rating)}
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

        <footer className="text-center text-gray-600 text-xs py-10">
          © {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.
        </footer>
      </div>
    </main>
  );
}
