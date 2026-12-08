
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowLeft, ShoppingCart, Gamepad2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Product = {
  id: string | number;
  title: string;
  description: string | null;
  category: string | null;
  game: string | null;
  price: number;
  stock: number | null;
  image_url: string | null;
  image_urls: string[] | null;
};

const categories = [
  { label: 'Tümü', value: '' },
  { label: 'Oyun Parası', value: 'Oyun Parası' },
  { label: 'Oyun Hesapları', value: 'Oyun Hesapları' },
  { label: 'Skin ve Item', value: 'Skin & Item' },
];

export default function SearchPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') || '');
    setCategory(params.get('category') || '');
    loadProducts();
  }, []);

  async function loadProducts() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('status', 'approved')
      .limit(200);

    if (error) {
      console.error('Ürün arama hatası:', error);
      setProducts([]);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  function searchProducts(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const params = new URLSearchParams();

    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);

    router.push(`/search?${params.toString()}`);
  }

  function selectCategory(value: string) {
    const params = new URLSearchParams();

    if (query.trim()) params.set('q', query.trim());
    if (value) params.set('category', value);

    router.push(`/search?${params.toString()}`);
    setCategory(value);
  }

  const filteredProducts = products.filter((product) => {
    const search = query.trim().toLocaleLowerCase('tr-TR');

    const matchesSearch =
      !search ||
      product.title?.toLocaleLowerCase('tr-TR').includes(search) ||
      product.game?.toLocaleLowerCase('tr-TR').includes(search) ||
      product.description?.toLocaleLowerCase('tr-TR').includes(search);

    const matchesCategory =
      !category || product.category === category;

    return matchesSearch && matchesCategory;
  });

  function getImage(product: Product) {
    return (
      product.image_urls?.[0] ||
      product.image_url ||
      ''
    );
  }

  function money(price: number) {
    return Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2,
    });
  }

  return (
    <main className="min-h-screen bg-[#090910] text-white">

      <header className="sticky top-0 z-40 bg-[#11111b] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 h-[76px] flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              style={{
                width: 125,
                height: 42,
                objectFit: 'contain',
              }}
            />
          </Link>

          <Link
            href="/cart"
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 rounded-xl px-4 py-3 text-sm font-bold"
          >
            <ShoppingCart size={18} />
            Sepetim
          </Link>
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

        <section className="mb-9">
          <div className="text-purple-400 text-xs font-bold tracking-[3px] mb-3">
            GAMEFROM PAZARYERİ
          </div>

          <h1 className="text-3xl md:text-5xl font-black mb-4">
            İstediğini <span className="text-purple-400">keşfet.</span>
          </h1>

          <p className="text-gray-400 mb-7">
            Oyun paraları, hesaplar, skinler ve daha fazlası.
          </p>

          <form
            onSubmit={searchProducts}
            className="flex gap-2 bg-[#151521] border border-white/10 rounded-2xl p-2 max-w-3xl"
          >
            <Search className="text-gray-400 ml-3 self-center shrink-0" />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Oyun, ürün veya ilan ara..."
              className="flex-1 min-w-0 bg-transparent outline-none px-2 py-3 text-white"
            />

            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-500 px-5 rounded-xl font-bold"
            >
              Ara
            </button>
          </form>
        </section>

        <section className="mb-9">
          <h2 className="font-bold text-lg mb-4">Kategoriler</h2>

          <div className="flex gap-3 flex-wrap">
            {categories.map((item) => (
              <button
                key={item.label}
                onClick={() => selectCategory(item.value)}
                className={`px-5 py-3 rounded-xl text-sm font-bold border transition ${
                  category === item.value
                    ? 'bg-purple-600 border-purple-500 text-white'
                    : 'bg-[#151521] border-white/10 text-gray-300 hover:border-purple-500'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black">
                {category
                  ? categories.find((c) => c.value === category)?.label
                  : 'Arama sonuçları'}
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                {loading
                  ? 'İlanlar yükleniyor...'
                  : `${filteredProducts.length} ilan bulundu`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-24 text-gray-400">
              İlanlar yükleniyor...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-[#151521] border border-white/10 rounded-3xl py-20 px-5 text-center">
              <Gamepad2 size={48} className="mx-auto text-purple-400 mb-5" />

              <h3 className="text-xl font-bold mb-2">
                Aradığın ilan bulunamadı
              </h3>

              <p className="text-gray-400 text-sm">
                Başka bir kelime veya kategori deneyebilirsin.
              </p>

              <button
                onClick={() => {
                  setQuery('');
                  setCategory('');
                  router.push('/search');
                }}
                className="mt-6 bg-purple-600 px-6 py-3 rounded-xl font-bold"
              >
                Tüm ilanları göster
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="group bg-[#151521] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/70 transition"
                >
                  <div className="aspect-[4/3] bg-[#20202d] overflow-hidden">
                    {getImage(product) ? (
                      <img
                        src={getImage(product)}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">
                        🎮
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="text-purple-300 text-xs font-semibold mb-2">
                      {product.game || product.category}
                    </p>

                    <h3 className="font-bold text-sm leading-6 min-h-12 line-clamp-2">
                      {product.title}
                    </h3>

                    <div className="border-t border-white/10 mt-4 pt-4 flex items-center justify-between gap-2">
                      <span className="text-purple-300 font-black text-sm">
                        {money(product.price)}
                      </span>

                      <span className="text-xs text-gray-500">
                        İncele →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
