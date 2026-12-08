
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

type Product = {
  id: string;
  title?: string;
  name?: string;
  description?: string;
  category?: string;
  price?: number | string;
  image_url?: string;
  image_urls?: string[];
  images?: string[];
  created_at?: string;
};

const categories = [
  { name: 'Tümü', icon: '🏠' },
  { name: 'Oyun Parası', icon: '🪙' },
  { name: 'Oyun Hesapları', icon: '🎮' },
  { name: 'Skin ve Item', icon: '⚔️' },
];

const popularGames = [
  { name: 'Valorant', short: 'VAL', color: 'valorant', category: 'Skin ve Item' },
  { name: 'PUBG Mobile', short: 'PUBG', color: 'pubg', category: 'Oyun Hesapları' },
  { name: 'Roblox', short: 'RBLX', color: 'roblox', category: 'Oyun Parası' },
  { name: 'League of Legends', short: 'LOL', color: 'lol', category: 'Oyun Hesapları' },
  { name: 'CS2', short: 'CS2', color: 'cs', category: 'Skin ve Item' },
  { name: 'Minecraft', short: 'MC', color: 'minecraft', category: 'Oyun Hesapları' },
];

function titleOf(p: Product) {
  return p.title || p.name || 'Oyun ilanı';
}

function imageOf(p: Product) {
  return p.image_urls?.[0] || p.images?.[0] || p.image_url || '';
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Tümü');
  const [search, setSearch] = useState('');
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
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error.message);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  function updateCart() {
    try {
      const cart = JSON.parse(localStorage.getItem('gamefrom-cart') || '[]');
      setCartCount(
        cart.reduce(
          (sum: number, item: { quantity?: number }) =>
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
      const cart = JSON.parse(localStorage.getItem('gamefrom-cart') || '[]');
      const existing = cart.find(
        (item: { id: string }) => item.id === product.id
      );

      if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + 1;
      } else {
        cart.push({
          id: product.id,
          title: titleOf(product),
          price: Number(product.price) || 0,
          image: imageOf(product),
          quantity: 1,
        });
      }

      localStorage.setItem('gamefrom-cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));
      updateCart();
      alert('Ürün sepetine eklendi!');
    } catch {
      alert('Sepete eklenemedi.');
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const text = `${titleOf(p)} ${p.description || ''}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesCategory =
        category === 'Tümü' ||
        (p.category || '').toLowerCase() === category.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  return (
    <main className="gf">
      <div className="top-strip">
        <div className="wrap strip-inner">
          <span>🎮 Türkiye'nin oyun pazaryeri</span>
          <span>GameFrom ile oyun dünyasına katıl!</span>
        </div>
      </div>

      <header className="header">
        <div className="wrap header-main">
          <Link href="/" className="logo">
            <img src="/gamefrom-logo.png" alt="GameFrom" />
          </Link>

          <div className="search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Oyun, ürün veya ilan ara..."
            />
            <button onClick={() => document.getElementById('products')?.scrollIntoView()}>
              Ara
            </button>
          </div>

          <div className="header-buttons">
            <Link href="/cart" className="header-link">
              <span>🛒</span>
              <span>Sepetim</span>
              <b>{cartCount}</b>
            </Link>
            <Link href="/profile" className="header-link">
              <span>👤</span>
              <span>Hesabım</span>
            </Link>
            <Link href="/sell" className="sell-link">+ İlan Ver</Link>
          </div>
        </div>

        <div className="nav">
          <div className="wrap nav-inner">
            {categories.map((item) => (
              <button
                key={item.name}
                className={category === item.name ? 'nav-item selected' : 'nav-item'}
                onClick={() => {
                  setCategory(item.name);
                  document.getElementById('products')?.scrollIntoView();
                }}
              >
                <span>{item.icon}</span> {item.name}
              </button>
            ))}
            <Link href="/sell" className="nav-special">Satış Yap <span>↗</span></Link>
          </div>
        </div>
      </header>

      <section className="wrap hero">
        <div className="hero-left">
          <div className="hero-label"><span></span> GAMEFROM PAZARYERİ</div>
          <h1>
            Oyun dünyasının
            <br />
            <em>yeni pazarı.</em>
          </h1>
          <p>
            Oyun hesapları, oyun paraları, özel skinler ve daha fazlası.
            Aradığın dijital ürünler GameFrom'da.
          </p>
          <div className="hero-actions">
            <a href="#products" className="hero-primary">Ürünleri Keşfet <span>→</span></a>
            <Link href="/sell" className="hero-secondary">Satışa Başla</Link>
          </div>
          <div className="hero-points">
            <span>✓ Kolay alışveriş</span>
            <span>✓ Geniş oyun seçeneği</span>
          </div>
        </div>

        <div className="hero-art">
          <div className="art-glow"></div>
          <div className="art-card">
            <img src="/gamefrom-logo.png" alt="GameFrom logosu" />
            <div className="art-caption">
              <span>GAMEFROM</span>
              <small>OYUN PAZARYERİ</small>
            </div>
          </div>
          <div className="floating-tag tag-one">🎮 Oyun Hesapları</div>
          <div className="floating-tag tag-two">⚡ Dijital Ürünler</div>
        </div>
      </section>

      <section className="wrap">
        <div className="section-title">
          <div>
            <small>OYUNUNU SEÇ</small>
            <h2>Popüler Oyunlar</h2>
          </div>
          <span>Oyun dünyasını keşfet</span>
        </div>

        <div className="game-grid">
          {popularGames.map((game) => (
            <button
              key={game.name}
              className={`game-card ${game.color}`}
              onClick={() => {
                setCategory(game.category);
                document.getElementById('products')?.scrollIntoView();
              }}
            >
              <span className="game-symbol">{game.short}</span>
              <strong>{game.name}</strong>
              <span className="game-arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      <section className="wrap category-section">
        <div className="section-title">
          <div>
            <small>ALIŞVERİŞE BAŞLA</small>
            <h2>Kategoriler</h2>
          </div>
        </div>

        <div className="category-grid">
          <button onClick={() => { setCategory('Oyun Parası'); document.getElementById('products')?.scrollIntoView(); }}>
            <span>🪙</span>
            <div><strong>Oyun Parası</strong><small>Oyun içi para ve bakiye</small></div>
            <b>→</b>
          </button>
          <button onClick={() => { setCategory('Oyun Hesapları'); document.getElementById('products')?.scrollIntoView(); }}>
            <span>🎮</span>
            <div><strong>Oyun Hesapları</strong><small>Hazır oyun hesapları</small></div>
            <b>→</b>
          </button>
          <button onClick={() => { setCategory('Skin ve Item'); document.getElementById('products')?.scrollIntoView(); }}>
            <span>⚔️</span>
            <div><strong>Skin ve Item</strong><small>Kostümler ve özel eşyalar</small></div>
            <b>→</b>
          </button>
        </div>
      </section>

      <section className="wrap products-section" id="products">
        <div className="section-title product-heading">
          <div>
            <small>GAMEFROM VİTRİNİ</small>
            <h2>{category === 'Tümü' ? 'Öne Çıkan İlanlar' : category}</h2>
          </div>
          <span>{filteredProducts.length} ilan</span>
        </div>

        {loading ? (
          <div className="empty">İlanlar yükleniyor...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty">
            <div>🎮</div>
            <h3>Henüz ilan bulunamadı</h3>
            <p>Bu kategoride henüz ürün yok. İlk ilanı sen oluşturabilirsin.</p>
            <Link href="/sell" className="hero-primary">İlan Oluştur →</Link>
            <button className="reset-filter" onClick={() => { setCategory('Tümü'); setSearch(''); }}>
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const image = imageOf(product);

              return (
                <article className="product-card" key={product.id}>
                  <Link href={`/product/${product.id}`} className="product-photo">
                    {image ? (
                      <img src={image} alt={titleOf(product)} />
                    ) : (
                      <div className="no-photo">🎮</div>
                    )}
                    <span className="photo-category">{product.category || 'Oyun ürünü'}</span>
                  </Link>

                  <div className="product-content">
                    <Link href={`/product/${product.id}`} className="product-name">
                      {titleOf(product)}
                    </Link>
                    <div className="product-meta">
                      <span>GameFrom ilanı</span>
                      <span>● Dijital ürün</span>
                    </div>
                    <div className="product-footer">
                      <strong>{Number(product.price || 0).toLocaleString('tr-TR')} ₺</strong>
                      <button onClick={() => addToCart(product)}>Sepete Ekle</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="wrap seller-banner">
        <div className="seller-symbol">GF</div>
        <div>
          <small>GAMEFROM'DA SATIŞ YAP</small>
          <h2>Sen de oyun ürünlerini sat!</h2>
          <p>İlanını oluştur, oyun topluluğuna ulaş.</p>
        </div>
        <Link href="/sell">Ücretsiz İlan Ver <span>→</span></Link>
      </section>

      <footer className="footer">
        <div className="wrap footer-main">
          <div className="footer-brand">
            <img src="/gamefrom-logo.png" alt="GameFrom" />
            <p>Türkiye'nin oyun pazaryeri.</p>
          </div>
          <div className="footer-links">
            <Link href="/privacy">Gizlilik Politikası</Link>
            <Link href="/kvkk">KVKK</Link>
            <Link href="/terms">Kullanım Şartları</Link>
            <Link href="/cookies">Çerez Politikası</Link>
          </div>
        </div>
        <div className="wrap copyright">© {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.</div>
      </footer>

      <style jsx global>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; overflow-x: hidden; }
        body { margin: 0; background: #0b0a11; color: #f7f5fb; font-family: Arial, Helvetica, sans-serif; overflow-x: hidden; }
        button, input { font: inherit; }
        button { cursor: pointer; }
        a { color: inherit; text-decoration: none; }
        .gf { width: 100%; min-height: 100vh; overflow: hidden; background: #0b0a11; }
        .wrap { width: min(1240px, calc(100% - 40px)); margin-left: auto; margin-right: auto; }
        .top-strip { height: 31px; background: #171020; border-bottom: 1px solid #2a2035; color: #bfb4cb; font-size: 11px; }
        .strip-inner { height: 100%; display: flex; justify-content: space-between; align-items: center; }
        .header { background: #100e17; border-bottom: 1px solid #282331; }
        .header-main { min-height: 83px; display: flex; align-items: center; gap: 25px; }
        .logo { width: 150px; flex: 0 0 150px; }
        .logo img { width: 100%; height: 58px; display: block; object-fit: contain; }
        .search { height: 45px; flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 0 8px 0 14px; border: 1px solid #373044; border-radius: 8px; background: #1b1824; color: #aaa0b6; }
        .search > span { font-size: 25px; }
        .search input { flex: 1; width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: white; font-size: 13px; }
        .search button { height: 33px; padding: 0 17px; border: 0; border-radius: 6px; background: #7934d5; color: white; font-size: 12px; font-weight: bold; }
        .header-buttons { display: flex; align-items: center; gap: 17px; white-space: nowrap; }
        .header-link { display: flex; align-items: center; gap: 6px; color: #d7d0df; font-size: 12px; }
        .header-link b { min-width: 19px; height: 19px; display: grid; place-items: center; border-radius: 50%; background: #7934d5; color: white; font-size: 10px; }
        .sell-link { padding: 12px 15px; border-radius: 7px; background: #8038df; color: white; font-size: 12px; font-weight: bold; }
        .nav { border-top: 1px solid #211d2a; }
        .nav-inner { min-height: 48px; display: flex; align-items: center; gap: 30px; }
        .nav-item { height: 48px; display: flex; align-items: center; gap: 8px; padding: 0; border: 0; border-bottom: 2px solid transparent; background: transparent; color: #bdb5c8; font-size: 12px; white-space: nowrap; }
        .nav-item.selected { border-bottom-color: #a86aff; color: white; }
        .nav-special { margin-left: auto; color: #c18aff; font-size: 12px; white-space: nowrap; }
        .hero { min-height: 390px; margin-top: 30px; margin-bottom: 53px; padding: 42px 55px; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); align-items: center; gap: 25px; overflow: hidden; border: 1px solid #39284b; border-radius: 13px; background: linear-gradient(105deg, #21132e 0%, #171020 52%, #100e18 100%); }
        .hero-left { min-width: 0; }
        .hero-label { color: #c39ae9; font-size: 10px; font-weight: bold; letter-spacing: 2px; }
        .hero-label span { display: inline-block; width: 7px; height: 7px; margin-right: 7px; border-radius: 50%; background: #a65cff; }
        .hero h1 { margin: 19px 0 13px; font-size: clamp(37px, 4.5vw, 57px); line-height: 1.08; letter-spacing: -2px; }
        .hero h1 em { color: #bd83ff; font-style: normal; }
        .hero-left > p { max-width: 490px; color: #b9afc4; font-size: 14px; line-height: 1.8; }
        .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
        .hero-primary, .hero-secondary { min-height: 43px; display: inline-flex; align-items: center; justify-content: center; gap: 12px; padding: 0 18px; border-radius: 7px; font-size: 12px; font-weight: bold; }
        .hero-primary { background: #8137e1; color: white; }
        .hero-secondary { border: 1px solid #59456c; color: #e5d9f1; }
        .hero-points { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 25px; color: #c2b6ce; font-size: 11px; }
        .hero-art { min-width: 0; min-height: 280px; position: relative; display: grid; place-items: center; }
        .art-glow { position: absolute; width: 280px; height: 220px; border-radius: 50%; background: #7229b8; opacity: .17; filter: blur(60px); }
        .art-card { position: relative; width: min(100%, 360px); height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid #554066; border-radius: 15px; background: linear-gradient(145deg, #21162e, #100d17); }
        .art-card img { width: 85%; height: 185px; object-fit: contain; }
        .art-caption { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .art-caption span { color: #e7d5fa; font-size: 14px; font-weight: 900; letter-spacing: 4px; }
        .art-caption small { color: #a98bbd; font-size: 8px; letter-spacing: 3px; }
        .floating-tag { position: absolute; padding: 10px 13px; border: 1px solid #4d3a60; border-radius: 7px; background: #1c1527; color: #eee4f8; font-size: 10px; }
        .tag-one { top: 12px; left: 0; }
        .tag-two { right: 0; bottom: 15px; }
        .section-title { display: flex; align-items: end; justify-content: space-between; gap: 15px; margin-bottom: 20px; }
        .section-title small, .seller-banner small { color: #b47be9; font-size: 9px; font-weight: bold; letter-spacing: 2px; }
        .section-title h2 { margin: 7px 0 0; font-size: 24px; letter-spacing: -.5px; }
        .section-title > span { color: #93899e; font-size: 11px; }
        .game-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }
        .game-card { min-width: 0; height: 112px; position: relative; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 8px; padding: 15px; overflow: hidden; border: 1px solid #393044; border-radius: 9px; color: white; text-align: left; }
        .game-card strong { font-size: 12px; }
        .game-symbol { font-size: 22px; font-weight: 900; letter-spacing: -1px; }
        .game-arrow { position: absolute; top: 12px; right: 13px; color: #c7a5e7; }
        .valorant { background: linear-gradient(140deg, #381b29, #19121c); }
        .pubg { background: linear-gradient(140deg, #423019, #1b1712); }
        .roblox { background: linear-gradient(140deg, #252b3a, #15151e); }
        .lol { background: linear-gradient(140deg, #263044, #141721); }
        .cs { background: linear-gradient(140deg, #3b3020, #191711); }
        .minecraft { background: linear-gradient(140deg, #233a2c, #141c18); }
        .category-section { margin-top: 54px; }
        .category-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
        .category-grid button { min-width: 0; min-height: 92px; display: flex; align-items: center; gap: 14px; padding: 17px; border: 1px solid #332b40; border-radius: 9px; background: #15121d; color: white; text-align: left; }
        .category-grid button > span { font-size: 27px; }
        .category-grid button div { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 7px; }
        .category-grid strong { font-size: 13px; }
        .category-grid small { color: #9d93a9; font-size: 10px; }
        .category-grid button > b { color: #bb8cf0; }
        .products-section { margin-top: 57px; scroll-margin-top: 20px; }
        .product-heading { margin-bottom: 22px; }
        .product-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 17px; }
        .product-card { min-width: 0; overflow: hidden; border: 1px solid #302a3b; border-radius: 9px; background: #15131d; }
        .product-photo { position: relative; display: block; width: 100%; aspect-ratio: 16 / 10; overflow: hidden; background: #211c2b; }
        .product-photo img { display: block; width: 100%; height: 100%; object-fit: contain; }
        .no-photo { width: 100%; height: 100%; display: grid; place-items: center; color: #a67bd0; font-size: 38px; }
        .photo-category { position: absolute; bottom: 9px; left: 9px; padding: 6px 8px; border-radius: 4px; background: #171020e8; color: #d8b8f8; font-size: 9px; }
        .product-content { padding: 13px; }
        .product-name { display: block; min-height: 38px; color: #f5f0fa; font-size: 13px; font-weight: bold; line-height: 1.45; overflow-wrap: anywhere; }
        .product-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; color: #8f879b; font-size: 9px; }
        .product-footer { display: flex; align-items: center; justify-content: space-between; gap: 7px; margin-top: 15px; padding-top: 12px; border-top: 1px solid #302a38; }
        .product-footer strong { min-width: 0; color: #d0a4ff; font-size: 16px; overflow-wrap: anywhere; }
        .product-footer button { min-height: 33px; flex: 0 0 auto; padding: 0 10px; border: 0; border-radius: 5px; background: #7934d5; color: white; font-size: 10px; font-weight: bold; }
        .empty { padding: 55px 15px; border: 1px solid #302a3b; border-radius: 9px; background: #15131d; color: #a69caf; text-align: center; }
        .empty > div { font-size: 36px; }
        .empty h3 { color: white; }
        .empty p { margin-bottom: 20px; font-size: 12px; }
        .reset-filter { display: block; margin: 15px auto 0; border: 0; background: transparent; color: #c49af0; font-size: 11px; }
        .seller-banner { min-height: 155px; margin-top: 58px; margin-bottom: 60px; padding: 25px 32px; display: flex; align-items: center; gap: 22px; border: 1px solid #473157; border-radius: 10px; background: linear-gradient(100deg, #24152f, #15111e); }
        .seller-symbol { width: 65px; height: 65px; flex: 0 0 65px; display: grid; place-items: center; border: 1px solid #8d59bd; border-radius: 12px; background: #311d42; color: #d7b5f4; font-size: 23px; font-weight: 900; }
        .seller-banner > div:nth-child(2) { flex: 1; min-width: 0; }
        .seller-banner h2 { margin: 7px 0; font-size: 21px; }
        .seller-banner p { margin: 0; color: #aaa0b5; font-size: 11px; }
        .seller-banner > a { padding: 13px 17px; border-radius: 6px; background: #8137df; color: white; font-size: 11px; font-weight: bold; white-space: nowrap; }
        .footer { border-top: 1px solid #2b2534; background: #100e16; }
        .footer-main { min-height: 125px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
        .footer-brand img { display: block; width: 125px; height: 53px; object-fit: contain; }
        .footer-brand p { color: #948b9e; font-size: 10px; }
        .footer-links { display: flex; flex-wrap: wrap; gap: 20px; }
        .footer-links a { color: #b4aabb; font-size: 10px; }
        .copyright { padding: 16px 0; border-top: 1px solid #292331; color: #746d7d; font-size: 10px; }
        @media (max-width: 1000px) {
          .header-main { flex-wrap: wrap; padding: 12px 0; gap: 12px; }
          .logo { width: 120px; flex-basis: 120px; }
          .logo img { height: 48px; }
          .search { order: 3; flex-basis: 100%; }
          .header-buttons { margin-left: auto; gap: 12px; }
          .game-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (max-width: 650px) {
          .wrap { width: calc(100% - 28px); }
          .strip-inner span:last-child { display: none; }
          .header-buttons { gap: 8px; }
          .header-link { font-size: 10px; }
          .sell-link { padding: 10px; font-size: 10px; }
          .nav-inner { gap: 19px; overflow-x: auto; }
          .nav-special { display: none; }
          .hero { grid-template-columns: 1fr; padding: 27px 20px; margin-top: 18px; }
          .hero h1 { font-size: 39px; }
          .hero-art { min-height: 215px; }
          .art-card { height: 205px; }
          .art-card img { height: 145px; }
          .floating-tag { font-size: 9px; }
          .game-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .category-grid { grid-template-columns: 1fr; }
          .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .product-content { padding: 9px; }
          .product-name { font-size: 11px; }
          .product-footer strong { font-size: 13px; }
          .product-footer button { padding: 0 7px; font-size: 9px; }
          .seller-banner { flex-wrap: wrap; padding: 20px; }
          .seller-symbol { width: 48px; height: 48px; flex-basis: 48px; font-size: 17px; }
          .seller-banner h2 { font-size: 17px; }
          .seller-banner > a { margin-left: 0; }
          .footer-main { align-items: flex-start; flex-direction: column; padding-top: 25px; padding-bottom: 25px; }
          .footer-links { gap: 13px; }
          .section-title h2 { font-size: 21px; }
        }
      `}</style>
    </main>
  );
}
