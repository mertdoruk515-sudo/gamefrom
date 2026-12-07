
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

type Product = {
  id: string | number;
  title: string;
  description?: string | null;
  category?: string | null;
  price: number | string;
  image_url?: string | null;
  image_urls?: string[] | null;
  created_at?: string;
};

type CartItem = {
  id: string | number;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

const CART_KEY = 'gamefrom-cart';

const categories = [
  'Tümü',
  'Oyun Parası',
  'Oyun Hesapları',
  'Skin ve Item',
];

function getProductImage(product: Product) {
  return product.image_urls?.[0] || product.image_url || '';
}

function readCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('Tümü');
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProducts();

    const updateCartCount = () => {
      const cart = readCart();
      setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
    };

    updateCartCount();

    window.addEventListener('storage', updateCartCount);
    window.addEventListener('gamefrom-cart-updated', updateCartCount);

    return () => {
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('gamefrom-cart-updated', updateCartCount);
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

  function addToCart(product: Product) {
    const cart = readCart();
    const existing = cart.find(
      (item) => String(item.id) === String(product.id)
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: Number(product.price),
        image: getProductImage(product),
        quantity: 1,
      });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
    window.dispatchEvent(new Event('gamefrom-cart-updated'));

    setMessage(`${product.title} sepete eklendi!`);
    window.setTimeout(() => setMessage(''), 2500);
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === 'Tümü' || product.category === category;

      const searchText = search.toLocaleLowerCase('tr');
      const matchesSearch =
        product.title.toLocaleLowerCase('tr').includes(searchText) ||
        (product.description || '').toLocaleLowerCase('tr').includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  return (
    <main className="home">
      <header className="header">
        <Link href="/" className="logo">
          <span className="logo-icon">GF</span>
          <span>Game<span className="purple">From</span></span>
        </Link>

        <div className="search-box">
          <span>⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Oyun, ürün veya ilan ara..."
          />
        </div>

        <nav className="nav">
          <Link href="/cart" className="cart-link">
            🛒 Sepetim
            <span className="cart-count">{cartCount}</span>
          </Link>
          <Link href="/sell" className="sell-link">+ İlan Oluştur</Link>
          <Link href="/profile" className="account-link">Hesabım</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">TÜRKİYE'NİN OYUN PAZARYERİ</span>
          <h1>
            Oyun dünyasının
            <br />
            <span>yeni pazarı.</span>
          </h1>
          <p>
            Oyun hesapları, oyun paraları, skinler ve çok daha fazlası
            GameFrom'da seni bekliyor.
          </p>
          <div className="hero-buttons">
            <a href="#ilanlar" className="primary-button">İlanları keşfet →</a>
            <Link href="/sell" className="secondary-button">İlanını oluştur</Link>
          </div>
        </div>
        <div className="hero-decoration">
          <div className="glow-circle" />
          <div className="game-symbol">GF</div>
          <span className="floating-tag tag-one">OYUN HESAPLARI</span>
          <span className="floating-tag tag-two">SKIN & ITEM</span>
          <span className="floating-tag tag-three">OYUN PARASI</span>
        </div>
      </section>

      <section className="benefits">
        <div><span>✦</span><strong>Oyun ürünleri</strong><small>Birçok kategori</small></div>
        <div><span>◇</span><strong>Kolay alışveriş</strong><small>Pratik kullanım</small></div>
        <div><span>⚡</span><strong>Satıcı ol</strong><small>Kendi ilanını oluştur</small></div>
      </section>

      <section className="products-section" id="ilanlar">
        <div className="section-heading">
          <div>
            <span className="section-tag">GAMEFROM PAZARI</span>
            <h2>Öne çıkan ilanlar</h2>
            <p>Oyun dünyasından ürünleri keşfet.</p>
          </div>
          <span className="product-total">{filteredProducts.length} ilan</span>
        </div>

        <div className="categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? 'category active' : 'category'}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {message && <div className="toast">✓ {message}</div>}

        {loading ? (
          <div className="empty-state">İlanlar yükleniyor...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎮</div>
            <h3>Henüz ilan bulunamadı</h3>
            <p>Aramana uygun ilan yok veya henüz yayınlanmış ilan eklenmemiş.</p>
            <Link href="/sell" className="primary-button">İlk ilanı oluştur</Link>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const image = getProductImage(product);

              return (
                <article className="product-card" key={product.id}>
                  <Link
                    href={`/product/${product.id}`}
                    className="product-image-link"
                  >
                    <div className="product-image">
                      {image ? (
                        <img src={image} alt={product.title} />
                      ) : (
                        <div className="no-image">🎮</div>
                      )}
                      <span className="product-category">
                        {product.category || 'Oyun ürünü'}
                      </span>
                    </div>
                  </Link>

                  <div className="product-info">
                    <Link
                      href={`/product/${product.id}`}
                      className="product-title"
                    >
                      {product.title}
                    </Link>

                    <p className="product-description">
                      {product.description || 'Bu ilan için açıklama eklenmemiş.'}
                    </p>

                    <div className="product-bottom">
                      <div className="price">
                        <strong>
                          {Number(product.price).toLocaleString('tr-TR')} ₺
                        </strong>
                      </div>

                      <button
                        className="add-cart"
                        onClick={() => addToCart(product)}
                      >
                        + Sepete Ekle
                      </button>
                    </div>

                    <Link
                      href={`/product/${product.id}`}
                      className="detail-link"
                    >
                      İlan detaylarını gör →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <Link href="/" className="logo">
            <span className="logo-icon">GF</span>
            <span>Game<span className="purple">From</span></span>
          </Link>
          <p>Türkiye'nin oyun pazaryeri.</p>
        </div>

        <div className="footer-links">
          <Link href="/privacy">Gizlilik</Link>
          <Link href="/kvkk">KVKK</Link>
          <Link href="/terms">Kullanım Şartları</Link>
          <Link href="/cookies">Çerez Politikası</Link>
        </div>

        <small>© 2026 GameFrom. Tüm hakları saklıdır.</small>
      </footer>

      <style jsx>{`
        * { box-sizing: border-box; }
        .home {
          min-height: 100vh;
          background: #090811;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }
        .header {
          min-height: 82px;
          padding: 15px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          background: #100d1b;
          border-bottom: 1px solid #292137;
          position: sticky;
          top: 0;
          z-index: 20;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          color: white;
          text-decoration: none;
          font-size: 23px;
          font-weight: 900;
          white-space: nowrap;
        }
        .logo-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: linear-gradient(135deg,#b15cff,#7026d9);
          box-shadow: 0 0 20px #8e42d955;
          font-size: 15px;
        }
        .purple { color: #bd83ff; }
        .search-box {
          max-width: 440px;
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 15px;
          height: 43px;
          border: 1px solid #393047;
          border-radius: 10px;
          background: #090811;
          color: #bd83ff;
        }
        .search-box span { font-size: 23px; }
        .search-box input {
          width: 100%;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
          font-size: 13px;
        }
        .nav { display: flex; align-items: center; gap: 13px; }
        .nav a {
          text-decoration: none;
          color: #e8e1f2;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }
        .cart-link {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 11px 13px;
          border: 1px solid #443453;
          border-radius: 9px;
          background: #1a1425;
        }
        .cart-count {
          min-width: 20px;
          height: 20px;
          padding: 0 5px;
          display: grid;
          place-items: center;
          border-radius: 20px;
          background: #a855f7;
          color: white;
          font-size: 11px;
        }
        .sell-link {
          padding: 13px 16px;
          border-radius: 9px;
          background: linear-gradient(135deg,#a855f7,#7628dc);
          color: white !important;
        }
        .account-link { padding: 10px 4px; }
        .hero {
          min-height: 440px;
          padding: 70px 9%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 35px;
          overflow: hidden;
          position: relative;
          background:
            radial-gradient(ellipse at 80% 50%,#6429a455,transparent 38%),
            linear-gradient(110deg,#171024,#0d0a18 65%,#1a1029);
          border-bottom: 1px solid #30213f;
        }
        .hero-content { position: relative; z-index: 2; max-width: 600px; }
        .hero-tag, .section-tag {
          color: #c18aff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }
        .hero h1 {
          margin: 18px 0;
          font-size: clamp(42px,5vw,66px);
          line-height: 1.06;
          letter-spacing: -2px;
        }
        .hero h1 span { color: #b77aff; }
        .hero p {
          max-width: 500px;
          color: #bcb3ca;
          font-size: 15px;
          line-height: 1.8;
        }
        .hero-buttons { display: flex; gap: 12px; margin-top: 28px; flex-wrap: wrap; }
        .primary-button, .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 14px 20px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }
        .primary-button {
          color: white;
          background: linear-gradient(135deg,#a855f7,#7628dc);
          border: 1px solid #bd85ff;
        }
        .secondary-button {
          color: #d8baff;
          border: 1px solid #8050ad;
          background: #1a1327;
        }
        .hero-decoration {
          width: 340px;
          height: 280px;
          position: relative;
          display: grid;
          place-items: center;
        }
        .glow-circle {
          position: absolute;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          background: #9b4de7;
          filter: blur(95px);
          opacity: .32;
        }
        .game-symbol {
          width: 190px;
          height: 190px;
          display: grid;
          place-items: center;
          border: 1px solid #c28aff88;
          border-radius: 42px;
          background: linear-gradient(145deg,#392052,#130e20);
          box-shadow: 0 20px 70px #0009, inset 0 0 45px #a855f722;
          color: #d5b4ff;
          font-size: 70px;
          font-weight: 900;
          transform: rotate(-8deg);
        }
        .floating-tag {
          position: absolute;
          padding: 10px 13px;
          border: 1px solid #744d99;
          border-radius: 8px;
          background: #171021;
          color: #e4cfff;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
          box-shadow: 0 8px 25px #0007;
        }
        .tag-one { top: 22px; left: -5px; }
        .tag-two { right: -10px; top: 75px; }
        .tag-three { bottom: 25px; left: 5px; }
        .benefits {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 15px;
          padding: 25px 9%;
          background: #100d19;
          border-bottom: 1px solid #292137;
        }
        .benefits div { display: grid; grid-template-columns: 40px 1fr; align-items: center; }
        .benefits div > span {
          grid-row: span 2;
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          color: #c18aff;
          background: #a855f722;
        }
        .benefits strong { font-size: 12px; }
        .benefits small { margin-top: 4px; color: #8e879b; font-size: 10px; }
        .products-section { padding: 65px 7%; max-width: 1500px; margin: auto; }
        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 15px;
        }
        .section-heading h2 { margin: 10px 0 7px; font-size: 30px; }
        .section-heading p { margin: 0; color: #928ba0; font-size: 13px; }
        .product-total { color: #bda0dc; font-size: 12px; }
        .categories { display: flex; gap: 10px; flex-wrap: wrap; margin: 30px 0; }
        .category {
          padding: 11px 17px;
          border: 1px solid #393047;
          border-radius: 30px;
          background: #15111f;
          color: #bcb4c9;
          font-size: 11px;
          cursor: pointer;
        }
        .category.active {
          color: white;
          border-color: #a855f7;
          background: #6325a044;
        }
        .product-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 20px;
        }
        .product-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #30283c;
          border-radius: 14px;
          background: #15111f;
          transition: .2s;
        }
        .product-card:hover {
          transform: translateY(-4px);
          border-color: #8952b5;
          box-shadow: 0 12px 35px #0005;
        }
        .product-image-link { display: block; text-decoration: none; }
        .product-image {
          height: 190px;
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg,#2b1a3b,#11101a);
        }
        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .3s;
        }
        .product-card:hover .product-image img { transform: scale(1.04); }
        .no-image { height: 100%; display: grid; place-items: center; font-size: 55px; }
        .product-category {
          position: absolute;
          bottom: 10px;
          left: 10px;
          padding: 7px 9px;
          border: 1px solid #ffffff25;
          border-radius: 6px;
          background: #100d1ddd;
          color: #d8baff;
          font-size: 9px;
        }
        .product-info { padding: 15px; }
        .product-title {
          display: block;
          overflow: hidden;
          color: #fff;
          font-size: 14px;
          font-weight: 800;
          text-decoration: none;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .product-description {
          height: 34px;
          overflow: hidden;
          color: #91899e;
          font-size: 10px;
          line-height: 1.6;
          margin: 9px 0 14px;
        }
        .product-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .price strong { color: #d0a6ff; font-size: 17px; }
        .add-cart {
          padding: 10px 11px;
          border: 1px solid #a855f7;
          border-radius: 8px;
          background: #792cbd;
          color: white;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
        }
        .add-cart:hover { background: #9344d7; }
        .detail-link {
          display: inline-block;
          margin-top: 13px;
          color: #b88ae6;
          font-size: 10px;
          text-decoration: none;
        }
        .empty-state {
          padding: 65px 20px;
          border: 1px dashed #493957;
          border-radius: 15px;
          text-align: center;
          color: #aaa1b8;
          font-size: 13px;
        }
        .empty-icon { font-size: 38px; }
        .empty-state h3 { color: white; }
        .empty-state .primary-button { margin-top: 18px; }
        .toast {
          position: fixed;
          z-index: 50;
          right: 25px;
          bottom: 25px;
          padding: 15px 20px;
          border: 1px solid #8f50c5;
          border-radius: 10px;
          background: #21152f;
          color: #e5caff;
          box-shadow: 0 10px 35px #0008;
          font-size: 12px;
        }
        .footer {
          padding: 35px 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          border-top: 1px solid #30283c;
          background: #100d19;
        }
        .footer-brand p { color: #898195; font-size: 11px; }
        .footer-links { display: flex; flex-wrap: wrap; gap: 17px; }
        .footer-links a { color: #aaa1b8; font-size: 10px; text-decoration: none; }
        .footer > small { color: #777083; font-size: 10px; }
        @media(max-width:1050px) {
          .product-grid { grid-template-columns: repeat(3,minmax(0,1fr)); }
          .header { flex-wrap: wrap; }
          .search-box { order: 3; max-width: none; flex-basis: 100%; }
        }
        @media(max-width:700px) {
          .hero { padding: 55px 7%; }
          .hero-decoration { display: none; }
          .benefits { padding: 20px 6%; }
          .product-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
          .products-section { padding: 45px 5%; }
          .product-image { height: 145px; }
          .product-info { padding: 11px; }
          .product-bottom { align-items: flex-start; flex-direction: column; }
          .add-cart { width: 100%; }
          .nav { width: 100%; justify-content: space-between; }
        }
        @media(max-width:420px) {
          .product-grid { grid-template-columns: 1fr; }
          .product-image { height: 200px; }
          .benefits { grid-template-columns: 1fr; }
          .section-heading h2 { font-size: 24px; }
        }
      `}</style>
    </main>
  );
}
