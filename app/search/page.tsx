
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search, ArrowLeft, ShoppingCart, Gamepad2,
  Coins, ShieldCheck, Gem, ArrowRight, ChevronRight
} from 'lucide-react';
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

const games = [
  {
    name: 'Valorant',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1000&q=90',
    color: '#e13b55',
    description: 'VP, hesap ve skin ilanları'
  },
  {
    name: 'PUBG Mobile',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg',
    color: '#d69a42',
    description: 'UC ve hesap ilanları'
  },
  {
    name: 'Counter-Strike 2',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg',
    color: '#c58c42',
    description: 'Skin ve item ilanları'
  },
  {
    name: 'GTA V',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg',
    color: '#d5a344',
    description: 'Hesap ve ürün ilanları'
  },
  {
    name: 'Minecraft',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1672970/header.jpg',
    color: '#4c9b57',
    description: 'Hesap ve ürün ilanları'
  },
  {
    name: 'Fortnite',
    image: 'https://images.unsplash.com/photo-1603481546238-487240415921?w=1000&q=90',
    color: '#7452dc',
    description: 'Hesap ve kostümler'
  },
  {
    name: 'Roblox',
    image: 'https://images.unsplash.com/photo-1614294149010-950b698f72c0?w=1000&q=90',
    color: '#d64a4a',
    description: 'Robux ve hesaplar'
  },
  {
    name: 'Free Fire',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1000&q=90',
    color: '#df873e',
    description: 'Elmas ve hesaplar'
  },
  {
    name: 'Apex Legends',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1172470/header.jpg',
    color: '#bd4141',
    description: 'Hesap ve itemler'
  },
  {
    name: 'League of Legends',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1000&q=90',
    color: '#4784b4',
    description: 'RP ve hesaplar'
  },
  {
    name: 'Elden Ring',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg',
    color: '#a88b47',
    description: 'Oyun ürünleri'
  },
  {
    name: 'Cyberpunk 2077',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg',
    color: '#d6b33b',
    description: 'Hesap ve ürünler'
  },
];

const types = [
  {
    name: 'Oyun Parası',
    description: 'VP, UC, RP, Robux ve diğer oyun paraları',
    icon: Coins,
    emoji: '🪙',
    category: 'Oyun Parası'
  },
  {
    name: 'Oyun Hesapları',
    description: 'Satıştaki oyun hesaplarını keşfet',
    icon: ShieldCheck,
    emoji: '🎮',
    category: 'Oyun Hesapları'
  },
  {
    name: 'Skin ve Item',
    description: 'Kostümler, skinler ve özel itemler',
    icon: Gem,
    emoji: '💎',
    category: 'Skin & Item'
  }
];

function normalize(value: string | null | undefined) {
  return (value || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/&/g, 've')
    .replace(/[^a-z0-9]/g, '');
}


function categoryMatches(actual: string | null, selected: string) {
  const a = normalize(actual);
  const b = normalize(selected);

  if (!b) return true;
  if (a === b) return true;

  if (b === 'oyunparasi') {
    return ['oyunparasi', 'oyunici', 'vp', 'uc', 'rp', 'elmas']
      .some(x => a.includes(x));
  }

  if (b === 'oyunhesaplari') {
    return a.includes('hesap');
  }

  if (b === 'skinveitem' || b === 'skinitem') {
    return a.includes('skin') || a.includes('item');
  }

  return false;
}


export default function SearchPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || '';
    const game = params.get('game') || '';
    const cat = params.get('category') || '';

    const matchingGame = games.find(
      g => normalize(g.name) === normalize(game || q)
    );

    setQuery(q);
    setSelectedGame(game || (matchingGame ? matchingGame.name : ''));
    setCategory(cat);

    async function loadProducts() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'approved')
        .limit(300);

      if (error) {
        console.error('İlanlar yüklenemedi:', error);
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  function openGame(game: string) {
    setSelectedGame(game);
    setCategory('');
    setQuery('');

    router.push(`/search?game=${encodeURIComponent(game)}`);
  }

  function openType(value: string) {
    setCategory(value);

    router.push(
      `/search?game=${encodeURIComponent(selectedGame)}&category=${encodeURIComponent(value)}`
    );
  }

  function goBackToTypes() {
    setCategory('');
    router.push(`/search?game=${encodeURIComponent(selectedGame)}`);
  }

  function searchProducts(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const matchingGame = games.find(
      g => normalize(g.name) === normalize(query)
    );

    if (matchingGame) {
      openGame(matchingGame.name);
      return;
    }

    setSelectedGame('');
    setCategory('');
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  function getImage(product: Product) {
    return product.image_urls?.[0] || product.image_url || '';
  }

  function money(price: number) {
    return Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2
    });
  }

  const filteredProducts = products.filter(product => {
    const matchesGame = !selectedGame ||
      normalize(product.game).includes(normalize(selectedGame)) ||
      (
        selectedGame === 'PUBG Mobile' &&
        normalize(product.game).includes('pubg')
      ) ||
      (
        selectedGame === 'Counter-Strike 2' &&
        normalize(product.game).includes('cs2')
      );

    const matchesCategory = categoryMatches(product.category, category);

    const matchesQuery = !query ||
      normalize(product.title).includes(normalize(query)) ||
      normalize(product.game).includes(normalize(query)) ||
      normalize(product.description).includes(normalize(query));

    return matchesGame && matchesCategory && matchesQuery;
  });

  const showGameCatalog = !selectedGame && !query.trim();

  const showTypeSelection = !!selectedGame && !category;

  return (
    <main className="min-h-screen bg-[#090910] text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#11111b]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 h-[76px] flex items-center justify-between gap-5">

          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[130px] h-[45px] object-contain"
            />
          </Link>

          <form
            onSubmit={searchProducts}
            className="hidden sm:flex flex-1 max-w-xl bg-[#1a1925] border border-white/10 rounded-xl px-4 py-3 items-center gap-3"
          >
            <Search size={18} className="text-gray-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Oyun veya ürün ara..."
              className="bg-transparent outline-none flex-1 text-sm min-w-0"
            />
            <button type="submit" className="text-purple-300 font-bold text-sm">
              Ara
            </button>
          </form>

          <div className="flex gap-2">
            <Link
              href="/cart"
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 rounded-xl px-4 py-3 text-sm font-bold"
            >
              <ShoppingCart size={17} />
              <span className="hidden sm:inline">Sepetim</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-9">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8"
        >
          <ArrowLeft size={17} />
          Ana sayfa
        </Link>

        {/* BAŞLIK */}
        <section className="mb-9">
          <span className="text-purple-400 text-xs font-black tracking-[3px]">
            GAMEFROM OYUN PAZARI
          </span>

          <h1 className="text-3xl md:text-5xl font-black mt-3">
            {selectedGame
              ? selectedGame
              : query
                ? 'Arama sonuçları'
                : 'Oyununu seç, keşfet.'}
            <span className="text-purple-400">.</span>
          </h1>

          <p className="text-gray-400 mt-3">
            {showGameCatalog
              ? 'Favori oyununu seç ve aradığın dijital ürünlere ulaş.'
              : showTypeSelection
                ? 'Bu oyunda hangi ürün türünü arıyorsun?'
                : 'İstediğin ilanları keşfet ve karşılaştır.'}
          </p>
        </section>

        {/* OYUN KATALOĞU */}
        {showGameCatalog && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black">Tüm oyunlar</h2>
                <p className="text-gray-500 text-sm mt-1">
                  {games.length} oyun listeleniyor
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {games.map(game => (
                <button
                  key={game.name}
                  onClick={() => openGame(game.name)}
                  className="group relative h-[190px] md:h-[240px] overflow-hidden rounded-2xl border border-white/10 text-left"
                >
                  <img
                    src={game.image}
                    alt={game.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                  <div className="absolute top-3 right-3 rounded-full bg-black/50 p-2">
                    <ArrowRight size={16} />
                  </div>

                  <div className="absolute bottom-0 p-4">
                    <h3 className="font-black text-lg">{game.name}</h3>
                    <p className="text-gray-300 text-xs mt-1">
                      {game.description}
                    </p>
                    <span className="text-purple-300 text-xs mt-3 inline-flex items-center gap-1">
                      Oyunu seç <ChevronRight size={14} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ÜRÜN TÜRÜ SEÇİMİ */}
        {showTypeSelection && (
          <section>
            <button
              onClick={() => router.push('/search')}
              className="text-purple-300 text-sm mb-7 flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Tüm oyunlara dön
            </button>

            <div className="grid md:grid-cols-3 gap-5">
              {types.map(type => {
                const Icon = type.icon;

                return (
                  <button
                    key={type.category}
                    onClick={() => openType(type.category)}
                    className="text-left p-7 bg-[#151521] border border-white/10 rounded-2xl hover:border-purple-500 hover:bg-[#1d1929] transition group"
                  >
                    <div className="flex justify-between items-center">
                      <div className="w-14 h-14 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-300">
                        <Icon size={28} />
                      </div>
                      <span className="text-3xl">{type.emoji}</span>
                    </div>

                    <h2 className="text-xl font-black mt-6">
                      {selectedGame} {type.name}
                    </h2>

                    <p className="text-gray-400 text-sm mt-3">
                      {type.description}
                    </p>

                    <div className="flex items-center gap-2 text-purple-300 font-bold text-sm mt-7">
                      İlanları görüntüle
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* İLAN SONUÇLARI */}
        {!showGameCatalog && !showTypeSelection && (
          <section>
            {selectedGame && (
              <button
                onClick={goBackToTypes}
                className="flex items-center gap-2 text-purple-300 text-sm mb-6"
              >
                <ArrowLeft size={16} />
                {selectedGame} ürün türlerine dön
              </button>
            )}

            <div className="flex flex-wrap gap-3 mb-7">
              {types.map(type => (
                <button
                  key={type.category}
                  onClick={() => {
                    if (selectedGame) {
                      openType(type.category);
                    } else {
                      router.push(`/search?category=${encodeURIComponent(type.category)}`);
                      setCategory(type.category);
                    }
                  }}
                  className={`px-4 py-3 rounded-xl border text-sm font-bold ${
                    category === type.category
                      ? 'bg-purple-600 border-purple-500'
                      : 'bg-[#151521] border-white/10 hover:border-purple-500'
                  }`}
                >
                  {type.name}
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-black">
                  {selectedGame ? `${selectedGame} ilanları` : 'Arama sonuçları'}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {loading ? 'İlanlar yükleniyor...' : `${filteredProducts.length} ilan bulundu`}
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
                  Henüz bu kategoride ilan yok
                </h3>
                <p className="text-gray-400 text-sm">
                  Yeni ilanlar eklendiğinde burada görünecek.
                </p>
                <button
                  onClick={selectedGame ? goBackToTypes : () => router.push('/search')}
                  className="mt-6 bg-purple-600 px-6 py-3 rounded-xl font-bold"
                >
                  Geri dön
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {filteredProducts.map(product => (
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
                      <h3 className="font-bold text-sm leading-6 min-h-12">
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
        )}

      </div>
    </main>
  );
}
