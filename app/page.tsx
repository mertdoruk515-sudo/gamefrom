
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

const categories = [
  'Tümü',
  'Oyun Parası',
  'Oyun Hesapları',
  'Skin ve Item',
];

function getImage(product: Product) {
  return (
    product.image_urls?.[0] ||
    product.images?.[0] ||
    product.image_url ||
    ''
  );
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

      if (!error && data) {
        setProducts(data as Product[]);
      }
    }

    loadProducts();

    function updateCart() {
      try {
        const cart = JSON.parse(
          localStorage.getItem('gamefrom-cart') || '[]'
        );
        setCartCount(
          cart.reduce(
            (total: number, item: { quantity?: number }) =>
              total + (item.quantity || 0),
            0
          )
        );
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

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === 'Tümü' || product.category === category;

      const matchesSearch =
        product.title.toLowerCase().includes(search.toLowerCase()) ||
        (product.description || '')
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  function addToCart(product: Product) {
    try {
      const cart = JSON.parse(
        localStorage.getItem('gamefrom-cart') || '[]'
      );

      const existing = cart.find(
        (item: { id: string }) => item.id === product.id
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image: getImage(product),
          quantity: 1,
        });
      }

      localStorage.setItem('gamefrom-cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));

      setToast('Ürün sepetine eklendi!');
      setTimeout(() => setToast(''), 2500);
    } catch {
      setToast('Sepete eklenirken hata oluştu.');
      setTimeout(() => setToast(''), 2500);
    }
  }

  return (
    <main className="home">
      <div className="top-announcement">
        GAMEFROM • TÜRKİYE'NİN OYUN PAZARYERİ
      </div>

      <header className="main-header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <img src="/gamefrom-logo.gif" alt="GameFrom Logo" />
            <span>GAME<span className="brand-purple">FROM</span></span>
          </Link>

          <div className="header-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Oyun, hesap, skin veya ilan ara..."
            />
            <button onClick={() => setCategory('Tümü')}>ARA</button>
          </div>

          <div className="header-actions">
            <Link href="/cart" className="header-action">
              <span>🛒</span>
              <span>Sepetim</span>
              <b>{cartCount}</b>
            </Link>

            <Link href="/profile" className="header-action account-link">
              <span>♙</span>
              <span>Hesabım</span>
            </Link>

            <Link href="/sell" className="create-listing">
              + İlan Oluştur
            </Link>
          </div>
        </div>
      </header>

      <nav className="category-nav">
        <div className="category-inner">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? 'category-active' : ''}
              onClick={() => setCategory(item)}
            >
              {item === 'Tümü' && '⌂ '}
              {item === 'Oyun Parası' && '◈ '}
              {item === 'Oyun Hesapları' && '♙ '}
              {item === 'Skin ve Item' && '✦ '}
              {item}
            </button>
          ))}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <div className="hero-label">
            <span className="live-dot" />
            OYUN DÜNYASININ YENİ ADRESİ
          </div>

          <h1>
            OYUNUNU
            <br />
            <span>YÜKSELT.</span>
            <br />
            PAZARINI KUR.
          </h1>

          <p>
            Oyun hesapları, oyun paraları, skinler ve daha fazlası.
            Aradığın oyun ürünlerini GameFrom'da keşfet.
          </p>

          <div className="hero-buttons">
            <a href="#ilanlar" className="hero-primary">
              İLANLARI KEŞFET <span>→</span>
            </a>
            <Link href="/sell" className="hero-secondary">
              İLANINI OLUŞTUR
            </Link>
          </div>

          <div className="hero-features">
            <div><strong>01</strong><span>Oyun ürünleri</span></div>
            <div><strong>02</strong><span>Kolay alışveriş</span></div>
            <div><strong>03</strong><span>Satıcı pazaryeri</span></div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow" />
          <img src="/gamefrom-logo.gif" alt="GameFrom" />
          <div className="visual-caption">YOUR GAME. YOUR MARKET.</div>
        </div>
      </section>

      <section className="quick-categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">KATEGORİLER</span>
            <h2>NE ARIYORSUN?</h2>
          </div>
          <span className="heading-note">Oyun dünyasını keşfet</span>
        </div>

        <div className="category-cards">
          <button onClick={() => setCategory('Oyun Parası')}>
            <span className="category-symbol">◈</span>
            <strong>Oyun Parası</strong>
            <small>Oyun içi para ilanları</small>
            <span className="category-arrow">↗</span>
          </button>

          <button onClick={() => setCategory('Oyun Hesapları')}>
            <span className="category-symbol">♙</span>
            <strong>Oyun Hesapları</strong>
            <small>Oyun hesaplarını keşfet</small>
            <span className="category-arrow">↗</span>
          </button>

          <button onClick={() => setCategory('Skin ve Item')}>
            <span className="category-symbol">✦</span>
            <strong>Skin ve Item</strong>
            <small>Özel oyun eşyaları</small>
            <span className="category-arrow">↗</span>
          </button>
        </div>
      </section>

      <section className="listings" id="ilanlar">
        <div className="section-heading">
          <div>
            <span className="eyebrow">GAMEFROM MARKET</span>
            <h2>{category === 'Tümü' ? 'SON EKLENEN İLANLAR' : category.toUpperCase()}</h2>
          </div>
          <span className="listing-count">
            {filteredProducts.length} ilan bulundu
          </span>
        </div>

        <div className="filter-row">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? 'filter-active' : ''}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-listings">
            <span>🎮</span>
            <h3>Henüz ilan bulunamadı</h3>
            <p>Aramanı değiştirebilir veya ilk ilanı sen oluşturabilirsin.</p>
            <Link href="/sell">İlan Oluştur →</Link>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <Link
                  href={`/product/${product.id}`}
                  className="product-image"
                >
                  {getImage(product) ? (
                    <img src={getImage(product)} alt={product.title} />
                  ) : (
                    <div className="no-product-image">🎮</div>
                  )}
                  <span className="product-tag">
                    {product.category || 'Oyun İlanı'}
                  </span>
                </Link>

                <div className="product-content">
                  <Link
                    href={`/product/${product.id}`}
                    className="product-title"
                  >
                    {product.title}
                  </Link>

                  <p className="product-description">
                    {product.description || 'Detayları görmek için ilana tıkla.'}
                  </p>

                  <div className="product-bottom">
                    <strong>
                      {Number(product.price).toLocaleString('tr-TR')} TL
                    </strong>
                    <button
                      onClick={() => addToCart(product)}
                      aria-label="Sepete ekle"
                    >
                      + Sepete Ekle
                    </button>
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
          <h2>ÜRÜNÜNÜ SATMAYA HAZIR MISIN?</h2>
          <p>GameFrom'da ilanını oluştur ve oyun pazarına katıl.</p>
        </div>
        <Link href="/sell">HEMEN İLAN OLUŞTUR →</Link>
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <img src="/gamefrom-logo.gif" alt="GameFrom" />
          <div>
            <strong>GAMEFROM</strong>
            <p>Oyun dünyasının pazaryeri.</p>
          </div>
        </div>

        <div className="footer-links">
          <Link href="/privacy">Gizlilik</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Koşulları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </div>

        <p className="copyright">
          © {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.
        </p>
      </footer>

      {toast && <div className="toast">{toast}</div>}

      <style jsx>{`
        * { box-sizing: border-box; }
        .home {
          min-height: 100vh;
          background: #090912;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }
        a { text-decoration: none; }
        .top-announcement {
          background: #21143c;
          color: #d9c8ff;
          text-align: center;
          padding: 9px;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 800;
        }
        .main-header {
          background: #10101b;
          border-bottom: 1px solid #29233b;
        }
        .header-inner {
          max-width: 1450px;
          min-height: 90px;
          margin: auto;
          padding: 15px 28px;
          display: flex;
          align-items: center;
          gap: 28px;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-weight: 900;
          font-size: 19px;
          white-space: nowrap;
        }
        .brand img {
          width: 65px;
          height: 65px;
          object-fit: contain;
        }
        .brand-purple { color: #a879ff; }
        .header-search {
          flex: 1;
          display: flex;
          align-items: center;
          background: #191827;
          border: 1px solid #38304d;
          border-radius: 9px;
          height: 46px;
          padding-left: 14px;
          min-width: 150px;
        }
        .header-search > span {
          font-size: 27px;
          color: #a987f5;
        }
        .header-search input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
          padding: 10px;
          font-size: 13px;
        }
        .header-search button {
          height: 100%;
          border: 0;
          background: #7846d8;
          color: white;
          padding: 0 19px;
          font-weight: 800;
          cursor: pointer;
          border-radius: 0 8px 8px 0;
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .header-action {
          color: #e8e4f1;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          white-space: nowrap;
        }
        .header-action b {
          background: #7544d2;
          border-radius: 20px;
          padding: 3px 7px;
          font-size: 10px;
        }
        .create-listing {
          background: #7846d8;
          color: white;
          padding: 13px 16px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 800;
          white-space: nowrap;
        }
        .category-nav {
          background: #0e0d18;
          border-bottom: 1px solid #282238;
        }
        .category-inner {
          max-width: 1450px;
          margin: auto;
          padding: 0 28px;
          display: flex;
          gap: 35px;
          overflow-x: auto;
        }
        .category-inner button {
          color: #aaa5bb;
          background: transparent;
          border: 0;
          padding: 18px 2px;
          white-space: nowrap;
          font-size: 13px;
          cursor: pointer;
          border-bottom: 2px solid transparent;
        }
        .category-inner button:hover,
        .category-inner button.category-active {
          color: #c6a8ff;
          border-bottom-color: #995fff;
        }
        .hero {
          max-width: 1450px;
          min-height: 480px;
          margin: auto;
          padding: 55px 7%;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          align-items: center;
          position: relative;
          overflow: hidden;
        }
        .hero::before {
          content: '';
          position: absolute;
          width: 600px;
          height: 400px;
          top: -150px;
          left: -180px;
          background: #5725a8;
          filter: blur(170px);
          opacity: .16;
        }
        .hero-content { position: relative; z-index: 1; }
        .hero-label, .eyebrow {
          color: #ae87ff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }
        .live-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #a77aff;
          margin-right: 9px;
          box-shadow: 0 0 12px #a77aff;
        }
        .hero h1 {
          font-size: clamp(43px, 6vw, 76px);
          line-height: .98;
          letter-spacing: -3px;
          margin: 24px 0;
          font-weight: 1000;
        }
        .hero h1 span {
          color: #a77aff;
          text-shadow: 0 0 30px #7836dc66;
        }
        .hero-content > p {
          color: #aaa6b9;
          line-height: 1.8;
          font-size: 14px;
          max-width: 480px;
        }
        .hero-buttons {
          display: flex;
          gap: 12px;
          margin-top: 28px;
          flex-wrap: wrap;
        }
        .hero-primary, .hero-secondary {
          padding: 15px 20px;
          border-radius: 7px;
          font-size: 11px;
          font-weight: 900;
        }
        .hero-primary {
          color: white;
          background: #7846d8;
          box-shadow: 0 8px 30px #7846d844;
        }
        .hero-primary span { margin-left: 12px; }
        .hero-secondary {
          border: 1px solid #51416f;
          color: #ddd2f7;
        }
        .hero-features {
          display: flex;
          gap: 35px;
          margin-top: 40px;
        }
        .hero-features div {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .hero-features strong {
          color: #a77aff;
          font-size: 19px;
        }
        .hero-features span {
          color: #8d899d;
          font-size: 10px;
        }
        .hero-visual {
          min-height: 350px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          position: relative;
        }
        .hero-glow {
          position: absolute;
          width: 320px;
          height: 320px;
          background: #702bd7;
          filter: blur(120px);
          opacity: .23;
        }
        .hero-visual img {
          width: min(100%, 370px);
          height: 330px;
          object-fit: contain;
          position: relative;
          filter: drop-shadow(0 0 28px #8b4bff55);
        }
        .visual-caption {
          color: #8d7bad;
          font-size: 10px;
          letter-spacing: 5px;
          margin-top: -5px;
        }
        .quick-categories, .listings {
          max-width: 1390px;
          margin: auto;
          padding: 40px 28px;
        }
        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 15px;
          margin-bottom: 23px;
        }
        .section-heading h2 {
          font-size: 25px;
          margin: 9px 0 0;
          letter-spacing: -.5px;
        }
        .heading-note, .listing-count {
          color: #8e899e;
          font-size: 12px;
        }
        .category-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .category-cards button {
          text-align: left;
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 11px;
          background: linear-gradient(135deg, #191528, #11101c);
          border: 1px solid #302641;
          border-radius: 12px;
          padding: 23px;
          color: white;
          cursor: pointer;
          transition: .2s;
        }
        .category-cards button:hover {
          border-color: #9b6aff;
          transform: translateY(-3px);
        }
        .category-symbol {
          color: #b58aff;
          font-size: 30px;
        }
        .category-cards strong { font-size: 16px; }
        .category-cards small { color: #9993a9; font-size: 11px; }
        .category-arrow {
          position: absolute;
          right: 22px;
          top: 22px;
          color: #a77aff;
          font-size: 20px;
        }
        .listings { padding-top: 45px; }
        .filter-row {
          display: flex;
          gap: 9px;
          overflow-x: auto;
          margin-bottom: 22px;
        }
        .filter-row button {
          border: 1px solid #332b47;
          background: #141321;
          color: #aaa4b8;
          border-radius: 20px;
          padding: 9px 16px;
          font-size: 11px;
          cursor: pointer;
          white-space: nowrap;
        }
        .filter-row button.filter-active {
          background: #38215f;
          color: white;
          border-color: #8b59e9;
        }
        .product-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
        }
        .product-card {
          background: #141320;
          border: 1px solid #2c263d;
          border-radius: 11px;
          overflow: hidden;
          transition: .2s;
          min-width: 0;
        }
        .product-card:hover {
          transform: translateY(-4px);
          border-color: #8151cf;
          box-shadow: 0 10px 30px #0005;
        }
        .product-image {
          height: 190px;
          background: #1b1928;
          display: block;
          position: relative;
          overflow: hidden;
        }
        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .3s;
        }
        .product-card:hover .product-image img { transform: scale(1.04); }
        .no-product-image {
          height: 100%;
          display: grid;
          place-items: center;
          color: #9470d7;
          font-size: 48px;
        }
        .product-tag {
          position: absolute;
          left: 10px;
          top: 10px;
          background: #211638e8;
          border: 1px solid #6744a2;
          color: #d6c2ff;
          border-radius: 5px;
          padding: 6px 9px;
          font-size: 9px;
        }
        .product-content { padding: 15px; }
        .product-title {
          display: block;
          color: white;
          font-size: 14px;
          font-weight: 800;
          min-height: 35px;
          line-height: 1.4;
        }
        .product-description {
          color: #9691a4;
          font-size: 11px;
          line-height: 1.5;
          height: 34px;
          overflow: hidden;
          margin: 8px 0 13px;
        }
        .product-bottom {
          border-top: 1px solid #302a40;
          padding-top: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }
        .product-bottom strong {
          color: #bd9bff;
          font-size: 16px;
          white-space: nowrap;
        }
        .product-bottom button {
          border: 0;
          border-radius: 6px;
          background: #7040c4;
          color: white;
          padding: 9px 10px;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
        }
        .empty-listings {
          text-align: center;
          padding: 65px 15px;
          background: #12111e;
          border: 1px solid #302641;
          border-radius: 12px;
        }
        .empty-listings > span { font-size: 40px; }
        .empty-listings h3 { margin-bottom: 8px; }
        .empty-listings p { color: #9993a9; font-size: 13px; }
        .empty-listings a { color: #b995ff; font-weight: bold; }
        .seller-banner {
          max-width: 1334px;
          margin: 25px auto 65px;
          padding: 35px;
          border-radius: 13px;
          border: 1px solid #49336c;
          background: linear-gradient(110deg, #211538, #141222);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }
        .seller-banner h2 { font-size: 22px; margin: 10px 0; }
        .seller-banner p { color: #aaa2b9; font-size: 12px; }
        .seller-banner > a {
          background: #7846d8;
          color: white;
          padding: 15px 20px;
          border-radius: 7px;
          font-size: 11px;
          font-weight: 900;
          white-space: nowrap;
        }
        .footer {
          background: #0e0d17;
          border-top: 1px solid #2a2438;
          padding: 30px 7%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }
        .footer-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .footer-brand img {
          width: 55px;
          height: 55px;
          object-fit: contain;
        }
        .footer-brand strong { letter-spacing: 2px; }
        .footer-brand p {
          color: #898397;
          font-size: 10px;
          margin: 5px 0;
        }
        .footer-links {
          display: flex;
          gap: 18px;
          flex-wrap: wrap;
        }
        .footer-links a {
          color: #a9a3b7;
          font-size: 11px;
        }
        .copyright {
          width: 100%;
          border-top: 1px solid #292438;
          padding-top: 17px;
          color: #777184;
          font-size: 10px;
          text-align: center;
        }
        .toast {
          position: fixed;
          right: 25px;
          bottom: 25px;
          z-index: 20;
          background: #25183d;
          border: 1px solid #8b5ce0;
          color: white;
          padding: 15px 22px;
          border-radius: 9px;
          box-shadow: 0 8px 30px #0008;
        }
        @media (max-width: 1050px) {
          .header-inner { flex-wrap: wrap; gap: 14px; }
          .header-search { order: 3; flex-basis: 100%; }
          .header-actions { margin-left: auto; }
          .product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (max-width: 700px) {
          .header-inner { padding: 12px 15px; }
          .brand img { width: 50px; height: 50px; }
          .brand { font-size: 15px; }
          .header-actions { gap: 10px; }
          .header-action { font-size: 10px; }
          .account-link { display: none; }
          .create-listing { padding: 11px; font-size: 10px; }
          .category-inner { padding: 0 15px; gap: 22px; }
          .hero {
            padding: 45px 22px 25px;
            grid-template-columns: 1fr;
          }
          .hero h1 { font-size: 54px; }
          .hero-visual { min-height: 240px; }
          .hero-visual img { height: 235px; }
          .hero-features { gap: 18px; }
          .quick-categories, .listings { padding: 30px 15px; }
          .section-heading h2 { font-size: 20px; }
          .heading-note { display: none; }
          .category-cards { grid-template-columns: 1fr; }
          .category-cards button { padding: 17px; }
          .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .product-image { height: 135px; }
          .product-content { padding: 10px; }
          .product-title { font-size: 12px; }
          .product-bottom { align-items: flex-start; flex-direction: column; }
          .product-bottom button { width: 100%; }
          .seller-banner {
            margin: 15px;
            padding: 23px;
            flex-direction: column;
            align-items: flex-start;
          }
          .seller-banner h2 { font-size: 19px; }
          .footer { padding: 25px 18px; }
        }
      `}</style>
    </main>
  );
}
