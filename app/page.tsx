
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

type Product = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  price: number;
  stock: number | null;
  status: string;
  image_url: string | null;
  image_urls: string[] | null;
  created_at: string;
};

const categories = [
  'Tümü',
  'Oyun Parası',
  'Oyun Hesapları',
  'Skin ve Item',
];

const games = [
  {
    name: 'Valorant',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=700&q=85',
    category: 'Oyun Hesapları',
  },
  {
    name: 'PUBG',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=700&q=85',
    category: 'Oyun Parası',
  },
  {
    name: 'CS2',
    image: 'https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=700&q=85',
    category: 'Skin ve Item',
  },
  {
    name: 'Fortnite',
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=700&q=85',
    category: 'Oyun Hesapları',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tümü');
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadProducts();
    updateCart();

    const handleCart = () => updateCart();
    window.addEventListener('gamefrom-cart-updated', handleCart);
    window.addEventListener('storage', handleCart);

    return () => {
      window.removeEventListener('gamefrom-cart-updated', handleCart);
      window.removeEventListener('storage', handleCart);
    };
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
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Ürünler yüklenemedi:', error.message);
    }

    setProducts((data || []) as Product[]);
    setLoading(false);
  }

  function updateCart() {
    try {
      const cart = JSON.parse(
        localStorage.getItem('gamefrom-cart') || '[]'
      );
      setCartCount(
        cart.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)
      );
    } catch {
      setCartCount(0);
    }
  }

  function getImage(product: Product) {
    return product.image_urls?.[0] || product.image_url || '';
  }

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== 'Tümü') {
      result = result.filter((p) => p.category === category);
    }

    if (search.trim()) {
      const term = search.toLocaleLowerCase('tr-TR');
      result = result.filter((p) =>
        `${p.title} ${p.description || ''} ${p.category || ''}`
          .toLocaleLowerCase('tr-TR')
          .includes(term)
      );
    }

    if (minPrice !== '') {
      result = result.filter((p) => Number(p.price) >= Number(minPrice));
    }

    if (maxPrice !== '') {
      result = result.filter((p) => Number(p.price) <= Number(maxPrice));
    }

    if (sort === 'cheap') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === 'expensive') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    }

    return result;
  }, [products, category, search, minPrice, maxPrice, sort]);

  function chooseGame(gameCategory: string, gameName: string) {
    setCategory(gameCategory);
    setSearch(gameName);
    document.getElementById('ilanlar')?.scrollIntoView({
      behavior: 'smooth',
    });
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <header className="sticky top-0 z-50 bg-[#101019]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-[1450px] mx-auto px-5 h-[76px] flex items-center gap-6">
          <Link href="/" className="shrink-0 text-2xl md:text-3xl font-black tracking-tight">
            <span className="text-purple-400">GAME</span>FROM
          </Link>

          <div className="hidden md:flex flex-1 max-w-2xl relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Oyun, hesap, item veya ilan ara..."
              className="w-full bg-[#1b1b28] border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-purple-500"
            />
            <span className="absolute left-4 top-3 text-gray-400">⌕</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/cart"
              className="bg-[#20202d] hover:bg-[#303044] border border-white/10 rounded-xl px-3 md:px-5 py-3 font-bold text-sm"
            >
              🛒 <span className="hidden sm:inline">Sepetim</span>
              <span className="ml-1 text-purple-300">{cartCount}</span>
            </Link>

            <Link
              href="/profile"
              className="hidden sm:block bg-[#20202d] border border-white/10 rounded-xl px-4 py-3 font-bold text-sm"
            >
              Hesabım
            </Link>

            <Link
              href="/sell"
              className="bg-purple-600 hover:bg-purple-500 rounded-xl px-3 md:px-5 py-3 font-bold text-sm"
            >
              + İlan Oluştur
            </Link>
          </div>
        </div>

        <div className="md:hidden px-5 pb-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Oyun veya ilan ara..."
            className="w-full bg-[#1b1b28] border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-purple-500"
          />
        </div>

        <nav className="border-t border-white/5">
          <div className="max-w-[1450px] mx-auto px-5 flex gap-7 overflow-x-auto py-3 text-sm whitespace-nowrap">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`font-semibold ${
                  category === item
                    ? 'text-purple-300'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <div className="max-w-[1450px] mx-auto px-5">
        <section className="mt-7 rounded-3xl overflow-hidden bg-gradient-to-r from-[#251044] via-[#17102d] to-[#10101a] border border-purple-500/20">
          <div className="grid md:grid-cols-2 items-center min-h-[280px]">
            <div className="p-7 md:p-12">
              <p className="text-purple-300 font-bold text-sm mb-4">
                TÜRKİYE'NİN OYUN PAZARYERİ
              </p>
              <h1 className="text-3xl md:text-5xl font-black leading-tight">
                Oyun dünyasının
                <br />
                <span className="text-purple-400">yeni pazarı.</span>
              </h1>
              <p className="text-gray-300 mt-5 max-w-md leading-7">
                Oyun hesaplarını, oyun parasını, skin ve itemleri keşfet.
                İlanları karşılaştır, aradığını GameFrom'da bul.
              </p>
              <button
                onClick={() =>
                  document.getElementById('ilanlar')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
                className="mt-7 bg-purple-600 hover:bg-purple-500 px-7 py-3 rounded-xl font-bold"
              >
                İlanları keşfet →
              </button>
            </div>

            <div className="hidden md:flex justify-center items-center p-8">
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-purple-600/20 blur-3xl rounded-full" />
                <img
                  src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=1000&q=90"
                  alt="Oyun dünyası"
                  className="relative w-full h-[230px] object-cover rounded-2xl border border-white/10"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex justify-between items-end mb-5">
            <div>
              <h2 className="text-2xl font-black">Popüler oyunlar</h2>
              <p className="text-sm text-gray-500 mt-1">
                Favori oyunundaki ilanları keşfet
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {games.map((game) => (
              <button
                key={game.name}
                onClick={() => chooseGame(game.category, game.name)}
                className="group relative h-36 md:h-48 overflow-hidden rounded-2xl text-left border border-white/10"
              >
                <img
                  src={game.image}
                  alt={game.name}
                  className="w-full h-full object-cover group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <span className="absolute bottom-4 left-4 text-xl font-black">
                  {game.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section id="ilanlar" className="mt-12 pb-16">
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl font-black">Oyun ilanları</h2>
            <p className="text-gray-500 text-sm mt-2">
              Aradığın ürünü filtrele ve ilanları karşılaştır.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-7">
            <aside className="bg-[#151521] border border-white/10 rounded-2xl p-5 h-fit">
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-black text-lg">Filtreler</h3>
                <button
                  onClick={() => {
                    setCategory('Tümü');
                    setSearch('');
                    setMinPrice('');
                    setMaxPrice('');
                    setSort('newest');
                  }}
                  className="text-purple-300 text-xs font-bold"
                >
                  Temizle
                </button>
              </div>

              <div className="mb-7">
                <h4 className="font-bold mb-3 text-sm">Kategori</h4>
                <div className="space-y-3">
                  {categories.map((item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      className="w-full flex items-center gap-3 text-sm text-left"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          category === item
                            ? 'bg-purple-600 border-purple-500'
                            : 'border-gray-600'
                        }`}
                      >
                        {category === item && '✓'}
                      </span>
                      <span className={category === item ? 'text-white' : 'text-gray-400'}>
                        {item}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-6 mb-7">
                <h4 className="font-bold mb-3 text-sm">Fiyat aralığı</h4>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="En düşük fiyat"
                  className="w-full bg-[#20202d] border border-white/10 rounded-lg p-3 text-sm outline-none mb-3"
                />
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="En yüksek fiyat"
                  className="w-full bg-[#20202d] border border-white/10 rounded-lg p-3 text-sm outline-none"
                />
              </div>

              <div className="border-t border-white/10 pt-6">
                <h4 className="font-bold mb-3 text-sm">Sıralama</h4>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full bg-[#20202d] border border-white/10 rounded-lg p-3 text-sm outline-none"
                >
                  <option value="newest">En yeni ilanlar</option>
                  <option value="cheap">En düşük fiyat</option>
                  <option value="expensive">En yüksek fiyat</option>
                </select>
              </div>
            </aside>

            <div>
              <div className="flex justify-between items-center mb-5 gap-3">
                <p className="text-gray-400 text-sm">
                  <span className="text-white font-bold">
                    {filteredProducts.length}
                  </span>{' '}
                  ilan bulundu
                </p>
                <button
                  onClick={() => {
                    setCategory('Tümü');
                    setSearch('');
                    setMinPrice('');
                    setMaxPrice('');
                  }}
                  className="text-xs text-purple-300"
                >
                  Filtreleri sıfırla
                </button>
              </div>

              {loading ? (
                <div className="bg-[#151521] rounded-2xl p-12 text-center text-gray-400">
                  İlanlar yükleniyor...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-[#151521] border border-white/10 rounded-2xl p-12 text-center">
                  <div className="text-5xl mb-4">🎮</div>
                  <h3 className="font-bold text-xl">İlan bulunamadı</h3>
                  <p className="text-gray-500 text-sm mt-2">
                    Arama veya filtrelerini değiştirmeyi dene.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.id}`}
                      className="group bg-[#151521] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/60"
                    >
                      <div className="relative aspect-[4/3] bg-[#20202d] overflow-hidden">
                        {getImage(product) ? (
                          <img
                            src={getImage(product)}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl">
                            🎮
                          </div>
                        )}
                        <span className="absolute top-3 left-3 bg-black/70 rounded-lg px-2 py-1 text-[10px] font-bold">
                          {product.category || 'Oyun ürünü'}
                        </span>
                      </div>

                      <div className="p-3 md:p-4">
                        <h3 className="font-bold text-sm leading-5 min-h-10 line-clamp-2">
                          {product.title}
                        </h3>
                        <p className="text-purple-300 font-black text-lg mt-3">
                          {Number(product.price).toLocaleString('tr-TR')} ₺
                        </p>
                        <div className="border-t border-white/10 mt-3 pt-3 flex justify-between items-center text-xs">
                          <span className="text-gray-500">GameFrom</span>
                          <span className="text-purple-300 font-bold">
                            İncele →
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <footer className="border-t border-white/10 bg-[#101019] py-9">
        <div className="max-w-[1450px] mx-auto px-5 flex flex-col md:flex-row justify-between gap-5">
          <div>
            <Link href="/" className="text-2xl font-black">
              <span className="text-purple-400">GAME</span>FROM
            </Link>
            <p className="text-gray-500 text-sm mt-2">
              Türkiye'nin oyun pazaryeri.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-gray-400">
            <Link href="/privacy">Gizlilik</Link>
            <Link href="/kvkk">KVKK</Link>
            <Link href="/terms">Kullanım koşulları</Link>
            <Link href="/cookies">Çerez politikası</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
