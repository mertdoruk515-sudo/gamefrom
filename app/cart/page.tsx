
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type CartItem = {
  id: string | number;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

const CART_KEY = 'gamefrom-cart';

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  function saveCart(cart: CartItem[]) {
    setItems(cart);
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event('gamefrom-cart-updated'));
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      setItems(saved ? JSON.parse(saved) : []);
    } catch {
      setItems([]);
    }
    setLoaded(true);
  }, []);

  function changeQuantity(id: string | number, amount: number) {
    const updated = items
      .map((item) =>
        String(item.id) === String(id)
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item
      );

    saveCart(updated);
  }

  function removeItem(id: string | number) {
    saveCart(items.filter((item) => String(item.id) !== String(id)));
  }

  function clearCart() {
    saveCart([]);
  }

  const total = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  if (!loaded) {
    return <main className="cart-page">Sepet yükleniyor...</main>;
  }

  return (
    <main className="cart-page">
      <header className="header">
        <Link href="/" className="logo">
          <span className="logo-icon">GF</span>
          Game<span>From</span>
        </Link>
        <Link href="/" className="back-link">← Alışverişe devam et</Link>
      </header>

      <section className="content">
        <div className="heading">
          <span>GAMEFROM ALIŞVERİŞ</span>
          <h1>Sepetim <small>({items.reduce((s, i) => s + i.quantity, 0)} ürün)</small></h1>
          <p>Sepetine eklediğin oyun ürünlerini burada görebilirsin.</p>
        </div>

        {items.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🛒</div>
            <h2>Sepetin şu anda boş</h2>
            <p>Beğendiğin ilanları sepetine ekleyerek alışverişe başlayabilirsin.</p>
            <Link href="/" className="shop-button">İlanları keşfet →</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="items">
              {items.map((item) => (
                <article className="item" key={item.id}>
                  <div className="image">
                    {item.image ? (
                      <img src={item.image} alt={item.title} />
                    ) : (
                      <span>🎮</span>
                    )}
                  </div>

                  <div className="item-info">
                    <Link href={`/product/${item.id}`} className="item-title">
                      {item.title}
                    </Link>
                    <strong className="price">
                      {Number(item.price).toLocaleString('tr-TR')} ₺
                    </strong>

                    <div className="quantity">
                      <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                    </div>
                  </div>

                  <div className="item-actions">
                    <strong>
                      {(Number(item.price) * item.quantity).toLocaleString('tr-TR')} ₺
                    </strong>
                    <button className="remove" onClick={() => removeItem(item.id)}>
                      Sepetten kaldır
                    </button>
                  </div>
                </article>
              ))}

              <button className="clear" onClick={clearCart}>
                Sepeti tamamen temizle
              </button>
            </div>

            <aside className="summary">
              <h2>Sipariş özeti</h2>
              <div className="summary-row">
                <span>Ürün sayısı</span>
                <strong>{items.reduce((s, i) => s + i.quantity, 0)}</strong>
              </div>
              <div className="summary-row">
                <span>Ara toplam</span>
                <strong>{total.toLocaleString('tr-TR')} ₺</strong>
              </div>
              <div className="summary-total">
                <span>Toplam</span>
                <strong>{total.toLocaleString('tr-TR')} ₺</strong>
              </div>
              <button className="checkout" disabled>
                ÖDEME SİSTEMİ HENÜZ AKTİF DEĞİL
              </button>
              <p>Ödeme altyapısını bir sonraki aşamada güvenli şekilde bağlayacağız.</p>
            </aside>
          </div>
        )}
      </section>

      <style jsx>{`
        * { box-sizing: border-box; }
        .cart-page {
          min-height: 100vh;
          background: #090811;
          color: white;
          font-family: Arial, sans-serif;
        }
        .header {
          height: 76px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #100d19;
          border-bottom: 1px solid #30283c;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          color: white;
          text-decoration: none;
          font-size: 21px;
          font-weight: 900;
        }
        .logo > span:last-child { color: #bd83ff; }
        .logo-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: linear-gradient(135deg,#a855f7,#7628dc);
        }
        .back-link {
          color: #c69aff;
          text-decoration: none;
          font-size: 12px;
        }
        .content {
          max-width: 1150px;
          margin: auto;
          padding: 55px 25px;
        }
        .heading > span {
          color: #bd83ff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }
        .heading h1 { font-size: 34px; margin: 10px 0; }
        .heading h1 small { color: #a68dbf; font-size: 16px; }
        .heading p { color: #928ba0; font-size: 13px; }
        .empty {
          margin-top: 35px;
          padding: 65px 20px;
          border: 1px solid #33283f;
          border-radius: 17px;
          background: #15111f;
          text-align: center;
        }
        .empty-icon { font-size: 55px; }
        .empty h2 { font-size: 22px; }
        .empty p { color: #aaa1b8; font-size: 13px; }
        .shop-button {
          display: inline-block;
          margin-top: 17px;
          padding: 14px 22px;
          border-radius: 9px;
          background: linear-gradient(135deg,#a855f7,#7628dc);
          color: white;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
        }
        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 25px;
          margin-top: 35px;
          align-items: start;
        }
        .items { display: grid; gap: 14px; }
        .item {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 17px;
          border: 1px solid #33283f;
          border-radius: 13px;
          background: #15111f;
        }
        .image {
          width: 100px;
          height: 90px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          overflow: hidden;
          border-radius: 9px;
          background: #241832;
          font-size: 30px;
        }
        .image img { width: 100%; height: 100%; object-fit: cover; }
        .item-info { flex: 1; min-width: 0; }
        .item-title {
          display: block;
          color: white;
          font-size: 14px;
          font-weight: 800;
          text-decoration: none;
          margin-bottom: 9px;
        }
        .price { color: #c69aff; font-size: 13px; }
        .quantity {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-top: 12px;
        }
        .quantity button {
          width: 27px;
          height: 27px;
          border: 1px solid #70469a;
          border-radius: 6px;
          background: #21162e;
          color: white;
          cursor: pointer;
        }
        .quantity span { font-size: 12px; }
        .item-actions {
          display: grid;
          justify-items: end;
          gap: 13px;
          font-size: 13px;
        }
        .remove, .clear {
          border: 0;
          background: transparent;
          color: #e18b9a;
          font-size: 10px;
          cursor: pointer;
        }
        .clear { justify-self: end; margin-top: 5px; }
        .summary {
          padding: 23px;
          border: 1px solid #49345e;
          border-radius: 14px;
          background: #171221;
        }
        .summary h2 { font-size: 18px; margin: 0 0 22px; }
        .summary-row, .summary-total {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin: 17px 0;
          color: #aaa1b8;
          font-size: 12px;
        }
        .summary-row strong { color: white; }
        .summary-total {
          padding-top: 17px;
          border-top: 1px solid #40334f;
          color: white;
          font-size: 14px;
        }
        .summary-total strong { color: #d0a6ff; font-size: 19px; }
        .checkout {
          width: 100%;
          padding: 14px 10px;
          border: 1px solid #55465e;
          border-radius: 9px;
          background: #393044;
          color: #c7bdcf;
          font-size: 10px;
          font-weight: 900;
          cursor: not-allowed;
        }
        .summary p { color: #8e879b; font-size: 10px; line-height: 1.6; }
        @media(max-width:800px) {
          .cart-layout { grid-template-columns: 1fr; }
        }
        @media(max-width:480px) {
          .content { padding: 35px 15px; }
          .item { gap: 10px; padding: 11px; }
          .image { width: 72px; height: 75px; }
          .item-actions { font-size: 11px; }
          .item-title { font-size: 12px; }
        }
      `}</style>
    </main>
  );
}
