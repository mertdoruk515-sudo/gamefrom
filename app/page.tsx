
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

type Product = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  price: number;
  image_url?: string;
  image_urls?: string[];
  images?: string[];
  created_at?: string;
};

const categories = ['Tümü', 'Oyun Parası', 'Oyun Hesapları', 'Skin ve Item'];

function getImage(product: Product) {
  return product.image_urls?.[0] || product.images?.[0] || product.image_url || '';
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tümü');
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => {
    async function loadProducts() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) setProducts(data as Product[]);
    }

    loadProducts();

    function updateCart() {
      try {
        const cart = JSON.parse(localStorage.getItem('gamefrom-cart') || '[]');
        setCartCount(cart.reduce(
          (sum: number, item: { quantity?: number }) => sum + (item.quantity || 0), 0
        ));
      } catch {
        setCartCount(0);
      }
    }

    updateCart();
    window.addEventListener('gamefrom-cart-updated', updateCart);
    window.addEventListener('storage', updateCart);

    return () => {
      window.removeEventListener('gamefrom-cart-updated', updateCart);
      window.removeEventListener('storage', updateCart);
    };
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'Tümü' || product.category === category;
    const matchesSearch =
      product.title.toLowerCase().includes(search.toLowerCase()) ||
      (product.description || '').toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  }), [products, category, search]);

  function addToCart(product: Product) {
    try {
      const cart = JSON.parse(localStorage.getItem('gamefrom-cart') || '[]');
      const existing = cart.find((item: { id: string }) => item.id === product.id);

      if (existing) existing.quantity += 1;
      else cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: getImage(product),
        quantity: 1,
      });

      localStorage.setItem('gamefrom-cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));
      setToast('✓ Ürün sepetine eklendi');
      setTimeout(() => setToast(''), 2500);
    } catch {
      setToast('Sepete eklenemedi');
      setTimeout(() => setToast(''), 2500);
    }
  }

  return (
    <main className="home">
      <div className="announcement">
        GAMEFROM <span>•</span> TÜRKİYE'NİN OYUN PAZARYERİ
      </div>

      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <img src="/gamefrom-logo.gif" alt="GameFrom" />
            <span>GAME<span>FROM</span></span>
          </Link>

          <div className="search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Oyun, hesap veya ürün ara..."
            />
            <button onClick={() => setCategory('Tümü')}>ARA</button>
          </div>

          <div className="actions">
            <Link href="/cart" className="action">
              🛒 Sepetim <b>{cartCount}</b>
            </Link>
            <Link href="/profile" className="action account">Hesabım</Link>
            <Link href="/sell" className="sell-button">+ İlan Oluştur</Link>
          </div>
        </div>
      </header>

      <nav className="nav">
        <div className="nav-inner">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? 'selected' : ''}
            >
              {item}
            </button>
          ))}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">OYUN DÜNYASININ PAZARYERİ</span>
          <h1>
            OYUNUNU<br />
            <span>YÜKSELT.</span>
          </h1>
          <p>
            Oyun hesapları, oyun paraları, skinler ve özel itemler.
            Aradığın oyun ürünlerini GameFrom'da keşfet.
          </p>
          <div className="hero-buttons">
            <a href="#ilanlar" className="primary">İLANLARI KEŞFET →</a>
            <Link href="/sell" className="secondary">İLANINI OLUŞTUR</Link>
          </div>
          <div className="hero-points">
            <span>◆ Oyun ürünleri</span>
            <span>◆ Kolay alışveriş</span>
            <span>◆ Satıcı pazaryeri</span>
          </div>
        </div>
        <div className="hero-logo">
          <div className="glow" />
          <img src="/gamefrom-logo.gif" alt="GameFrom Gaming" />
          <span>YOUR GAME. YOUR MARKET.</span>
        </div>
      </section>

      <section className="categories-section">
        <div className="section-title">
          <div>
            <span className="eyebrow">KATEGORİLER</span>
            <h2>OYUN DÜNYASINI KEŞFET</h2>
          </div>
        </div>

        <div className="category-grid">
          <button onClick={() => setCategory('Oyun Parası')}>
            <span className="cat-icon">◈</span>
            <strong>Oyun Parası</strong>
            <small>Oyun içi para ilanları</small>
            <span className="cat-arrow">↗</span>
          </button>
          <button onClick={() => setCategory('Oyun Hesapları')}>
            <span className="cat-icon">♙</span>
            <strong>Oyun Hesapları</strong>
            <small>Hesap ilanlarını keşfet</small>
            <span className="cat-arrow">↗</span>
          </button>
          <button onClick={() => setCategory('Skin ve Item')}>
            <span className="cat-icon">✦</span>
            <strong>Skin ve Item</strong>
            <small>Özel oyun eşyaları</small>
            <span className="cat-arrow">↗</span>
          </button>
        </div>
      </section>

      <section className="listings" id="ilanlar">
        <div className="section-title listing-title">
          <div>
            <span className="eyebrow">GAMEFROM MARKET</span>
            <h2>{category === 'Tümü' ? 'SON EKLENEN İLANLAR' : category.toUpperCase()}</h2>
          </div>
          <span className="count">{filteredProducts.length} ilan</span>
        </div>

        <div className="filters">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? 'active' : ''}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty">
            <span>🎮</span>
            <h3>Henüz ilan bulunamadı</h3>
            <p>Aramanı değiştirebilir veya ilk ilanı sen oluşturabilirsin.</p>
            <Link href="/sell">İlan Oluştur →</Link>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <Link href={`/product/${product.id}`} className="product-image">
                  {getImage(product) ? (
                    <img src={getImage(product)} alt={product.title} />
                  ) : (
                    <div className="no-image">🎮</div>
                  )}
                  <span className="tag">{product.category || 'Oyun İlanı'}</span>
                </Link>

                <div className="product-info">
                  <Link href={`/product/${product.id}`} className="product-name">
                    {product.title}
                  </Link>
                  <p className="description">
                    {product.description || 'Ürün detaylarını görmek için tıkla.'}
                  </p>
                  <div className="product-bottom">
                    <strong>{Number(product.price).toLocaleString('tr-TR')} TL</strong>
                    <button onClick={() => addToCart(product)}>+ Sepete Ekle</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="seller-banner">
        <div>
          <span className="eyebrow">GAMEFROM SELLER</span>
          <h2>ÜRÜNÜNÜ SATMAYA BAŞLA</h2>
          <p>İlanını oluştur, oyun pazarına katıl.</p>
        </div>
        <Link href="/sell">İLAN OLUŞTUR →</Link>
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <img src="/gamefrom-logo.gif" alt="GameFrom" />
          <div><strong>GAMEFROM</strong><p>Oyun dünyasının pazaryeri.</p></div>
        </div>
        <div className="footer-links">
          <Link href="/privacy">Gizlilik</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Koşulları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </div>
        <p className="copyright">© {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.</p>
      </footer>

      {toast && <div className="toast">{toast}</div>}

      <style jsx>{`
        * { box-sizing: border-box; }
        .home { min-height: 100vh; background: #090912; color: #fff; font-family: Arial, sans-serif; }
        a { text-decoration: none; }
        .announcement { background: #21143c; color: #d9c8ff; text-align: center; padding: 9px; font-size: 10px; letter-spacing: 2px; font-weight: 800; }
        .announcement span { color: #a77aff; margin: 0 7px; }
        .header { background: #10101b; border-bottom: 1px solid #29233b; }
        .header-inner { max-width: 1450px; min-height: 82px; margin: auto; padding: 12px 25px; display: flex; align-items: center; gap: 25px; }
        .brand { display: flex; align-items: center; gap: 8px; color: white; font-weight: 900; font-size: 19px; white-space: nowrap; }
        .brand img { width: 58px; height: 58px; object-fit: contain; }
        .brand span span { color: #a879ff; }
        .search { flex: 1; display: flex; align-items: center; background: #191827; border: 1px solid #38304d; border-radius: 8px; height: 44px; padding-left: 12px; min-width: 120px; }
        .search > span { font-size: 26px; color: #a987f5; }
        .search input { flex: 1; min-width: 0; border: 0; outline: 0; color: white; background: transparent; padding: 10px; font-size: 13px; }
        .search button { height: 100%; border: 0; background: #7846d8; color: white; padding: 0 18px; font-weight: 800; cursor: pointer; border-radius: 0 7px 7px 0; }
        .actions { display: flex; align-items: center; gap: 15px; }
        .action { color: #e8e4f1; display: flex; align-items: center; gap: 6px; font-size: 12px; white-space: nowrap; }
        .action b { background: #7544d2; border-radius: 20px; padding: 3px 7px; font-size: 10px; }
        .sell-button { background: #7846d8; color: white; padding: 12px 14px; border-radius: 7px; font-size: 11px; font-weight: 800; white-space: nowrap; }
        .nav { background: #0e0d18; border-bottom: 1px solid #282238; }
        .nav-inner { max-width: 1450px; margin: auto; padding: 0 25px; display: flex; gap: 32px; overflow-x: auto; }
        .nav button { color: #aaa5bb; background: transparent; border: 0; padding: 16px 2px; white-space: nowrap; font-size: 12px; cursor: pointer; border-bottom: 2px solid transparent; }
        .nav button:hover, .nav button.selected { color: #c6a8ff; border-bottom-color: #995fff; }
        .hero { max-width: 1400px; min-height: 400px; margin: auto; padding: 45px 6%; display: grid; grid-template-columns: 1.1fr .9fr; align-items: center; position: relative; overflow: hidden; }
        .hero::before { content: ''; position: absolute; width: 500px; height: 350px; top: -130px; left: -150px; background: #5725a8; filter: blur(160px); opacity: .16; }
        .hero-copy { position: relative; z-index: 1; }
        .eyebrow { color: #ae87ff; font-size: 10px; font-weight: 900; letter-spacing: 2px; }
        .hero h1 { font-size: clamp(43px, 5.5vw, 70px); line-height: .98; letter-spacing: -3px; margin: 20px 0; font-weight: 1000; }
        .hero h1 span { color: #a77aff; text-shadow: 0 0 30px #7836dc66; }
        .hero-copy > p { color: #aaa6b9; line-height: 1.8; font-size: 13px; max-width: 460px; }
        .hero-buttons { display: flex; gap: 12px; margin-top: 24px; flex-wrap: wrap; }
        .primary, .secondary { padding: 14px 18px; border-radius: 7px; font-size: 10px; font-weight: 900; }
        .primary { color: white; background: #7846d8; box-shadow: 0 8px 30px #7846d844; }
        .secondary { border: 1px solid #51416f; color: #ddd2f7; }
        .hero-points { display: flex; flex-wrap: wrap; gap: 20px; margin-top: 28px; color: #aaa2bb; font-size: 10px; }
        .hero-points span { color: #b99aff; }
        .hero-logo { min-height: 300px; display: flex; align-items: center; justify-content: center; flex-direction: column; position: relative; }
        .glow { position: absolute; width: 280px; height: 280px; background: #702bd7; filter: blur(110px); opacity: .22; }
        .hero-logo img { width: min(100%, 320px); height: 290px; object-fit: contain; position: relative; filter: drop-shadow(0 0 25px #8b4bff55); }
        .hero-logo > span { color: #8d7bad; font-size: 9px; letter-spacing: 4px; }
        .categories-section, .listings { max-width: 1370px; margin: auto; padding: 30px 25px; }
        .section-title { display: flex; justify-content: space-between; align-items: end; margin-bottom: 20px; }
        .section-title h2 { font-size: 22px; margin: 8px 0 0; letter-spacing: -.4px; }
        .category-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .category-grid button { text-align: left; position: relative; display: flex; flex-direction: column; gap: 9px; background: linear-gradient(135deg, #191528, #11101c); border: 1px solid #302641; border-radius: 10px; padding: 18px; color: white; cursor: pointer; transition: .2s; }
        .category-grid button:hover { border-color: #9b6aff; transform: translateY(-2px); }
        .cat-icon { color: #b58aff; font-size: 26px; }
        .category-grid strong { font-size: 14px; }
        .category-grid small { color: #9993a9; font-size: 10px; }
        .cat-arrow { position: absolute; right: 18px; top: 18px; color: #a77aff; font-size: 18px; }
        .listings { padding-top: 35px; }
        .listing-title { margin-bottom: 18px; }
        .count { color: #928ba2; font-size: 11px; }
        .filters { display: flex; gap: 8px; overflow-x: auto; margin-bottom: 18px; }
        .filters button { border: 1px solid #332b47; background: #141321; color: #aaa4b8; border-radius: 20px; padding: 8px 14px; font-size: 10px; cursor: pointer; white-space: nowrap; }
        .filters button.active { background: #38215f; color: white; border-color: #8b59e9; }
        .product-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .product-card { background: #141320; border: 1px solid #2c263d; border-radius: 9px; overflow: hidden; transition: .2s; min-width: 0; }
        .product-card:hover { transform: translateY(-3px); border-color: #8151cf; box-shadow: 0 10px 25px #0005; }
        .product-image { display: block; width: 100%; aspect-ratio: 16 / 9; height: auto; background: #1b1928; position: relative; overflow: hidden; }
        .product-image img { width: 100%; height: 100%; object-fit: contain; display: block; transition: transform .25s; }
        .product-card:hover .product-image img { transform: scale(1.04); }
        .no-image { height: 100%; display: grid; place-items: center; color: #9470d7; font-size: 38px; }
        .tag { position: absolute; left: 8px; top: 8px; background: #211638e8; border: 1px solid #6744a2; color: #d6c2ff; border-radius: 4px; padding: 5px 7px; font-size: 8px; }
        .product-info { padding: 12px; }
        .product-name { display: block; color: white; font-size: 12px; font-weight: 800; line-height: 1.4; min-height: 34px; }
        .description { color: #9691a4; font-size: 10px; line-height: 1.45; height: 29px; overflow: hidden; margin: 6px 0 10px; }
        .product-bottom { border-top: 1px solid #302a40; padding-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 6px; }
        .product-bottom strong { color: #bd9bff; font-size: 14px; white-space: nowrap; }
        .product-bottom button { border: 0; border-radius: 5px; background: #7040c4; color: white; padding: 8px 9px; font-size: 9px; font-weight: 800; cursor: pointer; white-space: nowrap; }
        .empty { text-align: center; padding: 55px 15px; background: #12111e; border: 1px solid #302641; border-radius: 10px; }
        .empty > span { font-size: 38px; }
        .empty h3 { margin-bottom: 8px; }
        .empty p { color: #9993a9; font-size: 12px; }
        .empty a { color: #b995ff; font-weight: bold; }
        .seller-banner { max-width: 1320px; margin: 20px auto 55px; padding: 28px; border-radius: 11px; border: 1px solid #49336c; background: linear-gradient(110deg, #211538, #141222); display: flex; justify-content: space-between; align-items: center; gap: 20px; }
        .seller-banner h2 { font-size: 20px; margin: 8px 0; }
        .seller-banner p { color: #aaa2b9; font-size: 11px; }
        .seller-banner > a { background: #7846d8; color: white; padding: 13px 17px; border-radius: 6px; font-size: 10px; font-weight: 900; white-space: nowrap; }
        .footer { background: #0e0d17; border-top: 1px solid #2a2438; padding: 25px 6%; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 18px; }
        .footer-brand { display: flex; align-items: center; gap: 9px; }
        .footer-brand img { width: 48px; height: 48px; object-fit: contain; }
        .footer-brand strong { letter-spacing: 2px; font-size: 13px; }
        .footer-brand p { color: #898397; font-size: 9px; margin: 4px 0; }
        .footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
        .footer-links a { color: #a9a3b7; font-size: 10px; }
        .copyright { width: 100%; border-top: 1px solid #292438; padding-top: 14px; color: #777184; font-size: 9px; text-align: center; }
        .toast { position: fixed; right: 22px; bottom: 22px; z-index: 20; background: #25183d; border: 1px solid #8b5ce0; color: white; padding: 13px 19px; border-radius: 8px; box-shadow: 0 8px 30px #0008; }
        @media (max-width: 1050px) {
          .header-inner { flex-wrap: wrap; gap: 12px; }
          .search { order: 3; flex-basis: 100%; }
          .actions { margin-left: auto; }
          .product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (max-width: 700px) {
          .header-inner { padding: 10px 13px; }
          .brand img { width: 46px; height: 46px; }
          .brand { font-size: 15px; }
          .actions { gap: 9px; }
          .action { font-size: 10px; }
          .account { display: none; }
          .sell-button { padding: 10px; font-size: 9px; }
          .nav-inner { padding: 0 14px; gap: 20px; }
          .hero { padding: 35px 20px 15px; grid-template-columns: 1fr; }
          .hero h1 { font-size: 52px; }
          .hero-logo { min-height: 210px; }
          .hero-logo img { height: 205px; }
          .hero-points { gap: 10px; font-size: 9px; }
          .categories-section, .listings { padding: 25px 13px; }
          .section-title h2 { font-size: 18px; }
          .category-grid { grid-template-columns: 1fr; gap: 9px; }
          .category-grid button { padding: 14px; }
          .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
          .product-image { aspect-ratio: 16 / 9; }
          .product-info { padding: 9px; }
          .product-name { font-size: 11px; min-height: 31px; }
          .description { font-size: 9px; height: 26px; }
          .product-bottom { align-items: flex-start; flex-direction: column; }
          .product-bottom strong { font-size: 13px; }
          .product-bottom button { width: 100%; }
          .seller-banner { margin: 12px; padding: 20px; flex-direction: column; align-items: flex-start; }
          .seller-banner h2 { font-size: 17px; }
          .footer { padding: 22px 15px; }
        }
      `}</style>
    </main>
  );
}
