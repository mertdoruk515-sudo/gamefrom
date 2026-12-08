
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
  description: string | null;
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

  useEffect(() => {
    async function loadSeller() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        // SATICI PROFİLİ
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, username')
          .eq('id', id)
          .maybeSingle();

        if (profileError) throw profileError;

        setSeller(profile);

        if (!profile) {
          setLoading(false);
          return;
        }

        // SATICININ AKTİF İLANLARI
        const { data: listings, error: listingsError } = await supabase
          .from('products')
          .select('*')
          .eq('seller_id', id)
          .eq('status', 'approved')
          .order('id', { ascending: false });

        if (listingsError) throw listingsError;

        const items = (listings || []) as Product[];
        setProducts(items);

        // SATICI DEĞERLENDİRMELERİ
        if (items.length > 0) {
          const { data: comments, error: commentsError } = await supabase
            .from('product_comments')
            .select('rating')
            .in('product_id', items.map(p => p.id));

          if (commentsError) throw commentsError;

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
      } catch (error) {
        console.error('Satıcı yükleme hatası:', error);
      }

      setLoading(false);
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

  if (!seller) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center p-6">
        <div className="text-center">
          <Store size={50} className="mx-auto text-purple-400 mb-5" />
          <h1 className="text-3xl font-black mb-3">Satıcı bulunamadı</h1>
          <Link href="/" className="inline-block bg-purple-600 px-6 py-3 rounded-xl font-bold mt-4">
            Ana sayfaya dön
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      {/* HEADER */}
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
          Ana sayfaya dön
        </Link>

        {/* PROFİL KARTI */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#291747] via-[#191326] to-[#151521] border border-purple-500/20 rounded-3xl p-7 md:p-12">

          <div className="absolute right-0 top-0 w-72 h-72 bg-purple-600/10 blur-3xl rounded-full" />

          <div className="relative flex flex-wrap items-center gap-6">

            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-purple-500 to-indigo-700 flex items-center justify-center text-5xl font-black shadow-xl">
              {(seller.username || 'S').charAt(0).toUpperCase()}
            </div>

            <div className="flex-1">
              <div className="text-purple-300 text-xs font-bold tracking-[3px] mb-3">
                GAMEFROM SATICI PROFİLİ
              </div>

              <h1 className="text-3xl md:text-4xl font-black">
                {seller.username || 'GameFrom Satıcısı'}
              </h1>

              <div className="flex items-center gap-2 mt-3">
                <span className="text-yellow-400 text-lg">
                  {rating > 0
                    ? '★'.repeat(Math.round(rating))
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

          {/* İSTATİSTİKLER */}
          <div className="relative grid grid-cols-2 md:grid-cols-3 gap-4 mt-10">

            <div className="bg-black/20 border border-white/5 rounded-2xl p-5">
              <ShoppingBag className="text-purple-300 mb-3" size={23} />
              <p className="text-gray-400 text-sm">Aktif ilan</p>
              <p className="text-3xl font-black mt-1">{products.length}</p>
            </div>

            <div className="bg-black/20 border border-white/5 rounded-2xl p-5">
              <Star className="text-yellow-400 mb-3" size={23} />
              <p className="text-gray-400 text-sm">Satıcı puanı</p>
              <p className="text-3xl font-black mt-1">
                {rating > 0 ? rating.toFixed(1) : '—'}
              </p>
            </div>

            <div className="bg-black/20 border border-white/5 rounded-2xl p-5 col-span-2 md:col-span-1">
              <MessageCircle className="text-purple-300 mb-3" size={23} />
              <p className="text-gray-400 text-sm">Değerlendirme</p>
              <p className="text-3xl font-black mt-1">{reviewCount}</p>
            </div>

          </div>
        </section>

        {/* İLANLAR */}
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
                Bu satıcının yayındaki tüm ürünleri.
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
                Bu satıcı henüz satışta ürün bulundurmuyor.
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

                      <h3 className="font-bold mt-2 text-sm leading-6 min-h-12 line-clamp-2">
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

        {/* ALT BİLGİ */}
        <footer className="text-center text-gray-600 text-xs py-12">
          © 2026 GameFrom. Tüm hakları saklıdır.
        </footer>

      </div>
    </main>
  );
}
