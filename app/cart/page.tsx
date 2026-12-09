
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useRef } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, ShieldCheck, ShoppingBag } from 'lucide-react';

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
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const lock = useRef(false);

  async function createTestOrders() {
    if (lock.current || !items.length || !supabase) return;
    lock.current = true;
    setBusy(true);
    setMessage('');
    let remaining = [...items];
    let completed = 0;
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw new Error('Önce giriş yapmalısın.');
      for (const item of items) {
        if (!Number.isSafeInteger(Number(item.quantity)) || Number(item.quantity) < 1) throw new Error('Geçersiz ürün adedi.');
        const { error: orderError } = await supabase.rpc('create_order', {
          p_product_id: String(item.id), p_quantity: Number(item.quantity)
        });
        if (orderError) throw new Error(orderError.message);
        completed++;
        remaining = remaining.filter(i => i.id !== item.id);
        saveCart(remaining);
      }
      setMessage(`${completed} ödenmemiş test siparişi oluşturuldu. Para çekilmedi.`);
    } catch (e) {
      setMessage(`${completed} sipariş oluşturuldu. ${e instanceof Error ? e.message : 'İşlem tamamlanamadı.'} Tekrar denemeden önce sipariş kayıtlarını kontrol et.`);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    function loadCart() {
      try {
        const saved = localStorage.getItem(CART_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        setItems(Array.isArray(parsed) ? parsed : []);
      } catch {
        setItems([]);
      }
      setLoaded(true);
    }

    loadCart();

    window.addEventListener('storage', loadCart);
    window.addEventListener('gamefrom-cart-updated', loadCart);

    return () => {
      window.removeEventListener('storage', loadCart);
      window.removeEventListener('gamefrom-cart-updated', loadCart);
    };
  }, []);

  function saveCart(newItems: CartItem[]) {
    setItems(newItems);
    localStorage.setItem(CART_KEY, JSON.stringify(newItems));
    window.dispatchEvent(new Event('gamefrom-cart-updated'));
  }

  function changeQuantity(id: string | number, amount: number) {
    const updated = items.map(item =>
      item.id === id
        ? { ...item, quantity: Math.max(1, Number(item.quantity) + amount) }
        : item
    );
    if (!lock.current) saveCart(updated);
  }

  function removeItem(id: string | number) {
    if (!lock.current) saveCart(items.filter(item => item.id !== id));
  }

  function clearCart() {
    if (!lock.current) saveCart([]);
  }

  const total = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const itemCount = items.reduce(
    (sum, item) => sum + Number(item.quantity),
    0
  );

  const formatPrice = (price: number) =>
    price.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2,
    });

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        Sepetin yükleniyor...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      {/* HEADER */}
      <header className="bg-[#11111b] border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 h-20 flex items-center justify-between">

          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[155px] h-auto"
            />
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-300 hover:text-purple-400"
          >
            <ArrowLeft size={17} />
            Alışverişe Devam Et
          </Link>

        </div>
      </header>

      {/* CONTENT */}
      <div className="max-w-[1400px] mx-auto px-5 py-10">

        <div className="mb-9">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-xl bg-purple-600/15 flex items-center justify-center text-purple-400">
              <ShoppingCart size={23} />
            </div>

            <span className="text-purple-400 text-xs font-bold tracking-[3px]">
              GAMEFROM ALIŞVERİŞ
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-black">
            Sepetim
          </h1>

          <p className="text-gray-400 mt-2">
            Seçtiğin oyun ürünlerini burada görüntüleyebilirsin.
          </p>
        </div>

        {message && <p role="status" className="mb-6 rounded-xl border border-purple-500/30 p-4 text-purple-200">{message}</p>}
        {items.length === 0 ? (

          /* EMPTY CART */
          <div className="bg-[#14131e] border border-white/10 rounded-3xl py-20 px-5 text-center">

            <div className="w-24 h-24 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-7">
              <ShoppingBag size={42} className="text-purple-400" />
            </div>

            <h2 className="text-2xl font-black mb-3">
              Sepetin şu anda boş
            </h2>

            <p className="text-gray-400 max-w-md mx-auto mb-8">
              Henüz sepetine ürün eklemedin. Oyun dünyasını keşfet ve
              beğendiğin ürünleri sepetine ekle.
            </p>

            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-8 py-4 rounded-xl font-bold transition"
            >
              <ShoppingBag size={19} />
              Alışverişe Başla
            </Link>

          </div>

        ) : (

          <div className="grid lg:grid-cols-[1fr_370px] gap-7">

            {/* PRODUCT LIST */}
            <section className="space-y-4">

              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-lg">
                  Sepetindeki Ürünler
                  <span className="text-gray-500 text-sm ml-2">
                    ({itemCount} ürün)
                  </span>
                </h2>

                <button
                  disabled={busy}
                  onClick={clearCart}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Sepeti Temizle
                </button>
              </div>

              {items.map(item => (

                <article
                  key={item.id}
                  className="bg-[#14131e] border border-white/10 hover:border-purple-500/30 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row gap-5 transition"
                >

                  <div className="w-full sm:w-36 h-36 shrink-0 rounded-xl overflow-hidden bg-[#201c2c]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-purple-400">
                        <ShoppingBag size={35} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">

                    <div>
                      <h3 className="font-bold text-lg break-words">
                        {item.title}
                      </h3>

                      <p className="text-gray-500 text-xs mt-2">
                        GameFrom oyun pazaryeri
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 mt-5">

                      {/* QUANTITY */}
                      <div className="flex items-center bg-[#201d2c] border border-white/10 rounded-xl">

                        <button
                          disabled={busy}
                          onClick={() => changeQuantity(item.id, -1)}
                          className="w-10 h-10 flex items-center justify-center hover:text-purple-400"
                          aria-label="Adedi azalt"
                        >
                          <Minus size={15} />
                        </button>

                        <span className="w-9 text-center font-bold">
                          {item.quantity}
                        </span>

                        <button
                          disabled={busy}
                          onClick={() => changeQuantity(item.id, 1)}
                          className="w-10 h-10 flex items-center justify-center hover:text-purple-400"
                          aria-label="Adedi artır"
                        >
                          <Plus size={15} />
                        </button>

                      </div>

                      <div className="text-right">
                        <p className="text-purple-400 font-black text-xl">
                          {formatPrice(Number(item.price) * Number(item.quantity))}
                        </p>
                        <p className="text-gray-500 text-xs">
                          Birim: {formatPrice(Number(item.price))}
                        </p>
                      </div>

                    </div>

                  </div>

                  <button
                    disabled={busy}
                    onClick={() => removeItem(item.id)}
                    className="self-end sm:self-start w-10 h-10 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center"
                    aria-label="Ürünü sepetten kaldır"
                  >
                    <Trash2 size={18} />
                  </button>

                </article>

              ))}

              <Link
                href="/"
                className="inline-flex items-center gap-2 text-gray-400 hover:text-purple-400 text-sm mt-4"
              >
                <ArrowLeft size={16} />
                Alışverişe devam et
              </Link>

            </section>

            {/* SUMMARY */}
            <aside className="h-fit bg-[#14131e] border border-white/10 rounded-2xl p-6 lg:sticky lg:top-6">

              <h2 className="text-xl font-black mb-6">
                Sipariş Özeti
              </h2>

              <div className="space-y-4 border-b border-white/10 pb-6">

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Ürün adedi</span>
                  <span className="font-bold">{itemCount}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Ara toplam</span>
                  <span>{formatPrice(total)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Teslimat</span>
                  <span className="text-green-400">Dijital ürün</span>
                </div>

              </div>

              <div className="flex justify-between items-center py-6">
                <span className="font-bold">Toplam</span>
                <span className="text-purple-400 text-2xl font-black">
                  {formatPrice(total)}
                </span>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={createTestOrders}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 py-4 rounded-xl font-bold"
              >
                {busy ? 'Sipariş oluşturuluyor...' : 'Test Siparişi Oluştur'}
              </button>

              <p className="text-gray-500 text-xs text-center mt-3">
                Test modu: ödeme alınmaz, stok düşmez. Sepet tutarı tahminidir; güncel fiyat sunucuda hesaplanır.
              </p>

              <div className="mt-7 pt-6 border-t border-white/10 space-y-4">

                <div className="flex gap-3 items-center">
                  <ShieldCheck className="text-purple-400" size={22} />
                  <div>
                    <p className="text-sm font-bold">Güvenli alışveriş hedefi</p>
                    <p className="text-gray-500 text-xs">Hesap güvenliğini önemsiyoruz.</p>
                  </div>
                </div>

                <div className="flex gap-3 items-center">
                  <ShoppingBag className="text-purple-400" size={22} />
                  <div>
                    <p className="text-sm font-bold">Dijital ürün pazaryeri</p>
                    <p className="text-gray-500 text-xs">Oyun ürünlerini tek yerde keşfet.</p>
                  </div>
                </div>

              </div>

            </aside>

          </div>

        )}

      </div>

      <footer className="border-t border-white/10 mt-16 py-8 text-center text-xs text-gray-600">
        © 2026 GameFrom. Tüm hakları saklıdır.
      </footer>

    </main>
  );
}
