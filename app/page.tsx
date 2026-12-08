
'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  UserRound,
  Gamepad2,
  ShieldCheck,
  Zap,
  ChevronRight,
  ArrowRight,
  Menu,
  X,
  Package,
  Coins,
  Gem,
  Monitor,
} from 'lucide-react';
import { supabase } from './lib/supabase';

type Product = {
  id: string | number;
  title: string;
  description?: string | null;
  category?: string | null;
  game?: string | null;
  price: number;
  stock?: number | null;
  image_url?: string | null;
  image_urls?: string[] | null;
  seller?: string | null;
  created_at?: string | null;
};

const categories = [
  { label: 'Tümü', value: '', icon: Package },
  { label: 'Oyun Parası', value: 'Oyun Parası', icon: Coins },
  { label: 'Oyun Hesapları', value: 'Oyun Hesapları', icon: UserRound },
  { label: 'Skin ve Item', value: 'Skin & Item', icon: Gem },
];

const popularGames = [
  { name: 'PUBG Mobile', symbol: '🎯', color: '#8d5b26' },
  { name: 'Valorant', symbol: '⚔️', color: '#862d46' },
  { name: 'CS2', symbol: '💥', color: '#886b36' },
  { name: 'Fortnite', symbol: '🌌', color: '#5142a3' },
  { name: 'Roblox', symbol: '🎮', color: '#444b59' },
  { name: 'Minecraft', symbol: '⛏️', color: '#386d45' },
  { name: 'League of Legends', symbol: '🛡️', color: '#345b83' },
  { name: 'Free Fire', symbol: '🔥', color: '#a54d30' },
];

export default function HomePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [user, setUser] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [productResult, userResult] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .eq('status', 'approved')
          .order('id', { ascending: false })
          .limit(12),
        supabase.auth.getUser(),
      ]);

      if (!active) return;

      if (!productResult.error) {
        setProducts((productResult.data || []) as Product[]);
      } else {
        console.error('İlanlar yüklenemedi:', productResult.error);
      }

      setUser(!!userResult.data.user);
      setLoading(false);
    }

    loadPage();

    return () => {
      active = false;
    };
  }, []);

  function goSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const params = new URLSearchParams();

    if (query.trim()) {
      params.set('q', query.trim());
    }

    router.push(`/search?${params.toString()}`);
  }

  function goCategory(category: string) {
    const params = new URLSearchParams();

    if (category) {
      params.set('category', category);
    }

    router.push(`/search?${params.toString()}`);
  }

  function goGame(game: string) {
    router.push(`/search?q=${encodeURIComponent(game)}`);
  }

  function getImage(product: Product) {
    return product.image_urls?.[0] || product.image_url || '';
  }

  function formatPrice(price: number) {
    return Number(price).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2,
    });
  }

  return (
    <main className="homePage">

      {/* HEADER */}
      <header className="mainHeader">
        <div className="headerInner">

          <Link href="/" className="brand">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
            />
          </Link>

          <nav className="desktopNav">
            <Link href="/">Ana Sayfa</Link>
            <button onClick={() => goCategory('Oyun Parası')}>
              Oyun Parası
            </button>
            <button onClick={() => goCategory('Oyun Hesapları')}>
              Oyun Hesapları
            </button>
            <button onClick={() => goCategory('Skin & Item')}>
              Skin & Item
            </button>
          </nav>

          <div className="headerActions">
            <Link href="/cart" className="cartButton">
              <ShoppingCart size={18} />
              <span>Sepetim</span>
            </Link>

            {user ? (
              <Link href="/profile" className="accountButton">
                <UserRound size={18} />
                <span>Hesabım</span>
              </Link>
            ) : (
              <>
                <Link href="/login" className="loginButton">
                  Giriş Yap
                </Link>
                <Link href="/register" className="registerButton">
                  Kayıt Ol
                </Link>
              </>
            )}
          </div>

          <button
            className="mobileMenuButton"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menüyü aç"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="mobileMenu">
            <Link href="/">Ana Sayfa</Link>
            <button onClick={() => goCategory('')}>Tümü</button>
            <button onClick={() => goCategory('Oyun Parası')}>Oyun Parası</button>
            <button onClick={() => goCategory('Oyun Hesapları')}>Oyun Hesapları</button>
            <button onClick={() => goCategory('Skin & Item')}>Skin ve Item</button>
            <Link href="/cart">Sepetim</Link>
            <Link href={user ? '/profile' : '/login'}>
              {user ? 'Hesabım' : 'Giriş Yap'}
            </Link>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="heroGlow" />

        <div className="heroContent">
          <div className="heroBadge">
            <span className="liveDot" />
            TÜRKİYE'NİN OYUN PAZARYERİ
          </div>

          <h1>
            Oyun dünyasında
            <br />
            aradığın her şey
            <br />
            <span>tek bir yerde.</span>
          </h1>

          <p>
            Oyun paraları, hesaplar, skinler ve dijital ürünler.
            Keşfet, karşılaştır ve GameFrom'da alışverişe başla.
          </p>

          <form className="heroSearch" onSubmit={goSearch}>
            <Search size={22} />

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Oyun, ürün veya ilan ara..."
            />

            <button type="submit">
              Ara <ArrowRight size={17} />
            </button>
          </form>

          <div className="heroSuggestions">
            <span>Popüler:</span>
            {['PUBG UC', 'Valorant VP', 'CS2 Skin', 'Oyun hesabı'].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setQuery(item);
                  router.push(`/search?q=${encodeURIComponent(item)}`);
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="heroStats">
            <div>
              <strong>7/24</strong>
              <span>Online pazaryeri</span>
            </div>
            <div>
              <strong>Kolay</strong>
              <span>İlan oluşturma</span>
            </div>
            <div>
              <strong>Hızlı</strong>
              <span>Ürün keşfi</span>
            </div>
          </div>
        </div>

        <div className="heroArtwork">
          <div className="artCircle circleOne" />
          <div className="artCircle circleTwo" />

          <div className="gameArtworkCard mainArtwork">
            <div className="artTop">
              <span>GAMEFROM</span>
              <span className="artOnline">● ONLINE</span>
            </div>
            <div className="artGamepad">
              <Gamepad2 size={108} strokeWidth={1.1} />
            </div>
            <div className="artBottom">
              <strong>GAME MARKETPLACE</strong>
              <span>OYUNUNU KEŞFET</span>
            </div>
          </div>

          <div className="floatingCard floatingTop">
            <Coins size={23} />
            <div>
              <strong>Oyun Paraları</strong>
              <span>Hızlı keşfet</span>
            </div>
          </div>

          <div className="floatingCard floatingBottom">
            <ShieldCheck size={23} />
            <div>
              <strong>GameFrom</strong>
              <span>Oyuncuların pazaryeri</span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY */}
      <section className="section categorySection">
        <div className="sectionHeading">
          <div>
            <span className="sectionEyebrow">ALIŞVERİŞE BAŞLA</span>
            <h2>Kategorileri keşfet</h2>
            <p>Aradığın dijital ürüne kolayca ulaş.</p>
          </div>
        </div>

        <div className="categoryGrid">
          {categories.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`categoryCard category${index}`}
                onClick={() => goCategory(item.value)}
              >
                <div className="categoryIcon">
                  <Icon size={27} />
                </div>

                <div>
                  <h3>{item.label}</h3>
                  <span>İlanları keşfet <ArrowRight size={14} /></span>
                </div>

                <ChevronRight className="categoryArrow" size={20} />
              </button>
            );
          })}
        </div>
      </section>

      {/* POPULAR GAMES */}
      <section className="section gamesSection">
        <div className="sectionHeading">
          <div>
            <span className="sectionEyebrow">OYUNUNU SEÇ</span>
            <h2>Popüler oyunlar</h2>
            <p>Favori oyununu seç, ilgili ilanları görüntüle.</p>
          </div>
        </div>

        <div className="gamesGrid">
          {popularGames.map((game) => (
            <button
              key={game.name}
              className="gameCard"
              onClick={() => goGame(game.name)}
            >
              <div
                className="gameImage"
                style={{ background: `linear-gradient(145deg, ${game.color}, #11111b)` }}
              >
                <span>{game.symbol}</span>
              </div>

              <div className="gameInfo">
                <strong>{game.name}</strong>
                <span>İlanları gör <ArrowRight size={13} /></span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="section productsSection">
        <div className="sectionHeading productHeading">
          <div>
            <span className="sectionEyebrow">GAMEFROM VİTRİNİ</span>
            <h2>Son eklenen ilanlar</h2>
            <p>Oyuncuların satışa sunduğu güncel ürünler.</p>
          </div>

          <button
            className="allProductsButton"
            onClick={() => goCategory('')}
          >
            Tüm ilanlar <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="loadingBox">İlanlar yükleniyor...</div>
        ) : products.length === 0 ? (
          <div className="emptyBox">
            <Gamepad2 size={44} />
            <h3>Henüz ilan bulunmuyor</h3>
            <p>Yeni ilanlar yayınlandığında burada görünecek.</p>
            <Link href="/sell">İlk ilanını oluştur <ArrowRight size={15} /></Link>
          </div>
        ) : (
          <div className="productsGrid">
            {products.map((product) => (
              <Link
                href={`/product/${product.id}`}
                className="productCard"
                key={product.id}
              >
                <div className="productImage">
                  {getImage(product) ? (
                    <img
                      src={getImage(product)}
                      alt={product.title}
                    />
                  ) : (
                    <div className="noImage">
                      <Gamepad2 size={42} />
                    </div>
                  )}

                  <span className="productBadge">GAMEFROM</span>
                </div>

                <div className="productInfo">
                  <span className="productGame">
                    {product.game || product.category || 'Dijital Ürün'}
                  </span>

                  <h3>{product.title}</h3>

                  <div className="productFooter">
                    <strong>{formatPrice(product.price)}</strong>
                    <span>İncele <ArrowRight size={14} /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* SELL BANNER */}
      <section className="sellBanner">
        <div>
          <span className="sectionEyebrow">GAMEFROM SATICI MERKEZİ</span>
          <h2>Sen de satışa başla.</h2>
          <p>İlanını oluştur, oyun topluluğuyla buluş.</p>
        </div>

        <Link href="/sell">
          Ücretsiz İlan Oluştur <ArrowRight size={17} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footerTop">
          <div className="footerBrand">
            <Link href="/">
              <img src="/gamefrom-logo.png" alt="GameFrom" />
            </Link>
            <p>Türkiye'nin oyun pazaryeri.</p>
          </div>

          <div className="footerLinks">
            <Link href="/terms">Kullanım Şartları</Link>
            <Link href="/privacy">Gizlilik Politikası</Link>
            <Link href="/kvkk">KVKK</Link>
            <Link href="/cookies">Çerez Politikası</Link>
          </div>
        </div>

        <div className="footerBottom">
          © {new Date().getFullYear()} GameFrom. Tüm hakları saklıdır.
        </div>
      </footer>

      <style jsx>{`
        .homePage {
          min-height: 100vh;
          background: #090910;
          color: #f7f5fc;
          overflow: hidden;
        }

        .mainHeader {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(12, 11, 19, .96);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255,255,255,.08);
        }

        .headerInner {
          max-width: 1400px;
          height: 76px;
          margin: auto;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .brand {
          display: flex;
          align-items: center;
          width: 145px;
          height: 52px;
          flex-shrink: 0;
          overflow: hidden;
        }

        .brand img {
          display: block;
          width: 145px;
          height: 45px;
          object-fit: contain;
          object-position: left center;
        }

        .desktopNav {
          display: flex;
          align-items: center;
          gap: 28px;
        }

        .desktopNav a,
        .desktopNav button {
          background: none;
          border: none;
          color: #aaa5b8;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }

        .desktopNav a:hover,
        .desktopNav button:hover {
          color: #bd91ff;
        }

        .headerActions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .cartButton,
        .accountButton,
        .loginButton,
        .registerButton {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 15px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }

        .cartButton {
          background: #191724;
          border: 1px solid #302a40;
          color: #eee9fa;
        }

        .accountButton,
        .loginButton {
          background: #191724;
          color: white;
        }

        .registerButton {
          background: #853cff;
          color: white;
        }

        .mobileMenuButton,
        .mobileMenu {
          display: none;
        }

        .hero {
          position: relative;
          min-height: 540px;
          max-width: 1400px;
          margin: auto;
          padding: 85px 55px 75px;
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          align-items: center;
          gap: 30px;
        }

        .heroGlow {
          position: absolute;
          right: 5%;
          top: 5%;
          width: 550px;
          height: 450px;
          background: radial-gradient(ellipse, rgba(119,55,209,.2), transparent 70%);
          pointer-events: none;
        }

        .heroContent {
          position: relative;
          z-index: 2;
        }

        .heroBadge {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          background: #191426;
          border: 1px solid #42305e;
          color: #c4a0ff;
          padding: 10px 14px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.5px;
          margin-bottom: 25px;
        }

        .liveDot {
          width: 7px;
          height: 7px;
          background: #a56aff;
          border-radius: 50%;
          box-shadow: 0 0 12px #a56aff;
        }

        .hero h1 {
          font-size: clamp(40px, 5vw, 67px);
          font-weight: 900;
          letter-spacing: -2.8px;
          line-height: 1.12;
          margin: 0;
        }

        .hero h1 span {
          color: #a66aff;
        }

        .heroContent > p {
          max-width: 540px;
          color: #aaa5b8;
          font-size: 15px;
          line-height: 1.8;
          margin: 23px 0;
        }

        .heroSearch {
          max-width: 590px;
          height: 65px;
          padding: 7px 8px 7px 18px;
          background: #171522;
          border: 1px solid #393047;
          border-radius: 13px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .heroSearch > svg {
          color: #a68bce;
          flex-shrink: 0;
        }

        .heroSearch input {
          min-width: 0;
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: white;
          font-size: 13px;
        }

        .heroSearch input::placeholder {
          color: #817b91;
        }

        .heroSearch button {
          display: flex;
          align-items: center;
          gap: 8px;
          border: none;
          background: #853cff;
          color: white;
          height: 48px;
          padding: 0 19px;
          border-radius: 9px;
          font-weight: 800;
          cursor: pointer;
        }

        .heroSuggestions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 15px;
        }

        .heroSuggestions > span {
          color: #827c91;
          font-size: 11px;
        }

        .heroSuggestions button {
          background: transparent;
          border: none;
          color: #b7aec8;
          font-size: 11px;
          cursor: pointer;
        }

        .heroSuggestions button:hover {
          color: #c59dff;
        }

        .heroStats {
          display: flex;
          gap: 45px;
          margin-top: 45px;
        }

        .heroStats div {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .heroStats strong {
          font-size: 19px;
          font-weight: 900;
        }

        .heroStats span {
          color: #858095;
          font-size: 11px;
        }

        .heroArtwork {
          position: relative;
          min-height: 390px;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .artCircle {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(166,106,255,.2);
        }

        .circleOne {
          width: 390px;
          height: 390px;
        }

        .circleTwo {
          width: 300px;
          height: 300px;
          border-style: dashed;
        }

        .gameArtworkCard {
          position: relative;
          z-index: 1;
          width: 300px;
          height: 330px;
          padding: 23px;
          border: 1px solid #65418d;
          border-radius: 22px;
          background: linear-gradient(145deg, #29203e, #11111d 75%);
          box-shadow: 0 25px 90px rgba(116,52,203,.2);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transform: rotate(-4deg);
        }

        .artTop {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .artOnline {
          color: #a7edba;
          font-size: 9px;
        }

        .artGamepad {
          height: 180px;
          display: grid;
          place-items: center;
          color: #c19aff;
          filter: drop-shadow(0 0 35px rgba(159,91,255,.5));
        }

        .artBottom {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .artBottom strong {
          font-size: 16px;
          letter-spacing: 2px;
        }

        .artBottom span {
          color: #9f83c4;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .floatingCard {
          position: absolute;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px;
          background: #1c1828;
          border: 1px solid #47365d;
          border-radius: 13px;
          box-shadow: 0 12px 35px rgba(0,0,0,.3);
        }

        .floatingCard > svg {
          color: #bc91ff;
        }

        .floatingCard div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .floatingCard strong {
          font-size: 11px;
        }

        .floatingCard span {
          color: #91889f;
          font-size: 10px;
        }

        .floatingTop {
          top: 35px;
          right: -5px;
        }

        .floatingBottom {
          bottom: 35px;
          left: -10px;
        }

        .section {
          max-width: 1300px;
          padding: 55px 30px;
          margin: auto;
        }

        .sectionHeading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 20px;
          margin-bottom: 27px;
        }

        .sectionEyebrow {
          display: block;
          color: #a77aff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
          margin-bottom: 10px;
        }

        .sectionHeading h2 {
          margin: 0;
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -.7px;
        }

        .sectionHeading p {
          margin: 9px 0 0;
          color: #898397;
          font-size: 13px;
        }

        .categoryGrid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
        }

        .categoryCard {
          min-height: 140px;
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 20px;
          border: 1px solid #30283d;
          border-radius: 15px;
          color: white;
          text-align: left;
          cursor: pointer;
          position: relative;
          background: linear-gradient(135deg, #1d1829, #11111b);
          transition: border .2s, transform .2s;
        }

        .categoryCard:hover {
          border-color: #8c52dc;
          transform: translateY(-4px);
        }

        .categoryIcon {
          width: 49px;
          height: 49px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #35224d;
          color: #c49cff;
          flex-shrink: 0;
        }

        .category1 .categoryIcon {
          background: #29213b;
          color: #a98aff;
        }

        .category2 .categoryIcon {
          background: #1d2d3e;
          color: #80b8ff;
        }

        .category3 .categoryIcon {
          background: #342535;
          color: #e2a4ff;
        }

        .categoryCard h3 {
          font-size: 13px;
          margin: 0 0 10px;
          font-weight: 800;
        }

        .categoryCard span {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #9b91aa;
          font-size: 10px;
        }

        .categoryArrow {
          margin-left: auto;
          color: #70677e;
        }

        .gamesGrid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 17px;
        }

        .gameCard {
          overflow: hidden;
          background: #14131e;
          border: 1px solid #2b2737;
          border-radius: 14px;
          padding: 0;
          text-align: left;
          cursor: pointer;
          transition: transform .2s, border .2s;
        }

        .gameCard:hover {
          transform: translateY(-4px);
          border-color: #8c52dc;
        }

        .gameImage {
          height: 130px;
          display: grid;
          place-items: center;
        }

        .gameImage span {
          font-size: 46px;
          filter: drop-shadow(0 5px 15px rgba(0,0,0,.3));
        }

        .gameInfo {
          padding: 15px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .gameInfo strong {
          font-size: 13px;
        }

        .gameInfo span {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #a887df;
          font-size: 10px;
        }

        .productHeading {
          align-items: end;
        }

        .allProductsButton {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          border: 1px solid #4a3564;
          color: #c5a1ff;
          padding: 12px 16px;
          border-radius: 9px;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
        }

        .productsGrid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .productCard {
          min-width: 0;
          overflow: hidden;
          text-decoration: none;
          color: white;
          background: #151420;
          border: 1px solid #2b2738;
          border-radius: 14px;
          transition: border .2s, transform .2s;
        }

        .productCard:hover {
          border-color: #8e55e5;
          transform: translateY(-4px);
        }

        .productImage {
          height: 185px;
          position: relative;
          background: #211c30;
          overflow: hidden;
        }

        .productImage img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .3s;
        }

        .productCard:hover .productImage img {
          transform: scale(1.05);
        }

        .noImage {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          color: #9870d3;
        }

        .productBadge {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 6px 9px;
          border-radius: 6px;
          background: rgba(104,52,170,.9);
          color: white;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: .5px;
        }

        .productInfo {
          padding: 15px;
        }

        .productGame {
          color: #b18bfa;
          font-size: 10px;
          font-weight: 700;
        }

        .productInfo h3 {
          font-size: 13px;
          line-height: 1.5;
          margin: 9px 0 18px;
          min-height: 39px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .productFooter {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 7px;
          border-top: 1px solid #302b3b;
          padding-top: 13px;
        }

        .productFooter strong {
          color: #c7a0ff;
          font-size: 15px;
          font-weight: 900;
        }

        .productFooter span {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #91889e;
          font-size: 10px;
        }

        .loadingBox,
        .emptyBox {
          text-align: center;
          background: #14131f;
          border: 1px solid #302a3d;
          border-radius: 17px;
          padding: 60px 20px;
          color: #a89dbb;
        }

        .emptyBox > svg {
          color: #a678ed;
          margin: auto auto 15px;
        }

        .emptyBox h3 {
          color: white;
          font-size: 18px;
        }

        .emptyBox p {
          color: #92899f;
          font-size: 12px;
        }

        .emptyBox a {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          padding: 12px 18px;
          background: #853cff;
          border-radius: 9px;
          color: white;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        .sellBanner {
          max-width: 1240px;
          margin: 40px auto 75px;
          padding: 35px 40px;
          border: 1px solid #523675;
          border-radius: 18px;
          background: linear-gradient(110deg, #271a3d, #15111f);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .sellBanner h2 {
          font-size: 27px;
          margin: 0;
        }

        .sellBanner p {
          color: #aaa0ba;
          font-size: 13px;
        }

        .sellBanner > a {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #853cff;
          padding: 15px 19px;
          color: white;
          border-radius: 10px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          white-space: nowrap;
        }

        .footer {
          border-top: 1px solid #292535;
          padding: 40px 30px 20px;
          max-width: 1300px;
          margin: auto;
        }

        .footerTop {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          padding-bottom: 30px;
        }

        .footerBrand img {
          width: 130px;
          height: 45px;
          object-fit: contain;
        }

        .footerBrand p {
          color: #8c8499;
          font-size: 11px;
        }

        .footerLinks {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
        }

        .footerLinks a {
          color: #aaa2b6;
          font-size: 11px;
          text-decoration: none;
        }

        .footerBottom {
          border-top: 1px solid #292535;
          padding-top: 20px;
          color: #706b7c;
          font-size: 10px;
        }

        @media (max-width: 1050px) {
          .desktopNav {
            gap: 14px;
          }

          .desktopNav a,
          .desktopNav button {
            font-size: 11px;
          }

          .hero {
            padding-left: 35px;
            padding-right: 35px;
          }

          .categoryGrid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 760px) {
          .headerInner {
            padding: 0 16px;
          }

          .desktopNav,
          .headerActions {
            display: none;
          }

          .mobileMenuButton {
            display: grid;
            place-items: center;
            width: 42px;
            height: 42px;
            border-radius: 9px;
            border: 1px solid #383044;
            background: #1b1725;
            color: white;
          }

          .mobileMenu {
            display: flex;
            flex-direction: column;
            padding: 15px 20px 20px;
            gap: 16px;
            border-top: 1px solid #30283c;
          }

          .mobileMenu a,
          .mobileMenu button {
            color: #d5cce5;
            background: transparent;
            border: none;
            text-align: left;
            text-decoration: none;
            font-size: 13px;
            cursor: pointer;
          }

          .hero {
            grid-template-columns: 1fr;
            padding: 65px 22px 35px;
          }

          .heroArtwork {
            min-height: 350px;
          }

          .hero h1 {
            font-size: clamp(38px, 10vw, 56px);
          }

          .section {
            padding: 38px 18px;
          }

          .gamesGrid,
          .productsGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .sellBanner {
            margin: 25px 18px 50px;
            padding: 25px;
            flex-direction: column;
            align-items: flex-start;
          }

          .footerTop {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 450px) {
          .heroSearch {
            height: 57px;
          }

          .heroSearch button {
            padding: 0 12px;
            font-size: 11px;
          }

          .heroStats {
            gap: 23px;
          }

          .heroStats strong {
            font-size: 16px;
          }

          .categoryGrid {
            grid-template-columns: 1fr 1fr;
            gap: 9px;
          }

          .categoryCard {
            min-height: 125px;
            padding: 12px;
            gap: 9px;
          }

          .categoryIcon {
            width: 36px;
            height: 36px;
          }

          .categoryIcon svg {
            width: 20px;
          }

          .categoryCard h3 {
            font-size: 11px;
          }

          .categoryArrow {
            display: none;
          }

          .productImage {
            height: 130px;
          }

          .productInfo {
            padding: 11px;
          }

          .productInfo h3 {
            font-size: 11px;
          }

          .productFooter strong {
            font-size: 12px;
          }

          .productFooter span {
            font-size: 9px;
          }

          .sectionHeading h2 {
            font-size: 23px;
          }

          .allProductsButton {
            padding: 10px;
            font-size: 10px;
          }

          .floatingTop {
            right: -5px;
          }

          .floatingBottom {
            left: -5px;
          }

          .gameArtworkCard {
            width: 260px;
          }
        }
      `}</style>
    </main>
  );
}
