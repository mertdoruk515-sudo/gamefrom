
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
  'Tümü',
  'Oyun Parası',
  'Oyun Hesapları',
  'Skin ve Item',
];

function getProductImage(product: Product) {
  return (
    product.image_urls?.[0] ||
    product.images?.[0] ||
    product.image_url ||
    ''
  );
}

function getProductTitle(product: Product) {
  return product.title || product.name || 'İsimsiz ilan';
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadProducts();
    updateCartCount();

    const handleCartUpdate = () => updateCartCount();
    window.addEventListener('gamefrom-cart-updated', handleCartUpdate);
    window.addEventListener('storage', handleCartUpdate);

    return () => {
      window.removeEventListener('gamefrom-cart-updated', handleCartUpdate);
      window.removeEventListener('storage', handleCartUpdate);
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
      console.error('İlanlar yüklenemedi:', error.message);
      setProducts([]);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  function updateCartCount() {
    try {
      const cart = JSON.parse(
        localStorage.getItem('gamefrom-cart') || '[]'
      );

      setCartCount(
        cart.reduce(
          (total: number, item: { quantity?: number }) =>
            total + (Number(item.quantity) || 1),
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
        (item: { id: string }) => item.id === product.id
      );

      if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + 1;
      } else {
        cart.push({
          id: product.id,
          title: getProductTitle(product),
          price: Number(product.price) || 0,
          image: getProductImage(product),
          quantity: 1,
        });
      }

      localStorage.setItem('gamefrom-cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));
      updateCartCount();
      alert('İlan sepetine eklendi!');
    } catch {
      alert('Sepete eklenirken bir sorun oluştu.');
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const title = getProductTitle(product).toLowerCase();
      const category = (product.category || '').toLowerCase();
      const searchText = search.toLowerCase();

      const matchesSearch =
        title.includes(searchText) ||
        (product.description || '').toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === 'Tümü' ||
        category === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  return (
    <main className="site">
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <img src="/gamefrom-logo.png" alt="GameFrom" />
          </Link>

          <div className="search-box">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Oyun, hesap veya item ara..."
            />
          </div>

          <nav className="header-actions">
            <Link href="/cart" className="nav-link cart-link">
              Sepetim <span className="cart-count">{cartCount}</span>
            </Link>
            <Link href="/profile" className="nav-link">Hesabım</Link>
            <Link href="/sell" className="sell-button">+ İlan Oluştur</Link>
          </nav>
        </div>
      </header>

      <div className="category-bar">
        <div className="category-inner">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={
                selectedCategory === category
                  ? 'category-button active'
                  : 'category-button'
              }
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <section className="hero">
        <div className="hero-content">
          <div className="hero-tag">TÜRKİYE'NİN OYUN PAZARI</div>
          <h1>
            Oyun dünyasında
            <br />
            <span>alışverişin yeni adresi.</span>
          </h1>
          <p>
            Oyun hesapları, oyun paraları, skinler ve dijital ürünler.
            GameFrom'da aradığını kolayca bul.
          </p>

          <div className="hero-buttons">
            <Link href="/sell" className="primary-button">
              İlanını Oluştur
            </Link>
            <a href="#ilanlar" className="secondary-button">
              İlanları Keşfet
            </a>
          </div>

          <div className="hero-features">
            <span>✓ Kolay kullanım</span>
            <span>✓ Geniş ürün seçeneği</span>
            <span>✓ Türkiye odaklı pazar</span>
          </div>
        </div>

        <div className="hero-logo">
          <img src="/gamefrom-logo.png" alt="GameFrom oyun pazaryeri" />
        </div>
      </section>

      <section className="categories-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">KATEGORİLER</span>
            <h2>Aradığın oyunu keşfet</h2>
          </div>
        </div>

        <div className="category-cards">
          <button onClick={() => setSelectedCategory('Oyun Parası')}>
            <span className="category-icon">🪙</span>
            <strong>Oyun Parası</strong>
            <small>Oyun içi para ilanları</small>
          </button>

          <button onClick={() => setSelectedCategory('Oyun Hesapları')}>
            <span className="category-icon">🎮</span>
            <strong>Oyun Hesapları</strong>
            <small>Hazır oyun hesapları</small>
          </button>

          <button onClick={() => setSelectedCategory('Skin ve Item')}>
            <span className="category-icon">⚔️</span>
            <strong>Skin ve Item</strong>
            <small>Özel kostümler ve eşyalar</small>
          </button>
        </div>
      </section>

      <section className="products-section" id="ilanlar">
        <div className="section-heading products-heading">
          <div>
            <span className="eyebrow">PAZARYERİ</span>
            <h2>Son eklenen ilanlar</h2>
          </div>
          <span className="product-total">
            {filteredProducts.length} ilan
          </span>
        </div>

        {loading ? (
          <div className="empty-state">İlanlar yükleniyor...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎮</div>
            <h3>Henüz ilan bulunamadı</h3>
            <p>Aramanı değiştirebilir veya ilk ilanı sen oluşturabilirsin.</p>
            <Link href="/sell" className="primary-button">
              İlan Oluştur
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const image = getProductImage(product);

              return (
                <article className="product-card" key={product.id}>
                  <Link
                    href={`/product/${product.id}`}
                    className="product-image"
                  >
                    {image ? (
                      <img src={image} alt={getProductTitle(product)} />
                    ) : (
                      <div className="image-placeholder">🎮</div>
                    )}
                  </Link>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category || 'Oyun ürünü'}
                    </span>

                    <Link
                      href={`/product/${product.id}`}
                      className="product-title"
                    >
                      {getProductTitle(product)}
                    </Link>

                    <div className="product-bottom">
                      <strong className="product-price">
                        {Number(product.price || 0).toLocaleString('tr-TR')} ₺
                      </strong>

                      <button
                        className="add-button"
                        onClick={() => addToCart(product)}
                      >
                        Sepete Ekle
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="seller-banner">
        <div>
          <span className="eyebrow">GAMEFROM'DA SATIŞ YAP</span>
          <h2>Sen de ilanını yayınla!</h2>
          <p>Oyun ürünlerini GameFrom pazaryerinde listelemeye başla.</p>
        </div>
        <Link href="/sell" className="primary-button">
          Hemen İlan Oluştur
        </Link>
      </section>

      <footer className="footer">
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

        <div className="copyright">
          © {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.
        </div>
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
          overflow-x: hidden;
        }

        body {
          margin: 0;
          background: #090910;
          color: #f5f5fa;
          font-family: Arial, Helvetica, sans-serif;
          overflow-x: hidden;
        }

        a {
          color: inherit;
          text-decoration: none;
        }

        button,
        input {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        .site {
          width: 100%;
          min-height: 100vh;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 0%, #21112f 0%, transparent 36%),
            #090910;
        }

        .header {
          width: 100%;
          border-bottom: 1px solid #262331;
          background: #0d0c14;
        }

        .header-inner {
          width: min(1240px, calc(100% - 40px));
          min-height: 82px;
          margin: auto;
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .brand {
          width: 145px;
          flex: 0 0 145px;
          display: flex;
          align-items: center;
        }

        .brand img {
          display: block;
          width: 100%;
          height: 58px;
          object-fit: contain;
        }

        .search-box {
          flex: 1;
          min-width: 0;
          height: 44px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 15px;
          border: 1px solid #302a3d;
          border-radius: 9px;
          background: #17151f;
          color: #a9a3b7;
        }

        .search-box span {
          font-size: 25px;
        }

        .search-box input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 18px;
          white-space: nowrap;
        }

        .nav-link {
          color: #d4d0dc;
          font-size: 13px;
        }

        .cart-count {
          display: inline-flex;
          min-width: 20px;
          height: 20px;
          align-items: center;
          justify-content: center;
          margin-left: 4px;
          border-radius: 20px;
          background: #772bea;
          color: white;
          font-size: 11px;
        }

        .sell-button,
        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 42px;
          padding: 0 18px;
          border: 0;
          border-radius: 8px;
          background: #7629df;
          color: white;
          font-size: 13px;
          font-weight: 700;
        }

        .category-bar {
          border-bottom: 1px solid #211e2b;
          background: #100e18;
        }

        .category-inner {
          width: min(1240px, calc(100% - 40px));
          min-height: 48px;
          margin: auto;
          display: flex;
          align-items: center;
          gap: 28px;
          overflow-x: auto;
        }

        .category-button {
          height: 48px;
          flex: 0 0 auto;
          padding: 0;
          border: 0;
          border-bottom: 2px solid transparent;
          background: transparent;
          color: #aaa4b7;
          font-size: 13px;
        }

        .category-button.active {
          border-bottom-color: #a45cff;
          color: white;
        }

        .hero {
          width: min(1240px, calc(100% - 40px));
          min-height: 390px;
          margin: 35px auto 55px;
          padding: 45px 55px;
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
          align-items: center;
          gap: 25px;
          border: 1px solid #342344;
          border-radius: 18px;
          background: linear-gradient(110deg, #171020, #100e19 65%, #1d102c);
        }

        .hero-content {
          min-width: 0;
        }

        .hero-tag,
        .eyebrow {
          color: #b77cff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .hero h1 {
          margin: 18px 0 15px;
          font-size: clamp(32px, 4vw, 49px);
          line-height: 1.12;
          letter-spacing: -1.5px;
        }

        .hero h1 span {
          color: #b47aff;
        }

        .hero-content p {
          max-width: 520px;
          color: #b6b0c1;
          font-size: 15px;
          line-height: 1.8;
        }

        .hero-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 25px;
        }

        .secondary-button {
          display: inline-flex;
          min-height: 42px;
          align-items: center;
          justify-content: center;
          padding: 0 18px;
          border: 1px solid #51435f;
          border-radius: 8px;
          color: #eee9f5;
          font-size: 13px;
        }

        .hero-features {
          display: flex;
          flex-wrap: wrap;
          gap: 17px;
          margin-top: 27px;
          color: #c4bdcf;
          font-size: 11px;
        }

        .hero-logo {
          min-width: 0;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .hero-logo img {
          display: block;
          width: 100%;
          max-width: 390px;
          max-height: 270px;
          object-fit: contain;
        }

        .categories-section,
        .products-section {
          width: min(1240px, calc(100% - 40px));
          margin: 0 auto 65px;
        }

        .section-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 22px;
        }

        .section-heading h2,
        .seller-banner h2 {
          margin: 9px 0 0;
          font-size: 25px;
        }

        .category-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .category-cards button {
          min-width: 0;
          min-height: 125px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          border: 1px solid #30283c;
          border-radius: 12px;
          background: #14121c;
          color: white;
          text-align: left;
        }

        .category-icon {
          font-size: 25px;
        }

        .category-cards strong {
          font-size: 15px;
        }

        .category-cards small {
          color: #a9a2b5;
          font-size: 12px;
        }

        .products-heading {
          margin-bottom: 24px;
        }

        .product-total {
          color: #aaa3b6;
          font-size: 13px;
        }

        .product-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .product-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #2d2838;
          border-radius: 12px;
          background: #15131d;
        }

        .product-image {
          display: block;
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: #211d2b;
        }

        .product-image img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .image-placeholder {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          color: #8e6bb7;
          font-size: 38px;
        }

        .product-info {
          padding: 14px;
        }

        .product-category {
          display: block;
          margin-bottom: 8px;
          color: #b47aff;
          font-size: 10px;
        }

        .product-title {
          display: block;
          min-height: 38px;
          color: #f3f0f8;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }

        .product-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 14px;
        }

        .product-price {
          min-width: 0;
          color: #c99cff;
          font-size: 16px;
          overflow-wrap: anywhere;
        }

        .add-button {
          min-height: 34px;
          flex: 0 0 auto;
          padding: 0 10px;
          border: 1px solid #7541aa;
          border-radius: 6px;
          background: #29183b;
          color: white;
          font-size: 11px;
        }

        .empty-state {
          padding: 55px 20px;
          border: 1px solid #2d2838;
          border-radius: 12px;
          background: #14121c;
          color: #aaa3b6;
          text-align: center;
        }

        .empty-state h3 {
          margin: 12px 0 8px;
          color: white;
        }

        .empty-state p {
          margin-bottom: 22px;
          font-size: 13px;
        }

        .empty-icon {
          font-size: 35px;
        }

        .seller-banner {
          width: min(1240px, calc(100% - 40px));
          min-height: 175px;
          margin: 0 auto 65px;
          padding: 30px 38px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          border: 1px solid #3b2b4d;
          border-radius: 14px;
          background: #17111f;
        }

        .seller-banner p {
          color: #aaa3b6;
          font-size: 13px;
        }

        .footer {
          padding: 35px max(20px, calc((100% - 1240px) / 2));
          border-top: 1px solid #292432;
          background: #0d0c13;
        }

        .footer-brand img {
          display: block;
          width: 125px;
          height: 55px;
          object-fit: contain;
        }

        .footer-brand p {
          color: #a49daf;
          font-size: 12px;
        }

        .footer-links {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin: 22px 0;
        }

        .footer-links a {
          color: #bcb5c8;
          font-size: 12px;
        }

        .copyright {
          padding-top: 17px;
          border-top: 1px solid #292432;
          color: #777181;
          font-size: 11px;
        }

        @media (max-width: 950px) {
          .header-inner {
            flex-wrap: wrap;
            padding: 12px 0;
            gap: 12px;
          }

          .brand {
            width: 110px;
            flex-basis: 110px;
          }

          .brand img {
            height: 45px;
          }

          .search-box {
            order: 3;
            flex-basis: 100%;
          }

          .header-actions {
            margin-left: auto;
            gap: 12px;
          }

          .hero {
            padding: 35px;
          }

          .product-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .header-inner,
          .category-inner,
          .hero,
          .categories-section,
          .products-section,
          .seller-banner {
            width: calc(100% - 28px);
          }

          .header-actions {
            gap: 9px;
          }

          .nav-link {
            font-size: 11px;
          }

          .sell-button {
            min-height: 36px;
            padding: 0 10px;
            font-size: 11px;
          }

          .category-inner {
            gap: 20px;
          }

          .hero {
            grid-template-columns: 1fr;
            margin-top: 20px;
            padding: 27px 22px;
          }

          .hero-logo img {
            max-width: 250px;
            max-height: 170px;
          }

          .hero h1 {
            font-size: 34px;
          }

          .hero-features {
            gap: 10px;
          }

          .category-cards {
            grid-template-columns: 1fr;
          }

          .category-cards button {
            min-height: 95px;
          }

          .product-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .product-info {
            padding: 10px;
          }

          .product-title {
            font-size: 12px;
          }

          .product-price {
            font-size: 13px;
          }

          .add-button {
            padding: 0 7px;
            font-size: 10px;
          }

          .seller-banner {
            align-items: flex-start;
            flex-direction: column;
            padding: 24px;
          }

          .section-heading h2,
          .seller-banner h2 {
            font-size: 21px;
          }
        }
      `}</style>
    </main>
  );
}
