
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

const games = [
  {
    name: 'Valorant',
    subtitle: 'Hesaplar ve VP',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=700&q=85',
  },
  {
    name: 'PUBG Mobile',
    subtitle: 'UC ve hesaplar',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=700&q=85',
  },
  {
    name: 'CS2',
    subtitle: 'Skin ve itemler',
    image: 'https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=700&q=85',
  },
  {
    name: 'Minecraft',
    subtitle: 'Hesaplar ve ürünler',
    image: 'https://images.unsplash.com/photo-1607513746994-51f730a44832?w=700&q=85',
  },
];

const categories = [
  'Tümü',
  'Oyun Parası',
  'Oyun Hesapları',
  'Skin ve Item',
];

function getImage(product: Product) {
  return product.image_urls?.[0] || product.image_url || '';
}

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

    const update = () => updateCart();
    window.addEventListener('gamefrom-cart-updated', update);
    window.addEventListener('storage', update);

    return () => {
      window.removeEventListener('gamefrom-cart-updated', update);
      window.removeEventListener('storage', update);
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
      console.error('Ürün yükleme hatası:', error.message);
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
        cart.reduce(
          (sum: number, item: any) =>
            sum + (Number(item.quantity) || 1),
          0
        )
      );
    } catch {
      setCartCount(0);
    }
  }

  function addToCart(product: Product) {
    try {
      const cart = JSON.parse(
        localStorage.getItem('gamefrom-cart') || '[]'
      );

      const existing = cart.find(
        (item: any) => item.id === product.id
      );

      if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + 1;
      } else {
        cart.push({
          id: product.id,
          title: product.title,
          price: Number(product.price),
          image: getImage(product),
          quantity: 1,
        });
      }

      localStorage.setItem('gamefrom-cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));
      updateCart();
      alert('Ürün sepetine eklendi!');
    } catch {
      alert('Ürün sepete eklenemedi.');
    }
  }

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== 'Tümü') {
      result = result.filter(
        (p) => p.category?.toLowerCase() === category.toLowerCase()
      );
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
      result = result.filter(
        (p) => Number(p.price) >= Number(minPrice)
      );
    }

    if (maxPrice !== '') {
      result = result.filter(
        (p) => Number(p.price) <= Number(maxPrice)
      );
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

  function resetFilters() {
    setCategory('Tümü');
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      {/* ÜST BİLGİ */}
      <div className="bg-[#191126] border-b border-white/5">
        <div className="max-w-[1440px] mx-auto px-5 py-2 flex justify-between text-[11px] text-purple-200">
          <span>🎮 Türkiye'nin oyun pazaryeri</span>
          <span>GameFrom dünyasına hoş geldin!</span>
        </div>
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#101019]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 min-h-[82px] flex items-center gap-6">

          <Link href="/" className="shrink-0">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[145px] h-[60px] object-contain"
            />
          </Link>

          <div className="hidden md:flex flex-1 relative">
            <span className="absolute left-4 top-3.5 text-xl text-gray-500">⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Oyun, ürün veya ilan ara..."
              className="w-full h-12 rounded-xl bg-[#1c1a27] border border-white/10 pl-12 pr-4 outline-none focus:border-purple-500 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Link
              href="/cart"
              className="relative px-3 md:px-4 py-3 rounded-xl bg-[#1c1a27] border border-white/10 hover:border-purple-500 text-sm"
            >
              🛒 <span className="hidden sm:inline">Sepetim</span>
              <span className="text-purple-300 font-bold ml-1">{cartCount}</span>
            </Link>

            <Link
              href="/profile"
              className="hidden sm:block px-4 py-3 rounded-xl bg-[#1c1a27] border border-white/10 text-sm hover:border-purple-500"
            >
              👤 Hesabım
            </Link>

            <Link
              href="/sell"
              className="px-3 md:px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-sm whitespace-nowrap"
            >
              + İlan Ver
            </Link>
          </div>
        </div>

        <div className="md:hidden px-5 pb-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Oyun veya ürün ara..."
            className="w-full h-11 rounded-xl bg-[#1c1a27] border border-white/10 px-4 outline-none focus:border-purple-500 text-sm"
          />
        </div>

        <nav className="border-t border-white/5">
          <div className="max-w-[1440px] mx-auto px-5 flex items-center gap-8 overflow-x-auto">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`py-4 border-b-2 text-sm whitespace-nowrap ${
                  category === item
                    ? 'border-purple-500 text-white'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <div className="max-w-[1440px] mx-auto px-5">

        {/* HERO */}
        <section className="mt-7 rounded-3xl overflow-hidden border border-purple-500/20 bg-gradient-to-r from-[#281440] via-[#1b1230] to-[#101019]">
          <div className="grid md:grid-cols-2 items-center min-h-[330px]">

            <div className="p-7 md:p-12">
              <div className="inline-flex items-center gap-2 bg-purple-500/15 text-purple-300 px-3 py-2 rounded-full text-[10px] font-bold tracking-widest">
                <span className="w-2 h-2 bg-purple-400 rounded-full" />
                GAMEFROM PAZARYERİ
              </div>

              <h1 className="text-4xl md:text-6xl font-black leading-[1.1] mt-6">
                Oyun dünyasının
                <br />
                <span className="text-purple-400">yeni pazarı.</span>
              </h1>

              <p className="text-gray-300 mt-5 max-w-lg leading-7 text-sm">
                Oyun hesapları, oyun paraları, özel skinler ve dijital ürünler.
                Aradığın her şey tek bir pazaryerinde.
              </p>

              <div className="flex flex-wrap gap-3 mt-7">
                <a
                  href="#ilanlar"
                  className="bg-purple-600 hover:bg-purple-500 rounded-xl px-7 py-4 font-bold text-sm"
                >
                  Ürünleri keşfet →
                </a>

                <Link
                  href="/sell"
                  className="border border-white/20 hover:border-purple-400 rounded-xl px-7 py-4 font-bold text-sm"
                >
                  Satış yap
                </Link>
              </div>

              <div className="flex gap-6 mt-8 text-xs text-gray-300">
                <span>✓ Geniş ürün seçeneği</span>
                <span>✓ Kolay alışveriş</span>
              </div>
            </div>

            <div className="hidden md:flex justify-center p-8">
              <div className="relative w-full max-w-[490px]">
                <div className="absolute inset-0 bg-purple-500/20 blur-[70px]" />
                <img
                  src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=1100&q=90"
                  alt="Gaming"
                  className="relative w-full h-[270px] object-cover rounded-2xl border border-white/10 shadow-2xl"
                />
              </div>
            </div>

          </div>
        </section>

        {/* POPÜLER OYUNLAR */}
        <section className="mt-12">
          <div className="flex justify-between items-end mb-6">
            <div>
              <p className="text-purple-400 text-[10px] font-bold tracking-[3px]">
                OYUNUNU KEŞFET
              </p>
              <h2 className="text-2xl md:text-3xl font-black mt-2">
                Popüler oyunlar
              </h2>
            </div>
            <span className="text-gray-500 text-xs hidden sm:block">
              Favori oyununu seç
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {games.map((game) => (
              <button
                key={game.name}
                onClick={() => {
                  setSearch(game.name);
                  document.getElementById('ilanlar')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }}
                className="group relative h-[150px] md:h-[190px] rounded-2xl overflow-hidden border border-white/10 text-left"
              >
                <img
                  src={game.image}
                  alt={game.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <h3 className="text-lg md:text-xl font-black">{game.name}</h3>
                  <p className="text-gray-300 text-xs mt-1">{game.subtitle}</p>
                </div>
                <span className="absolute right-4 top-4 bg-black/50 rounded-full w-8 h-8 grid place-items-center">
                  ↗
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* KATEGORİ KUTULARI */}
        <section className="mt-12">
          <div className="mb-5">
            <p className="text-purple-400 text-[10px] font-bold tracking-[3px]">
              ALIŞVERİŞ
            </p>
            <h2 className="text-2xl font-black mt-2">Kategoriler</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Oyun Parası', icon: '🪙', desc: 'UC, VP ve oyun içi para' },
              { name: 'Oyun Hesapları', icon: '🎮', desc: 'Hazır oyun hesapları' },
              { name: 'Skin ve Item', icon: '⚔️', desc: 'Özel kostümler ve itemler' },
            ].map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  setCategory(item.name);
                  document.getElementById('ilanlar')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }}
                className="flex items-center gap-4 bg-[#15131e] border border-white/10 hover:border-purple-500 rounded-2xl p-5 text-left"
              >
                <span className="text-3xl">{item.icon}</span>
                <span className="flex-1">
                  <strong className="block text-sm">{item.name}</strong>
                  <small className="text-gray-500 mt-2 block">{item.desc}</small>
                </span>
                <span className="text-purple-400">→</span>
              </button>
            ))}
          </div>
        </section>

        {/* ÜRÜNLER */}
        <section id="ilanlar" className="mt-14 pb-16 scroll-mt-36">
          <div className="mb-7">
            <p className="text-purple-400 text-[10px] font-bold tracking-[3px]">
              GAMEFROM VİTRİNİ
            </p>
            <h2 className="text-2xl md:text-3xl font-black mt-2">
              Oyun ilanları
            </h2>
            <p className="text-gray-500 text-sm mt-2">
              Aradığın ürünü bul, ilanları karşılaştır.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[255px_minmax(0,1fr)] gap-6">

            {/* SOL FİLTRE */}
            <aside className="bg-[#15131e] border border-white/10 rounded-2xl p-5 h-fit lg:sticky lg:top-40">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-black">Filtreler</h3>
                <button
                  onClick={resetFilters}
                  className="text-purple-400 text-xs font-bold"
                >
                  Temizle
                </button>
              </div>

              <div className="border-b border-white/10 pb-6">
                <h4 className="font-bold text-sm mb-4">Kategoriler</h4>
                <div className="space-y-4">
                  {categories.map((item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      className="flex items-center gap-3 w-full text-left text-sm"
                    >
                      <span className={`w-[17px] h-[17px] rounded border flex items-center justify-center text-[10px] ${
                        category === item
                          ? 'bg-purple-600 border-purple-500'
                          : 'border-gray-600'
                      }`}>
                        {category === item ? '✓' : ''}
                      </span>
                      <span className={category === item ? 'text-white' : 'text-gray-400'}>
                        {item}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-b border-white/10 py-6">
                <h4 className="font-bold text-sm mb-4">Fiyat aralığı</h4>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Minimum ₺"
                  className="w-full bg-[#201d2b] border border-white/10 rounded-lg p-3 text-sm outline-none focus:border-purple-500 mb-3"
                />
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Maksimum ₺"
                  className="w-full bg-[#201d2b] border border-white/10 rounded-lg p-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-6">
                <h4 className="font-bold text-sm mb-4">Sıralama</h4>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full bg-[#201d2b] border border-white/10 rounded-lg p-3 text-sm outline-none"
                >
                  <option value="newest">En yeni</option>
                  <option value="cheap">En ucuz</option>
                  <option value="expensive">En pahalı</option>
                </select>
              </div>
            </aside>

            {/* SAĞ ÜRÜNLER */}
            <div className="min-w-0">
              <div className="flex justify-between items-center mb-5">
                <span className="text-sm text-gray-400">
                  <strong className="text-white">{filteredProducts.length}</strong> ilan bulundu
                </span>
                <button
                  onClick={resetFilters}
                  className="text-xs text-purple-400"
                >
                  Filtreleri sıfırla
                </button>
              </div>

              {loading ? (
                <div className="bg-[#15131e] rounded-2xl p-16 text-center text-gray-400">
                  İlanlar yükleniyor...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-[#15131e] border border-white/10 rounded-2xl p-16 text-center">
                  <div className="text-5xl mb-5">🎮</div>
                  <h3 className="text-xl font-bold">İlan bulunamadı</h3>
                  <p className="text-gray-500 mt-3 text-sm">
                    Filtrelerini değiştirebilir veya yeni bir arama yapabilirsin.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="mt-6 bg-purple-600 px-6 py-3 rounded-xl font-bold"
                  >
                    Filtreleri temizle
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="group min-w-0 overflow-hidden rounded-xl bg-[#15131e] border border-white/10 hover:border-purple-500/70 transition-colors"
                    >
                      <Link
                        href={`/product/${product.id}`}
                        className="block"
                      >
                        <div className="relative aspect-[4/3] bg-[#211d2b] overflow-hidden">
                          {getImage(product) ? (
                            <img
                              src={getImage(product)}
                              alt={product.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-5xl">
                              🎮
                            </div>
                          )}
                          <span className="absolute top-3 left-3 bg-black/75 px-2 py-1 rounded-md text-[9px] text-purple-200">
                            {product.category || 'Oyun ürünü'}
                          </span>
                        </div>

                        <div className="p-3">
                          <h3 className="font-bold text-sm leading-5 min-h-10 line-clamp-2">
                            {product.title}
                          </h3>
                          <p className="text-purple-300 text-lg font-black mt-3">
                            {Number(product.price).toLocaleString('tr-TR')} ₺
                          </p>
                        </div>
                      </Link>

                      <div className="px-3 pb-3">
                        <button
                          onClick={() => addToCart(product)}
                          className="w-full rounded-lg bg-[#272033] hover:bg-purple-600 border border-white/5 py-2.5 text-xs font-bold transition-colors"
                        >
                          🛒 Sepete Ekle
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SATICI BANNER */}
        <section className="mb-16 rounded-2xl border border-purple-500/20 bg-gradient-to-r from-[#27133e] to-[#15111f] p-7 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-purple-300 text-[10px] font-bold tracking-[3px]">
              GAMEFROM'DA SATIŞ YAP
            </p>
            <h2 className="text-2xl md:text-3xl font-black mt-3">
              Oyun ürünlerini sen de sat!
            </h2>
            <p className="text-gray-400 text-sm mt-3">
              İlanını oluştur ve oyun topluluğuna ulaş.
            </p>
          </div>
          <Link
            href="/sell"
            className="shrink-0 bg-purple-600 hover:bg-purple-500 rounded-xl px-8 py-4 font-bold"
          >
            Ücretsiz ilan oluştur →
          </Link>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#101019]">
        <div className="max-w-[1440px] mx-auto px-5 py-10">
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div>
              <img
                src="/gamefrom-logo.png"
                alt="GameFrom"
                className="w-[140px] h-[55px] object-contain"
              />
              <p className="text-gray-500 text-xs mt-3">
                Türkiye'nin oyun pazaryeri.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-xs text-gray-400">
              <Link href="/privacy">Gizlilik</Link>
              <Link href="/kvkk">KVKK</Link>
              <Link href="/terms">Kullanım şartları</Link>
              <Link href="/cookies">Çerez politikası</Link>
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-5 text-xs text-gray-600">
            © {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </main>
  );
}
