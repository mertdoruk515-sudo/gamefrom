
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Package
} from 'lucide-react';

type CartItem = {
  id: string | number;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

type Product = {
  id: string;
  title: string;
  price: number;
  stock: number;
  reserved_stock: number;
  status: string;
  seller_id: string | null;
  image_url: string | null;
};

const CART_KEY = 'gamefrom-cart';

const money = (price: number) =>
  Number(price).toLocaleString('tr-TR', {
    style: 'currency',
    currency: 'TRY'
  });

function availableStock(p?: Product) {
  if (!p || p.status !== 'approved') return 0;

  return Math.max(
    0,
    Number(p.stock) - Number(p.reserved_stock || 0)
  );
}

function readCart(): CartItem[] {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(CART_KEY) || '[]'
    );

    if (!Array.isArray(parsed)) return [];

    const result = new Map<string, CartItem>();

    for (const item of parsed) {
      if (!item || !item.id) continue;

      const id = String(item.id);

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      ) continue;

      const quantity = Number(item.quantity);
      const price = Number(item.price);

      if (
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 100000 ||
        !Number.isFinite(price) ||
        price <= 0
      ) continue;

      const previous = result.get(id);

      result.set(id, {
        id,
        title: String(item.title || 'Oyun ürünü'),
        price,
        image: String(item.image || ''),
        quantity: Math.min(
          100000,
          quantity + (previous?.quantity || 0)
        )
      });
    }

    return Array.from(result.values());
  } catch {
    return [];
  }
}

async function fetchProducts(items: CartItem[]) {
  if (!supabase) {
    throw new Error('Veritabanı bağlantısı bulunamadı.');
  }

  if (!items.length) {
    return {} as Record<string, Product>;
  }

  const result: Record<string, Product> = {};

  for (let i = 0; i < items.length; i += 100) {
    const ids = items
      .slice(i, i + 100)
      .map(item => String(item.id));

    const { data, error } = await supabase
      .from('products')
      .select(
        'id,title,price,stock,reserved_stock,status,seller_id,image_url'
      )
      .in('id', ids)
      .eq('status', 'approved');

    if (error) throw error;

    for (const p of data || []) {
      result[String(p.id)] = p as Product;
    }
  }

  return result;
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<
    Record<string, Product>
  >({});

  const [loaded, setLoaded] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [uid, setUid] = useState('');

  const lock = useRef(false);
  const verifiedKey = useRef('');

  const itemKey = items
    .map(i => String(i.id))
    .sort()
    .join(',');

  useEffect(() => {
    function loadCart() {
      if (lock.current) return;
      setItems(readCart());
      setLoaded(true);
    }

    loadCart();

    window.addEventListener('storage', loadCart);
    window.addEventListener(
      'gamefrom-cart-updated',
      loadCart
    );

    return () => {
      window.removeEventListener('storage', loadCart);
      window.removeEventListener(
        'gamefrom-cart-updated',
        loadCart
      );
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUid(session?.user.id || '');
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    let active = true;
    let running = false;

    async function refresh(initial = false) {
      if (running || lock.current) return;

      running = true;

      if (initial) setChecking(true);

      try {
        const current = readCart();
        const result = await fetchProducts(current);

        if (!active || lock.current) return;

        verifiedKey.current = current
          .map(i => String(i.id))
          .sort()
          .join(',');

        setProducts(result);
        setError('');
      } catch {
        if (active) {
          verifiedKey.current = '';
          setError(
            'Güncel stok ve fiyat bilgileri alınamadı. Tekrar dene.'
          );
        }
      } finally {
        running = false;
        if (active) setChecking(false);
      }
    }

    void refresh(true);

    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 10000);

    const onFocus = () => void refresh();

    window.addEventListener('focus', onFocus);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [loaded, itemKey, version]);

  function saveCart(newItems: CartItem[]) {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify(newItems)
    );

    setItems(newItems);

    window.dispatchEvent(
      new Event('gamefrom-cart-updated')
    );
  }

  function changeQuantity(id: string | number, amount: number) {
    if (lock.current) return;

    const item = items.find(
      i => String(i.id) === String(id)
    );

    if (!item) return;

    const p = products[String(id)];
    const stock = availableStock(p);

    if (
      amount > 0 &&
      (
        checking ||
        !!error ||
        verifiedKey.current !== itemKey ||
        item.quantity + amount > stock ||
        (!!uid && p?.seller_id === uid)
      )
    ) {
      setMessage('Kullanılabilir stok yetersiz.');
      return;
    }

    setMessage('');

    saveCart(
      items.map(i =>
        String(i.id) === String(id)
          ? {
              ...i,
              quantity: Math.max(1, i.quantity + amount)
            }
          : i
      )
    );
  }

  function removeItem(id: string | number) {
    if (lock.current) return;

    saveCart(
      items.filter(i => String(i.id) !== String(id))
    );
  }

  function clearCart() {
    if (lock.current) return;

    if (window.confirm('Sepet tamamen temizlensin mi?')) {
      saveCart([]);
      setMessage('');
    }
  }

  function acceptPrices() {
    if (lock.current || checking || error) return;

    saveCart(
      items.map(item => {
        const p = products[String(item.id)];

        return p
          ? {
              ...item,
              title: p.title,
              price: Number(p.price),
              image: p.image_url || item.image
            }
          : item;
      })
    );

    setMessage('Güncel fiyatlar kabul edildi.');
  }

  async function createTestOrders() {
    if (
      lock.current ||
      !items.length ||
      !supabase ||
      checking ||
      error
    ) return;

    lock.current = true;
    setBusy(true);
    setMessage('');

    let completed = 0;

    try {
      const client = supabase;

      const { data, error: authError } =
        await client.auth.getUser();

      if (authError || !data.user) {
        throw new Error('Önce giriş yapmalısın.');
      }

      const userId = data.user.id;
      const snapshot = readCart();

      if (
        JSON.stringify(snapshot) !== JSON.stringify(items)
      ) {
        throw new Error(
          'Sepet değişti. Sayfayı yenileyip tekrar kontrol et.'
        );
      }

      const fresh = await fetchProducts(snapshot);

      setProducts(fresh);

      for (const item of snapshot) {
        const p = fresh[String(item.id)];

        if (!p || p.status !== 'approved') {
          throw new Error(
            `${item.title}: İlan artık satışta değil.`
          );
        }

        if (p.seller_id === userId) {
          throw new Error(
            'Kendi ilanını satın alamazsın.'
          );
        }

        if (availableStock(p) < item.quantity) {
          throw new Error(
            `${item.title}: Yetersiz stok.`
          );
        }

        if (Number(p.price) !== Number(item.price)) {
          throw new Error(
            'Ürün fiyatı değişti. Güncel fiyatları kabul et.'
          );
        }
      }

      const total = snapshot.reduce(
        (sum, item) =>
          sum + Number(fresh[String(item.id)].price)
          * item.quantity,
        0
      );

      if (
        !window.confirm(
          `${money(total)} tutarında test siparişi oluşturulsun mu? Gerçek ödeme alınmayacaktır.`
        )
      ) return;

      for (const item of snapshot) {
        const { error: orderError } =
          await client.rpc('create_order', {
            p_product_id: String(item.id),
            p_quantity: Number(item.quantity)
          });

        if (orderError) {
          throw new Error(orderError.message);
        }

        completed++;

        const current = readCart();

        saveCart(
          current.flatMap(i => {
            if (String(i.id) !== String(item.id)) {
              return [i];
            }

            const remaining =
              i.quantity - item.quantity;

            return remaining > 0
              ? [{ ...i, quantity: remaining }]
              : [];
          })
        );
      }

      setMessage(
        `${completed} ödenmemiş test siparişi oluşturuldu. Para çekilmedi.`
      );
    } catch (e) {
      const text =
        e && typeof e === 'object' && 'message' in e
          ? String(e.message)
          : 'İşlem tamamlanamadı.';

      setMessage(
        `${completed} sipariş oluşturuldu. ${text} Tekrar denemeden önce siparişlerini kontrol et.`
      );
    } finally {
      lock.current = false;
      setBusy(false);
      setItems(readCart());
      setVersion(v => v + 1);
    }
  }

  const ready =
    !checking &&
    !error &&
    verifiedKey.current === itemKey;

  const priceChanged = items.some(item => {
    const p = products[String(item.id)];

    return p && Number(p.price) !== Number(item.price);
  });

  const invalid = items.some(item => {
    const p = products[String(item.id)];

    return (
      !p ||
      availableStock(p) < item.quantity ||
      (!!uid && p.seller_id === uid)
    );
  });

  const total = items.reduce((sum, item) => {
    const p = products[String(item.id)];

    return sum +
      Number(p?.price ?? item.price) * item.quantity;
  }, 0);

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        Sepetin yükleniyor...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      <header className="bg-[#11111b] border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 h-20 flex items-center justify-between">

          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[145px] h-[50px] object-contain"
            />
          </Link>

          <Link
            href="/orders"
            className="flex items-center gap-2 rounded-xl bg-[#201d2c] px-4 py-3 text-sm font-bold"
          >
            <ShoppingBag size={18} />
            Siparişlerim
          </Link>

        </div>
      </header>

      <section className="max-w-[1400px] mx-auto px-5 py-10">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-purple-400"
        >
          <ArrowLeft size={16} />
          Alışverişe devam et
        </Link>

        <div className="mt-7 mb-8 flex flex-wrap justify-between items-center gap-4">

          <div>
            <p className="text-purple-400 text-xs font-bold tracking-[3px] mb-3">
              GAMEFROM ALIŞVERİŞ
            </p>

            <h1 className="text-4xl font-black flex items-center gap-4">
              <ShoppingCart
                size={35}
                className="text-purple-400"
              />
              Sepetim
            </h1>

            <p className="text-gray-400 mt-3">
              Oyun ürünlerini ve siparişlerini yönet.
            </p>
          </div>

          <button
            disabled={busy || checking}
            onClick={() => setVersion(v => v + 1)}
            className="flex items-center gap-2 bg-[#201d2c] border border-white/10 px-5 py-3 rounded-xl text-sm disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={checking ? 'animate-spin' : ''}
            />
            Stokları Yenile
          </button>

        </div>

        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center gap-3 text-sm text-amber-200">
          <ShieldCheck size={23} className="shrink-0" />
          Test aşaması: Gerçek ödeme alınmaz.
        </div>

        {message && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-purple-500/30 bg-purple-500/10 p-5"
          >
            <p>{message}</p>

            <Link
              href="/orders"
              className="inline-block mt-3 text-purple-300 text-sm font-bold"
            >
              Siparişlerimi Görüntüle →
            </Link>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300"
          >
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="bg-[#14131e] border border-white/10 rounded-3xl py-20 px-5 text-center">

            <div className="w-24 h-24 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-7">
              <ShoppingBag
                size={42}
                className="text-purple-400"
              />
            </div>

            <h2 className="text-2xl font-black">
              Sepetin şu anda boş
            </h2>

            <p className="text-gray-400 mt-3">
              Oyun dünyasını keşfet ve ürünleri sepetine ekle.
            </p>

            <Link
              href="/"
              className="inline-block mt-7 bg-purple-600 hover:bg-purple-500 px-8 py-4 rounded-xl font-bold"
            >
              Alışverişe Başla
            </Link>

          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_370px] gap-7">

            <div className="space-y-4">

              <div className="flex justify-between items-center gap-3 mb-5">
                <h2 className="font-bold text-lg">
                  Sepetindeki Ürünler
                  <span className="text-gray-500 text-sm ml-2">
                    ({count} adet)
                  </span>
                </h2>

                <button
                  disabled={busy}
                  onClick={clearCart}
                  className="text-red-400 text-sm disabled:opacity-50"
                >
                  Sepeti Temizle
                </button>
              </div>

              {priceChanged && ready && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
                  <p className="font-bold text-amber-300">
                    Sepetindeki bazı fiyatlar değişti.
                  </p>

                  <button
                    disabled={busy}
                    onClick={acceptPrices}
                    className="mt-3 bg-amber-600 rounded-xl px-4 py-3 text-sm font-bold"
                  >
                    Güncel Fiyatları Kabul Et
                  </button>
                </div>
              )}

              {items.map(item => {
                const p = products[String(item.id)];
                const stock = availableStock(p);
                const own = !!uid && p?.seller_id === uid;
                const unavailable = ready && !p;
                const insufficient =
                  ready && !!p && stock < item.quantity;

                const currentPrice =
                  Number(p?.price ?? item.price);

                const changed =
                  !!p && currentPrice !== Number(item.price);

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-[#14131e] border border-white/10 p-5"
                  >

                    <div className="flex flex-col sm:flex-row gap-5">

                      <Link
                        href={`/product/${item.id}`}
                        className="w-full sm:w-36 h-36 shrink-0 rounded-xl bg-[#201d2c] overflow-hidden"
                      >
                        {p?.image_url || item.image ? (
                          <img
                            src={p?.image_url || item.image}
                            alt={p?.title || item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package
                              size={35}
                              className="text-purple-400"
                            />
                          </div>
                        )}
                      </Link>

                      <div className="flex-1 min-w-0">

                        <Link
                          href={`/product/${item.id}`}
                          className="font-bold text-lg hover:text-purple-400 break-words"
                        >
                          {p?.title || item.title}
                        </Link>

                        <div className="mt-3 text-sm">

                          {!ready ? (
                            <span className="text-gray-400">
                              Stok bilgisi kontrol ediliyor...
                            </span>
                          ) : unavailable ? (
                            <span className="text-red-400">
                              Bu ilan artık satışta değil.
                            </span>
                          ) : own ? (
                            <span className="text-red-400">
                              Kendi ilanını satın alamazsın.
                            </span>
                          ) : stock === 0 ? (
                            <span className="text-red-400 font-bold">
                              Stok tükendi
                            </span>
                          ) : insufficient ? (
                            <span className="text-amber-400">
                              Yetersiz stok: {stock} adet kaldı.
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-emerald-400">
                              <CheckCircle2 size={16} />
                              {stock} adet kullanılabilir stok
                            </span>
                          )}

                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                          <div className="flex items-center rounded-xl border border-white/10 bg-[#201d2c]">

                            <button
                              disabled={busy || item.quantity <= 1}
                              onClick={() =>
                                changeQuantity(item.id, -1)
                              }
                              aria-label="Adedi azalt"
                              className="w-10 h-10 flex items-center justify-center disabled:opacity-30"
                            >
                              <Minus size={17} />
                            </button>

                            <span className="w-10 text-center font-bold">
                              {item.quantity}
                            </span>

                            <button
                              disabled={
                                busy ||
                                !ready ||
                                own ||
                                item.quantity >= stock
                              }
                              onClick={() =>
                                changeQuantity(item.id, 1)
                              }
                              aria-label="Adedi artır"
                              className="w-10 h-10 flex items-center justify-center disabled:opacity-30"
                            >
                              <Plus size={17} />
                            </button>

                          </div>

                          <div className="text-right">

                            {changed && (
                              <p className="text-gray-500 line-through text-sm">
                                {money(item.price * item.quantity)}
                              </p>
                            )}

                            <p className="text-purple-400 font-black text-xl">
                              {money(currentPrice * item.quantity)}
                            </p>

                            <p className="text-gray-500 text-xs mt-1">
                              Birim: {money(currentPrice)}
                            </p>

                          </div>

                        </div>

                      </div>

                      <button
                        disabled={busy}
                        onClick={() => removeItem(item.id)}
                        aria-label="Ürünü kaldır"
                        className="self-end sm:self-start w-10 h-10 shrink-0 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center disabled:opacity-50"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>

                    {(unavailable || insufficient || own) && (
                      <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
                        <AlertCircle size={18} className="shrink-0" />
                        {unavailable || own || stock === 0
                          ? 'Devam etmek için bu ürünü sepetten kaldır.'
                          : 'Ürün adedini mevcut stoka göre azalt.'}
                      </div>
                    )}

                  </article>
                );
              })}

            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-[#14131e] p-6 lg:sticky lg:top-6">

              <h2 className="text-xl font-black mb-6">
                Sipariş Özeti
              </h2>

              <div className="space-y-4 border-b border-white/10 pb-6">

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Ürün adedi
                  </span>
                  <span className="font-bold">{count}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Ara toplam
                  </span>
                  <span>{money(total)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Teslimat
                  </span>
                  <span className="text-emerald-400">
                    Dijital ürün
                  </span>
                </div>

              </div>

              <div className="flex justify-between items-center py-6">
                <span className="font-bold">
                  Toplam
                </span>

                <span className="text-purple-400 text-2xl font-black">
                  {money(total)}
                </span>
              </div>

              {!uid ? (
                <Link
                  href="/login"
                  className="block text-center w-full bg-purple-600 rounded-xl py-4 font-bold"
                >
                  Giriş Yap
                </Link>
              ) : (
                <button
                  disabled={
                    busy ||
                    !ready ||
                    invalid ||
                    priceChanged
                  }
                  onClick={() => void createTestOrders()}
                  className="w-full rounded-xl bg-purple-600 hover:bg-purple-500 py-4 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {busy
                    ? 'Sipariş oluşturuluyor...'
                    : checking
                    ? 'Stok kontrol ediliyor...'
                    : 'Test Siparişi Oluştur'}
                </button>
              )}

              {invalid && ready && (
                <p className="mt-3 text-xs text-red-400 text-center">
                  Sepetindeki stok veya ilan sorunlarını düzelt.
                </p>
              )}

              {priceChanged && ready && (
                <p className="mt-3 text-xs text-amber-400 text-center">
                  Devam etmek için güncel fiyatları kabul et.
                </p>
              )}

              <div className="mt-6 border-t border-white/10 pt-6 space-y-5">

                <div className="flex items-start gap-3">
                  <Clock
                    size={23}
                    className="text-purple-400 shrink-0"
                  />

                  <div>
                    <p className="text-sm font-bold">
                      10 dakika rezervasyon
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                      Onaylanmayan test siparişleri süre sonunda otomatik iptal edilir.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <RefreshCw
                    size={23}
                    className="text-purple-400 shrink-0"
                  />

                  <div>
                    <p className="text-sm font-bold">
                      Güncel stok kontrolü
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                      Stok ve fiyat bilgileri 10 saniyede bir kontrol edilir.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={23}
                    className="text-purple-400 shrink-0"
                  />

                  <div>
                    <p className="text-sm font-bold">
                      Test siparişi
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                      Gerçek para çekilmez. Sipariş için stok ayrılır. Nihai fiyat sunucuda hesaplanır.
                    </p>
                  </div>
                </div>

              </div>

            </aside>

          </div>
        )}

      </section>

      <footer className="mt-16 border-t border-white/10 py-8 text-center text-xs text-gray-600">
        © 2026 GameFrom. Tüm hakları saklıdır.
      </footer>

    </main>
  );
}
