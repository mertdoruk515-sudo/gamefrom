
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import {
  ArrowLeft,
  Star,
  Gamepad2,
  Store,
  MessageCircle,
  ShoppingBag
} from 'lucide-react';

type Product = {
  id: string | number;
  seller_id: string;
  title: string;
  price: number;
  game: string | null;
  category: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  stock: number | null;
};

type Profile = {
  id: string;
  username: string | null;
};

export default function SellerPage() {
  const params = useParams();
  const id = String(params.id);

  const [seller, setSeller] = useState<Profile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [rating, setRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadSeller() {
      if (!supabase) {
        setError('Veritabanı bağlantısı kurulamadı.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        // ÖNCE SATICININ İLANLARINI BUL
        const { data: listings, error: listingsError } = await supabase
          .from('products')
          .select('*')
          .eq('seller_id', id)
          .eq('status', 'approved')
          .order('id', { ascending: false });

        if (listingsError) throw listingsError;

        const items = (listings || []) as Product[];
        setProducts(items);

        // PROFİL BİLGİSİ
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, username')
          .eq('id', id)
          .maybeSingle();

        if (profileError) {
          console.error('Profil bilgisi alınamadı:', profileError);
        }

        // Profil adı boş olsa bile satıcı sayfası açılır.
        setSeller(profile || {
          id,
          username: null
        });

        // YORUMLAR VE PUANLAR
        if (items.length > 0) {
          const ids = items.map(p => p.id);

          const { data: comments, error: commentError } = await supabase
            .from('product_comments')
            .select('rating')
            .in('product_id', ids);

          if (commentError) {
            console.error('Yorumlar alınamadı:', commentError);
          } else {
            const ratings = (comments || [])
              .map(c => Number(c.rating))
              .filter(r => Number.isFinite(r) && r >= 1 && r <= 5);

            setReviewCount(ratings.length);

            setRating(
              ratings.length
                ? ratings.reduce((a, b) => a + b, 0) / ratings.length
                : 0
            );
          }
        }
      } catch (err) {
        console.error('Satıcı yükleme hatası:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Satıcı bilgileri yüklenemedi.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadSeller();
  }, [id]);

  function money(price: number) {
    return Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2
    });
  }

  function getImage(product: Product) {
    return product.image_urls?.[0] || product.image_url || '';
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        <div className="text-center">
          <Gamepad2 size={45} className="mx-auto text-purple-400 mb-4" />
          <p className="text-gray-400">Satıcı profili yükleniyor...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      <header className="border-b border-white/10 bg-[#101019]">
        <div className="max-w-7xl mx-auto px-5 h-20 flex items-center justify-between">
          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[130px] h-[45px] object-contain"
            />
          </Link>

          <Link
            href="/cart"
            className="bg-purple-600 hover:bg-purple-500 px-4 py-3 rounded-xl text-sm font-bold"
          >
            Sepetim
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-9">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8"
        >
          <ArrowLeft size={17} />
          Ana sayfa
        </Link>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
            {error}
          </div>
        )}

        {/* SATICI PROFİLİ */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#291747] via-[#191326] to-[#151521] border border-purple-500/20 rounded-3xl p-7 md:p-12">

          <div className="flex flex-wrap items-center gap-6 relative">

            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-purple-500 to-indigo-700 flex items-center justify-center text-5xl font-black">
              {(seller?.username || 'G').charAt(0).toUpperCase()}
            </div>

            <div>
              <div className="text-purple-300 text-xs font-bold tracking-[3px] mb-3">
                GAMEFROM SATICI PROFİLİ
              </div>

              <h1 className="text-3xl md:text-4xl font-black">
                {seller?.username || 'GameFrom Satıcısı'}
              </h1>

              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="text-yellow-400">
                  {rating > 0
                    ? '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))
                    : '☆☆☆☆☆'}
                </span>

                <span className="text-gray-300 text-sm">
                  {rating > 0 ? rating.toFixed(1) + ' / 5' : 'Henüz puan yok'}
                </span>

                <span className="text-gray-500 text-sm">
                  ({reviewCount} değerlendirme)
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-10">

            <div className="bg-black/20 rounded-2xl p-5">
              <ShoppingBag className="text-purple-300 mb-3" size={23} />
              <p className="text-gray-400 text-sm">Aktif ilan</p>
              <p className="text-3xl font-black mt-1">{products.length}</p>
            </div>

            <div className="bg-black/20 rounded-2xl p-5">
              <Star className="text-yellow-400 mb-3" size={23} />
              <p className="text-gray-400 text-sm">Satıcı puanı</p>
              <p className="text-3xl font-black mt-1">
                {rating > 0 ? rating.toFixed(1) : '—'}
              </p>
            </div>

            <div className="bg-black/20 rounded-2xl p-5 col-span-2 md:col-span-1">
              <MessageCircle className="text-purple-300 mb-3" size={23} />
              <p className="text-gray-400 text-sm">Değerlendirme</p>
              <p className="text-3xl font-black mt-1">{reviewCount}</p>
            </div>

          </div>
        </section>

        {/* SATICI İLANLARI */}
        <section className="mt-12">

          <div className="flex items-center justify-between gap-4 mb-7">
            <div>
              <span className="text-purple-400 text-xs font-bold tracking-[3px]">
                SATICI MAĞAZASI
              </span>

              <h2 className="text-2xl md:text-3xl font-black mt-2">
                Satıcının ilanları
              </h2>

              <p className="text-gray-400 text-sm mt-2">
                Bu satıcının yayındaki bütün ürünleri.
              </p>
            </div>

            <span className="bg-purple-500/15 text-purple-300 rounded-xl px-4 py-3 text-sm font-bold">
              {products.length} ilan
            </span>
          </div>

          {products.length === 0 ? (
            <div className="bg-[#151521] border border-white/10 rounded-3xl p-12 text-center">
              <Store size={45} className="mx-auto text-purple-400 mb-4" />
              <h3 className="text-xl font-bold mb-2">
                Henüz aktif ilan yok
              </h3>
              <p className="text-gray-400 text-sm">
                Bu satıcının şu anda yayında ilanı bulunmuyor.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">

              {products.map(product => {
                const image = getImage(product);

                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="group bg-[#151521] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500 transition"
                  >
                    <div className="aspect-[4/3] bg-[#20202d] overflow-hidden">
                      {image ? (
                        <img
                          src={image}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center">
                          <Gamepad2 size={45} className="text-purple-400" />
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <p className="text-purple-300 text-xs font-semibold">
                        {product.game || product.category || 'Oyun ürünü'}
                      </p>

                      <h3 className="font-bold mt-2 text-sm leading-6 min-h-12">
                        {product.title}
                      </h3>

                      <div className="border-t border-white/10 mt-4 pt-4 flex items-center justify-between gap-2">
                        <strong className="text-purple-300">
                          {money(product.price)}
                        </strong>
                        <span className="text-gray-500 text-xs">
                          İncele →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}

            </div>
          )}
        </section>

        <footer className="text-center text-gray-600 text-xs py-12">
          © 2026 GameFrom. Tüm hakları saklıdır.
        </footer>

      </div>
    </main>
  );
}
