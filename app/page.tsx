

'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Search, ShoppingCart, UserRound, Gamepad2, Coins, Gem,
  ShieldCheck, Zap, Headphones, ChevronRight, Menu, X,
  Heart, SlidersHorizontal, Plus
} from 'lucide-react';

type Product = {
  id: string | number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image_urls: string[] | null;
  image_url: string | null;
};

const categories = [
  { name: 'Oyun Parası', sub: 'UC, VP, RP ve daha fazlası', icon: Coins },
  { name: 'Oyun Hesapları', sub: 'Favori oyun hesapları', icon: Gamepad2 },
  { name: 'Skin & Item', sub: 'Dijital eşyalar ve skinler', icon: Gem },
];

const money = (n: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2,
  }).format(n);

export default function Home() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tümü');
  const [cart, setCart] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setError('Veritabanı bağlantısı kurulamadı.');
      setLoading(false);
      return;
    }

    async function loadProducts() {
      const { data, error } = await supabase!
        .from('products')
        .select('id, title, description, category, price, stock, image_urls, image_url');

      if (error) {
        setError('İlanlar yüklenemedi: ' + error.message);
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        category === 'Tümü' || p.category === category;

      const searchText =
        `${p.title} ${p.description} ${p.category}`.toLocaleLowerCase('tr');

      return matchesCategory &&
        searchText.includes(query.toLocaleLowerCase('tr'));
    });
  }, [products, query, category]);

  return (
    <main>
      <div className="topline">
        GAMEFROM'A HOŞ GELDİN — OYUN ALIŞVERİŞİNİN YENİ ADRESİ
        <span>Güvenli alışveriş deneyimi</span>
      </div>

      <header className="header wrap">
        <button
          className="mobileMenu iconBtn"
          onClick={() => setMenu(!menu)}
          aria-label="Menüyü aç"
        >
          {menu ? <X /> : <Menu />}
        </button>

        <a className="logo" href="#top">
          <span className="logoMark">G</span>
          <span>
            GAME<span className="purple">FROM</span>
            <small>YOUR GAME MARKETPLACE</small>
          </span>
        </a>

        <nav className={menu ? 'nav open' : 'nav'}>
          <a href="#kategoriler">Kategoriler</a>
          <a href="#urunler">Ürünleri keşfet</a>
          <a href="/sell">Satıcı ol</a>
          <a href="#guven">Güvenli alışveriş</a>
        </nav>

        <div className="headerActions">
          <a
            href="/sell"
            className="loginBtn"
            style={{
              background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
              color: '#fff',
              border: 'none',
              fontWeight: 700,
              gap: 7,
              whiteSpace: 'nowrap',
            }}
          >
            <Plus size={17} />
            İlan Oluştur
          </a>

          <button className="iconBtn" aria-label="Sepet">
            <ShoppingCart />
            <b>{cart.length}</b>
          </button>

          {userEmail ? (
            <>
              <a href="/profile" className="loginBtn">
                <UserRound size={17} />
                Hesabım
              </a>
              <button className="loginBtn" onClick={handleLogout}>
                Çıkış Yap
              </button>
            </>
          ) : (
            <a href="/login" className="loginBtn">
              <UserRound size={17} /> Giriş Yap
            </a>
          )}
        </div>
      </header>

      <section className="hero wrap" id="top">
        <div className="heroText">
          <div className="eyebrow">
            <span /> TÜRKİYE'NİN OYUN PAZARYERİ
          </div>

          <h1>
            Oyun dünyasında
            <br />
            aradığın <em>her şey.</em>
          </h1>

          <p>
            Oyun parası, hesaplar ve özel item'lar.
            Oyun keyfini bir üst seviyeye taşı.
          </p>

          <div className="heroSearch">
            <Search size={19} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                document.getElementById('urunler')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }}
              placeholder="Oyun, ürün veya kategori ara..."
            />
            <button
              onClick={() =>
                document.getElementById('urunler')?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
            >
              Ara
            </button>
          </div>

          <div className="heroStats">
            <span>
              <strong>3</strong> ana kategori
            </span>
            <i />
            <span>
              <strong>₺</strong> Türk Lirası ile alışveriş
            </span>
          </div>
        </div>

        <div className="heroArt">
          <div className="orb orb1" />
          <div className="orb orb2" />
          <div className="heroCard">
            <div className="cardTop">
              <span>GAMEFROM MARKET</span>
              <span className="liveDot">● CANLI</span>
            </div>
            <div className="controller">⌁</div>
            <div className="heroCardBottom">
              <b>LEVEL UP YOUR GAME</b>
              <span>Oyun alışverişinin yeni seviyesi.</span>
            </div>
          </div>
          <div className="floatTag tagOne">
            <Zap size={15} /> Hızlı teslimat
          </div>
          <div className="floatTag tagTwo">
            <ShieldCheck size={15} /> Güvenli alışveriş
          </div>
        </div>
      </section>

      <section className="trust wrap" id="guven">
        <div>
          <ShieldCheck />
          <span>
            <b>Güvenli alışveriş</b>
            <small>Kontrollü pazaryeri deneyimi</small>
          </span>
        </div>
        <div>
          <Zap />
          <span>
            <b>Hızlı işlem</b>
            <small>Kolay ve pratik sipariş</small>
          </span>
        </div>
        <div>
          <Headphones />
          <span>
            <b>Destek</b>
            <small>Yardım için yanındayız</small>
          </span>
        </div>
      </section>

      <section className="section wrap" id="kategoriler">
        <div className="sectionHead">
          <div>
            <div className="eyebrow">KEŞFET</div>
            <h2>
              Oyununa göre <em>alışveriş yap.</em>
            </h2>
          </div>
          <a href="#urunler">
            Tüm ürünler <ChevronRight size={17} />
          </a>
        </div>

        <div className="categoryGrid">
          {categories.map((c) => (
            <button
              className={
                'categoryCard ' +
                (category === c.name ? 'selected' : '')
              }
              key={c.name}
              onClick={() => {
                setCategory(category === c.name ? 'Tümü' : c.name);
                document.getElementById('urunler')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }}
            >
              <span className="catIcon">
                <c.icon />
              </span>
              <span>
                <b>{c.name}</b>
                <small>{c.sub}</small>
              </span>
              <ChevronRight className="catArrow" />
            </button>
          ))}
        </div>
      </section>

      <section className="section wrap" id="urunler">
        <div className="sectionHead">
          <div>
            <div className="eyebrow">VİTRİN</div>
            <h2>
              Gerçek <em>ilanlar.</em>
            </h2>
          </div>
          <div className="filterLabel">
            <SlidersHorizontal size={16} />
            {filtered.length} ürün
          </div>
        </div>

        <div className="filters">
          {['Tümü', 'Oyun Parası', 'Oyun Hesapları', 'Skin & Item'].map((c) => (
            <button
              key={c}
              className={category === c ? 'active' : ''}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {loading && (
          <div className="empty">İlanlar yükleniyor...</div>
        )}

        {!loading && error && (
          <div className="empty">{error}</div>
        )}

        {!loading && !error && (
          <>
            <div className="productGrid">
              {filtered.map((p) => {
                const photo =
                  p.image_urls?.[0] || p.image_url || '';

                return (
                  <article className="product" key={p.id}>
                    <div className="productImage">
                      {photo ? (
                        <img src={photo} alt={p.title} />
                      ) : (
                        <div className="productNoImage">
                          <Gamepad2 size={48} />
                          <span>GAMEFROM</span>
                        </div>
                      )}

                      <span className="productBadge">Yeni ilan</span>

                      <button
                        className="heart"
                        aria-label="Favorilere ekle"
                      >
                        <Heart size={17} />
                      </button>
                    </div>

                    <div className="productInfo">
                      <small>{p.category}</small>
                      <h3>{p.title}</h3>

                      <p className="productDescription">
                        {p.description}
                      </p>

                      <div className="seller">
                        Stok: <b>{p.stock}</b>
                      </div>

                      <div className="priceRow">
                        <strong>{money(Number(p.price))}</strong>
                      </div>

                      <button
                        className="addCart"
                        onClick={() =>
                          setCart((v) => [...v, String(p.id)])
                        }
                      >
                        Sepete ekle <ShoppingCart size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="empty">
                {products.length === 0
                  ? 'Henüz ilan bulunmuyor. İlk ilanı sen oluştur!'
                  : 'Aramana uygun ürün bulunamadı.'}
              </div>
            )}
          </>
        )}
      </section>

      <section className="sellerCta wrap" id="satici">
        <div>
          <div className="eyebrow">GAMEFROM'DA YERİNİ AL</div>
          <h2>
            Sen de satışa <em>başla.</em>
          </h2>
          <p>
            Mağazanı oluştur, ürünlerini listele ve oyuncularla buluş.
          </p>
          <button onClick={() => (window.location.href = '/sell')}>
            İlan oluştur <ChevronRight size={17} />
          </button>
        </div>
        <div className="sellerGraphic">
          <Gamepad2 size={100} />
          <span>SELL YOUR GAME</span>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footerInner">
          <a className="logo" href="#top">
            <span className="logoMark">G</span>
            <span>
              GAME<span className="purple">FROM</span>
              <small>YOUR GAME MARKETPLACE</small>
            </span>
          </a>
          <p>Oyun alışverişinin yeni adresi.</p>
          <small>© 2026 GameFrom. Tüm hakları saklıdır.</small>
        </div>
      </footer>
    </main>
  );
}

