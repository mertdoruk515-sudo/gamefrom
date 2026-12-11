
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  ShoppingBag,
  Package,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ShoppingCart
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Order = {
  id: string;
  buyer_id: string | null;
  seller_id: string | null;
  product_id: string | null;
  quantity: number;
  total_price: number;
  commission_amount: number | null;
  seller_earnings: number | null;
  payment_status: string;
  delivery_status: string;
  status: string;
  created_at: string | null;
  expires_at: string | null;
  is_test: boolean;
  test_payment_confirmed_at: string | null;
};

type OrderAction =
  | 'cancel_order'
  | 'deliver_test_order'
  | 'complete_test_order';

const money = (n: number | null) =>
  n === null
    ? '—'
    : Number(n).toLocaleString('tr-TR', {
        style: 'currency',
        currency: 'TRY'
      });

const labels: Record<string, string> = {
  pending: 'Bekliyor',
  unpaid: 'Ödenmedi',
  waiting: 'Teslimat bekliyor',
  paid: 'Ödendi',
  delivered: 'Teslim edildi',
  completed: 'Tamamlandı',
  cancelled: 'İptal edildi'
};

const detail = (e: unknown) =>
  e && typeof e === 'object' && 'message' in e
    ? String(e.message)
    : 'İşlem başarısız.';

function Countdown({
  expiresAt,
  now
}: {
  expiresAt: string;
  now: number;
}) {
  const deadline = new Date(expiresAt).getTime();

  if (!Number.isFinite(deadline)) return null;

  const remaining = Math.max(
    0,
    Math.ceil((deadline - now) / 1000)
  );

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  const formatted =
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds).padStart(2, '0');

  const percentage = Math.min(
    100,
    Math.max(0, (remaining / 600) * 100)
  );

  const urgent = remaining <= 120;

  return (
    <div
      className={`mt-5 rounded-2xl border p-5 ${
        urgent
          ? 'border-red-500/30 bg-red-500/10'
          : 'border-amber-500/30 bg-amber-500/10'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Clock
            size={25}
            className={
              urgent ? 'text-red-400' : 'text-amber-400'
            }
          />

          <div>
            <p className="font-bold">
              {remaining === 0
                ? 'Sipariş süresi doldu'
                : 'Ödeme onayı bekleniyor'}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {remaining === 0
                ? 'Otomatik iptal işlemi bekleniyor.'
                : 'Ödeme onayı için kalan süre'}
            </p>
          </div>
        </div>

        <span
          className={`text-3xl font-black tabular-nums ${
            urgent ? 'text-red-400' : 'text-amber-400'
          }`}
        >
          {formatted}
        </span>
      </div>

      <div
        className="mt-4 h-2 rounded-full bg-black/40 overflow-hidden"
        role="progressbar"
        aria-label="Kalan sipariş süresi"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percentage)}
      >
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            urgent ? 'bg-red-500' : 'bg-amber-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-3 text-xs text-gray-400">
        Süre dolduğunda onaylanmamış test siparişi
        otomatik iptal edilir ve ayrılan stok geri açılır.
      </p>
    </div>
  );
}

export default function OrdersPage() {
  const [uid, setUid] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [titles, setTitles] = useState<
    Record<string, string>
  >({});

  const [tab, setTab] = useState<'buyer' | 'seller'>(
    'buyer'
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [login, setLogin] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    setNow(Date.now());

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    let running = false;

    async function load(initial = false) {
      if (running) return;
      running = true;

      if (initial) {
        setLoading(true);
        setError('');
      }

      try {
        const client = supabase;

        if (!client) {
          throw new Error(
            'Veritabanı bağlantısı bulunamadı.'
          );
        }

        const {
          data: auth,
          error: authError
        } = await client.auth.getUser();

        if (!active) return;

        if (!auth.user) {
          setLogin(true);
          setUid('');
          setOrders([]);
          setTitles({});
          return;
        }

        if (authError) throw authError;

        const id = auth.user.id;

        setLogin(false);
        setUid(id);

        const {
          data,
          error: dbError
        } = await client
          .from('orders')
          .select(
            'id,buyer_id,seller_id,product_id,quantity,total_price,commission_amount,seller_earnings,payment_status,delivery_status,status,created_at,expires_at,is_test,test_payment_confirmed_at'
          )
          .or(`buyer_id.eq.${id},seller_id.eq.${id}`)
          .order('created_at', { ascending: false })
          .limit(100);

        if (dbError) throw dbError;
        if (!active) return;

        const rows = (data ?? []) as Order[];

        setOrders(rows);
        setError('');

        const ids = Array.from(
          new Set(
            rows
              .map(o => o.product_id)
              .filter((x): x is string => !!x)
          )
        );

        if (ids.length) {
          const { data: products } = await client
            .from('products')
            .select('id,title')
            .in('id', ids);

          if (active && products) {
            setTitles(
              Object.fromEntries(
                products.map(p => [
                  String(p.id),
                  String(p.title)
                ])
              )
            );
          }
        } else if (active) {
          setTitles({});
        }
      } catch (e) {
        if (active) setError(detail(e));
      } finally {
        running = false;

        if (active) {
          setLoading(false);
        }
      }
    }

    void load(true);

    const refreshTimer = window.setInterval(() => {
      void load(false);
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, [version]);

  async function act(o: Order, action: OrderAction) {
    if (!supabase || busy || !o.is_test) return;

    const prompts = {
      cancel_order:
        'Test siparişini iptal etmek istiyor musun?',
      deliver_test_order:
        'Yalnızca test teslimatını işaretle. Gerçek ürün veya şifre gönderme. Devam edilsin mi?',
      complete_test_order:
        'Test teslimatını onaylamak istiyor musun? Gerçek para aktarılmaz.'
    };

    if (!window.confirm(prompts[action])) return;

    setBusy(o.id);
    setNotice('');

    try {
      const { error } = await supabase.rpc(action, {
        p_order_id: o.id
      });

      if (error) throw error;

      setNotice(
        action === 'cancel_order'
          ? 'Sipariş iptal edildi.'
          : action === 'deliver_test_order'
          ? 'Test teslimatı kaydedildi. Alıcı onayı bekleniyor.'
          : 'Test siparişi tamamlandı. Gerçek bakiye aktarılmadı.'
      );
    } catch (e) {
      setNotice(
        detail(e) + ' — Güncel durum yeniden yükleniyor.'
      );
    } finally {
      setVersion(v => v + 1);
      setBusy(null);
    }
  }

  const visible = orders.filter(o =>
    tab === 'buyer'
      ? o.buyer_id === uid
      : o.seller_id === uid
  );

  const pendingCount = visible.filter(
    o => o.status === 'pending'
  ).length;

  const completedCount = visible.filter(
    o => o.status === 'completed'
  ).length;

  const cancelledCount = visible.filter(
    o => o.status === 'cancelled'
  ).length;

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <header className="border-b border-white/10 bg-[#11111b]">
        <div className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between">
          <Link href="/">
            <img
              src="/gamefrom-logo.png"
              alt="GameFrom"
              className="w-[155px] h-[50px] object-contain"
            />
          </Link>

          <Link
            href="/cart"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#201d2c] px-4 py-3 text-sm font-bold hover:bg-purple-600"
          >
            <ShoppingCart size={18} />
            Sepetim
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-5 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={16} />
          Ana sayfa
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black">
              Siparişlerim
            </h1>

            <p className="text-gray-400 mt-2">
              Alış ve satış işlemlerini tek yerden yönet.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Otomatik yenileme açık
          </div>
        </div>

        <div className="my-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <ShieldCheck
            size={22}
            className="shrink-0"
          />

          <div>
            <p className="font-bold">Test aşaması</p>
            <p className="mt-1">
              Gerçek ödeme alınmaz. Gerçek ürün,
              hesap şifresi veya dijital kod teslim etme.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setTab('buyer')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition ${
              tab === 'buyer'
                ? 'bg-purple-600'
                : 'bg-[#201d2c] text-gray-300 hover:bg-[#30283e]'
            }`}
          >
            <ShoppingBag size={18} />
            Satın Aldıklarım
          </button>

          <button
            onClick={() => setTab('seller')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition ${
              tab === 'seller'
                ? 'bg-purple-600'
                : 'bg-[#201d2c] text-gray-300 hover:bg-[#30283e]'
            }`}
          >
            <Package size={18} />
            Satışlarım
          </button>

          <button
            disabled={loading || !!busy}
            onClick={() => setVersion(v => v + 1)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#201d2c] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Yenile
          </button>
        </div>

        {!login && !loading && !error && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="rounded-2xl border border-amber-500/20 bg-[#14131e] p-4">
              <Clock
                size={22}
                className="text-amber-400 mb-3"
              />
              <p className="text-2xl font-black">
                {pendingCount}
              </p>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Bekleyen
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-[#14131e] p-4">
              <CheckCircle2
                size={22}
                className="text-emerald-400 mb-3"
              />
              <p className="text-2xl font-black">
                {completedCount}
              </p>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Tamamlanan
              </p>
            </div>

            <div className="rounded-2xl border border-red-500/20 bg-[#14131e] p-4">
              <XCircle
                size={22}
                className="text-red-400 mb-3"
              />
              <p className="text-2xl font-black">
                {cancelledCount}
              </p>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                İptal edilen
              </p>
            </div>
          </div>
        )}

        {notice && (
          <p
            role="status"
            className="mb-5 rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 text-sm"
          >
            {notice}
          </p>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#14131e] p-12 text-center">
            <RefreshCw
              size={30}
              className="animate-spin mx-auto text-purple-400 mb-4"
            />
            Siparişler yükleniyor...
          </div>
        ) : login ? (
          <div className="rounded-2xl bg-[#14131e] border border-white/10 p-12 text-center">
            <ShoppingBag
              size={40}
              className="mx-auto text-purple-400 mb-4"
            />
            <p>Siparişlerini görmek için giriş yap.</p>

            <Link
              href="/login"
              className="inline-block mt-5 rounded-xl bg-purple-600 px-6 py-3 font-bold"
            >
              Giriş Yap
            </Link>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400"
          >
            <AlertCircle size={22} />
            {error}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl bg-[#14131e] border border-white/10 p-12 text-center">
            <Package
              size={45}
              className="mx-auto text-gray-500 mb-4"
            />

            <h2 className="text-xl font-bold">
              Henüz siparişin yok
            </h2>

            <p className="text-gray-400 mt-2">
              Bu bölümde görüntülenecek işlem bulunmuyor.
            </p>

            <Link
              href="/"
              className="inline-block mt-5 rounded-xl bg-purple-600 px-6 py-3 font-bold"
            >
              Ürünleri Keşfet
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map(o => {
              const pending =
                o.is_test &&
                o.status === 'pending' &&
                o.payment_status === 'unpaid';

              const confirmed =
                !!o.test_payment_confirmed_at;

              const awaitingPayment =
                pending &&
                !confirmed &&
                o.delivery_status === 'waiting';

              const stage =
                o.status === 'completed'
                  ? 3
                  : o.delivery_status === 'delivered'
                  ? 2
                  : confirmed
                  ? 1
                  : 0;

              return (
                <article
                  key={o.id}
                  className="rounded-2xl bg-[#14131e] border border-white/10 p-5 sm:p-6"
                >
                  <div className="flex flex-wrap justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                            o.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : o.status === 'cancelled'
                              ? 'bg-red-500/10 text-red-400'
                              : 'bg-amber-500/10 text-amber-400'
                          }`}
                        >
                          {labels[o.status] || o.status}
                        </span>

                        {o.is_test && (
                          <span className="rounded-lg bg-purple-500/10 text-purple-400 px-3 py-1.5 text-xs font-bold">
                            TEST SİPARİŞİ
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-gray-500 break-all">
                        Sipariş: {o.id}
                      </p>

                      <h2 className="text-xl font-bold mt-2">
                        {o.product_id
                          ? titles[o.product_id] ||
                            'Oyun ürünü'
                          : 'Ürün bilgisi yok'}
                      </h2>

                      <p className="text-sm text-gray-400 mt-2">
                        {o.created_at
                          ? new Date(
                              o.created_at
                            ).toLocaleString('tr-TR')
                          : '—'}
                        {' · '}
                        {o.quantity} adet
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400 mb-1">
                        Sipariş tutarı
                      </p>

                      <p className="text-purple-400 text-2xl font-black">
                        {money(o.total_price)}
                      </p>
                    </div>
                  </div>

                  {awaitingPayment && o.expires_at && (
                    <Countdown
                      expiresAt={o.expires_at}
                      now={now}
                    />
                  )}

                  {awaitingPayment && !o.expires_at && (
                    <p className="mt-4 text-sm text-amber-300">
                      Sipariş için süre bilgisi bulunamadı.
                    </p>
                  )}

                  <div className="grid sm:grid-cols-3 gap-3 mt-5 text-sm">
                    {[
                      [
                        'Sipariş',
                        labels[o.status] || o.status
                      ],
                      [
                        'Ödeme',
                        o.is_test && confirmed
                          ? 'Test onaylandı (ödenmedi)'
                          : labels[o.payment_status] ||
                            o.payment_status
                      ],
                      [
                        'Teslimat',
                        labels[o.delivery_status] ||
                          o.delivery_status
                      ]
                    ].map(([name, value]) => (
                      <div
                        key={name}
                        className="bg-[#201d2c] rounded-xl p-3"
                      >
                        <p className="text-gray-400">
                          {name}
                        </p>
                        <p className="font-bold mt-1">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {o.is_test &&
                    o.status !== 'cancelled' && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">
                        {[
                          'Sipariş oluşturuldu',
                          'Test ödeme onayı',
                          'Test teslimatı',
                          'Alıcı onayı'
                        ].map((label, i) => (
                          <div
                            key={label}
                            className={`rounded-xl border p-3 text-xs ${
                              i <= stage
                                ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10'
                                : 'border-white/10 text-gray-400'
                            }`}
                          >
                            {i <= stage
                              ? '✓ '
                              : `${i + 1}. `}
                            {label}
                          </div>
                        ))}
                      </div>
                    )}

                  {tab === 'seller' &&
                    o.status !== 'cancelled' && (
                      <div className="mt-5 rounded-xl bg-[#201d2c] p-4">
                        <div className="flex justify-between gap-3 text-sm">
                          <span className="text-gray-400">
                            Komisyon
                          </span>

                          <span>
                            {money(o.commission_amount)}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 mt-3 font-bold">
                          <span>Net kazanç</span>

                          <span className="text-emerald-400">
                            {money(o.seller_earnings)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-3">
                          Test tutarıdır. Kullanılabilir
                          bakiye değildir.
                        </p>
                      </div>
                    )}

                  {o.status === 'cancelled' && (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                      <XCircle
                        size={20}
                        className="shrink-0"
                      />
                      Bu sipariş iptal edildi.
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 mt-5">
                    {o.product_id && (
                      <Link
                        href={`/product/${o.product_id}`}
                        className="rounded-xl border border-white/10 bg-[#201d2c] px-4 py-3 text-sm font-bold hover:bg-purple-600"
                      >
                        Ürünü Görüntüle
                      </Link>
                    )}

                    {awaitingPayment && (
                      <button
                        disabled={!!busy}
                        onClick={() =>
                          void act(o, 'cancel_order')
                        }
                        className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-400 disabled:opacity-50"
                      >
                        Siparişi İptal Et
                      </button>
                    )}

                    {pending &&
                      confirmed &&
                      o.delivery_status === 'waiting' &&
                      tab === 'seller' && (
                        <button
                          disabled={!!busy}
                          onClick={() =>
                            void act(
                              o,
                              'deliver_test_order'
                            )
                          }
                          className="rounded-xl bg-purple-600 px-4 py-3 font-bold disabled:opacity-50"
                        >
                          Test Ürününü Teslim Et
                        </button>
                      )}

                    {pending &&
                      confirmed &&
                      o.delivery_status === 'delivered' &&
                      tab === 'buyer' && (
                        <button
                          disabled={!!busy}
                          onClick={() =>
                            void act(
                              o,
                              'complete_test_order'
                            )
                          }
                          className="rounded-xl bg-emerald-700 px-4 py-3 font-bold disabled:opacity-50"
                        >
                          Test Teslimatını Onayla
                        </button>
                      )}
                  </div>

                  {pending &&
                    confirmed &&
                    o.delivery_status === 'waiting' &&
                    tab === 'buyer' && (
                      <p className="mt-4 text-sm text-amber-300">
                        Satıcının test teslimatı bekleniyor.
                      </p>
                    )}

                  {pending &&
                    confirmed &&
                    o.delivery_status === 'delivered' &&
                    tab === 'seller' && (
                      <p className="mt-4 text-sm text-amber-300">
                        Alıcının onayı bekleniyor.
                      </p>
                    )}

                  {o.is_test &&
                    o.status === 'completed' && (
                      <div className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-300">
                        <CheckCircle2
                          size={20}
                          className="shrink-0"
                        />
                        Test tamamlandı. Gerçek ödeme
                        veya bakiye aktarımı yapılmadı.
                      </div>
                    )}

                  {busy === o.id && (
                    <p className="mt-3 text-sm text-gray-400">
                      İşlem yapılıyor...
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-gray-500">
          Son 100 alış ve satış işlemi gösterilmektedir.
        </p>
      </section>
    </main>
  );
}
