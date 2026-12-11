'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  Wallet,
  ShieldCheck,
  Headphones,
  Settings,
  LogOut,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Menu,
  X,
  RefreshCw,
  ExternalLink,
  Flag,
  Lock,
} from 'lucide-react';

type Product = {
  id: string;
  title: string;
  category: string;
  game: string | null;
  price: number;
  stock: number;
  status: string;
  created_at: string;
  image_url: string | null;
};

type User = {
  id: string;
  username: string | null;
  role: string;
  created_at: string;
};

type Order = {
  id: string; buyer_id: string | null; seller_id: string | null;
  product_id: string | null; quantity: number; total_price: number;
  commission_amount: number | null; status: string; payment_status: string;
  delivery_status: string; created_at: string; is_test: boolean;
  test_payment_confirmed_at: string | null;
};

const menus = [
  { id: 'dashboard', name: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'products', name: 'İlan Yönetimi', icon: Package },
  { id: 'users', name: 'Kullanıcılar', icon: Users },
  { id: 'orders', name: 'Siparişler', icon: ShoppingBag },
  { id: 'verification', name: 'Kimlik Doğrulama', icon: ShieldCheck },
  { id: 'wallet', name: 'Bakiye ve Komisyon', icon: Wallet },
  { id: 'reports', name: 'Şikâyetler', icon: Flag },
  { id: 'support', name: 'Destek Talepleri', icon: Headphones },
  { id: 'security', name: 'Güvenlik', icon: Lock },
  { id: 'settings', name: 'Site Ayarları', icon: Settings },
];

const money = (value: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(value);

const date = (value: string) =>
  value ? new Date(value).toLocaleDateString('tr-TR') : '-';

export default function AdminPage() {
  const router = useRouter();
  const [supportCount, setSupportCount] = useState<number | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [accessError, setAccessError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [active, setActive] = useState('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [updating, setUpdating] = useState('');

  async function loadData() {
    if (!supabase) return;

    setRefreshing(true);
    setError('');

    try {
      const [productResult, userResult, orderResult] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.rpc('admin_list_users'),
        supabase.from('orders').select('id,buyer_id,seller_id,product_id,quantity,total_price,commission_amount,status,payment_status,delivery_status,created_at,is_test,test_payment_confirmed_at').order('created_at', { ascending: false }).limit(100),
      ]);

      setOrdersError(orderResult.error ? orderResult.error.message : '');
      setOrders((orderResult.data || []) as Order[]);
      if (productResult.error) throw productResult.error;
      if (userResult.error) throw userResult.error;

      setProducts((productResult.data || []) as Product[]);
      setUsers((userResult.data || []) as User[]);
    } catch (err: unknown) {
      const detail =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Bilinmeyen hata';

      setError('Veriler yüklenemedi: ' + detail);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    async function checkAdmin() {
      setAccessError('');
      try {
        if (!supabase) {
          setAccessError('GF-01: Supabase bağlantı ayarları eksik. Vercel ortam değişkenlerini kontrol et.');
          return;
        }

        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          setAccessError('GF-04: Kullanıcı doğrulanamadı. ' + (authError?.name || '') + ' - ' + (authError?.message || 'Kullanıcı bulunamadı.'));
          return;
        }

        const { data, error } = await supabase.rpc('is_admin');
        if (error) {
          setAccessError('GF-05: Yönetici doğrulama hatası: ' + error.code + ' - ' + error.message);
          return;
        }
        if (data !== true) {
          setAccessError('GF-06: Bu hesabın yönetici yetkisi bulunamadı.');
          return;
        }

        setEmail(authData.user.email || '');
        setAuthorized(true);
        await loadData();
      } catch (err: unknown) {
        setAuthorized(false);
        setAccessError('GF-07: Beklenmeyen bağlantı hatası: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
      } finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!authorized || !client) return;
    let active = true;
    let busy = false;
    async function refreshSupport() {
      if (!client || !active || busy) return;
      busy = true;
      try {
        const { count, error } = await client.from('support_tickets').select('id', { count: 'exact', head: true }).eq('status', 'open');
        if (active) setSupportCount(error ? null : count);
      } catch {
        if (active) setSupportCount(null);
      } finally { busy = false; }
    }
    void refreshSupport();
    const timer = window.setInterval(() => { if (!document.hidden) void refreshSupport(); }, 10000);
    const visible = () => { if (!document.hidden) void refreshSupport(); };
    document.addEventListener('visibilitychange', visible);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, [authorized]);

  async function changeStatus(id: string, status: string) {
    if (!supabase || !authorized || updating) return;
    const product = products.find(p => p.id === id);
    if (!product || !['approved', 'rejected'].includes(status) || ['archived', 'paused'].includes(product.status)) return;

    if (status === 'rejected') {
      const confirmed = window.confirm(
        'Bu ilanı reddetmek istediğine emin misin?'
      );

      if (!confirmed) return;
    }

    setUpdating(id);
    setError('');
    setMessage('');

    try {
      const { data, error } = await supabase
        .from('products')
        .update({ status })
        .eq('id', id)
        .eq('status', product.status)
        .select('id, status')
        .single();

      if (error) throw error;
      if (!data) throw new Error('İlan güncellenemedi.');

      setProducts((previous) =>
        previous.map((product) =>
          product.id === id
            ? { ...product, status: data.status }
            : product
        )
      );

      setMessage(
        status === 'approved'
          ? 'İlan başarıyla onaylandı.'
          : 'İlan reddedildi.'
      );
    } catch (err: unknown) {
      const detail =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'İşlem başarısız.';

      setError(detail);
    } finally {
      setUpdating('');
    }
  }

  async function confirmPayment(id: string) {
    if (!supabase || !authorized || updating) return;
    if (!window.confirm('Yalnızca test ödemesi onaylanacak. Devam edilsin mi?')) return;
    setUpdating(id); setError(''); setMessage('');
    try {
      const { error } = await supabase.rpc('confirm_test_payment', { p_order_id: id });
      if (error) throw error;
      setMessage('Test ödemesi onaylandı. Gerçek ödeme alınmadı.');
      await loadData();
    } catch (err: unknown) {
      setError(err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Onay başarısız.');
    } finally { setUpdating(''); }
  }

  async function logout() {
    if (!supabase) return;

    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  function changePage(id: string) {
    if (id === 'support') {
      setMobileMenu(false);
      router.push('/admin/support');
      return;
    }
    setActive(id);
    setSearch('');
    setFilter('all');
    setMobileMenu(false);
    setMessage('');
  }

  const pending = products.filter((p) => p.status === 'pending');
  const approved = products.filter((p) => p.status === 'approved');
  const rejected = products.filter((p) => p.status === 'rejected');

  const filteredProducts = products.filter((p) => {
    const text = `${p.title} ${p.category} ${p.game || ''}`
      .toLocaleLowerCase('tr-TR');

    return (
      text.includes(search.toLocaleLowerCase('tr-TR')) &&
      (filter === 'all' || p.status === filter)
    );
  });

  const filteredUsers = users.filter((u) =>
    `${u.username || ''} ${u.id} ${u.role}`
      .toLocaleLowerCase('tr-TR')
      .includes(search.toLocaleLowerCase('tr-TR'))
  );

  const userName = (id: string | null) => users.find(u => u.id === id)?.username || id || '-';
  const productName = (id: string | null) => products.find(p => p.id === id)?.title || id || '-';
  const awaitingPayment = orders.filter(o => o.is_test && o.status === 'pending' && o.payment_status === 'unpaid' && o.delivery_status === 'waiting' && !o.test_payment_confirmed_at);
  const filteredOrders = orders.filter(o => (filter === 'all' || (filter === 'test_waiting' ? awaitingPayment.some(a => a.id === o.id) : o.status === filter)) && `${o.id} ${productName(o.product_id)} ${userName(o.buyer_id)} ${userName(o.seller_id)} ${o.buyer_id} ${o.seller_id}`.toLocaleLowerCase('tr-TR').includes(search.toLocaleLowerCase('tr-TR')));

  function statusBadge(status: string) {
    const label =
      status === 'approved'
        ? 'Onaylandı'
        : status === 'pending'
        ? 'Onay Bekliyor'
        : status === 'rejected'
        ? 'Reddedildi'
        : status === 'archived'
        ? 'Arşivlendi'
        : status === 'paused'
        ? 'Durduruldu'
        : status;

    return (
      <span className={`status ${status}`}>
        {label}
      </span>
    );
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#09090f',
        color: 'white',
        display: 'grid',
        placeItems: 'center',
      }}>
        Yönetici yetkileri kontrol ediliyor...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#09090f',
        color: 'white',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: 25,
      }}>
        <div>
          <ShieldCheck size={65} color="#a78bfa" />
          <h1 style={{ fontSize: 24, margin: '16px 0' }}>Yönetici erişimi doğrulanamadı</h1>
          <p style={{ maxWidth: 540, margin: '12px auto', lineHeight: 1.7, color: '#fca5a5', overflowWrap: 'anywhere' }}>
            {accessError || 'Yönetici yetkisi doğrulanamadı.'}
          </p>
          <p style={{ margin: '16px 0' }}>
            <Link href="/login" style={{ color: '#c4b5fd' }}>Giriş yap</Link>
            {' · '}
            <button onClick={() => window.location.reload()} style={{ color: '#c4b5fd', cursor: 'pointer' }}>Tekrar dene</button>
          </p>
          <Link href="/" style={{ color: '#a78bfa' }}>
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin">

      {mobileMenu && (
        <div
          className="overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>

        <div className="brand">
          <img
            src="/gamefrom-logo.png"
            alt="GameFrom"
          />
          <span>YÖNETİM PANELİ</span>
        </div>

        <div className="menu-label">YÖNETİM MERKEZİ</div>

        <nav>
          {menus.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => changePage(item.id)}
                className={`nav-item ${
                  active === item.id ? 'selected' : ''
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.id === 'support' && supportCount !== null && supportCount > 0 && <b className="notification" style={{ background: '#dc2626' }} title="Cevap bekleyen destek talepleri" aria-label={`${supportCount} cevap bekleyen destek talebi`}>{supportCount > 99 ? '99+' : supportCount}</b>}
                {item.id === 'orders' && awaitingPayment.length > 0 && <b className="notification">{awaitingPayment.length}</b>}
                {item.id === 'products' && pending.length > 0 && (
                  <b className="notification">
                    {pending.length}
                  </b>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Link href="/" className="site-link">
            <ExternalLink size={18} />
            Siteye Git
          </Link>

          <button onClick={logout} className="logout">
            <LogOut size={18} />
            Çıkış Yap
          </button>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-toggle"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>

            <div>
              <h1>
                {menus.find((item) => item.id === active)?.name}
              </h1>
              <p>GameFrom Yönetim Merkezi</p>
            </div>
          </div>

          <div className="admin-account">
            <div className="avatar">
              <ShieldCheck size={22} />
            </div>
            <div className="account-info">
              <strong>Yönetici</strong>
              <small>{email}</small>
            </div>
          </div>
        </header>

        <div className="content">

          {error && (
            <div className="error">{error}</div>
          )}

          {message && (
            <div className="success">{message}</div>
          )}

          {active === 'dashboard' && (
            <>
              <div className="welcome">
                <div>
                  <span className="welcome-label">
                    GAMEFROM ADMIN
                  </span>
                  <h2>Hoş geldin, Yönetici!</h2>
                  <p>
                    Platformunu tek bir merkezden yönet.
                  </p>
                </div>
                <ShieldCheck size={85} className="welcome-icon" />
              </div>

              <div className="stats">

                {[
                  {
                    name: 'Toplam Kullanıcı',
                    value: users.length,
                    icon: Users,
                    color: '#a78bfa',
                  },
                  {
                    name: 'Toplam İlan',
                    value: products.length,
                    icon: Package,
                    color: '#60a5fa',
                  },
                  {
                    name: 'Onay Bekleyen',
                    value: pending.length,
                    icon: Clock,
                    color: '#fbbf24',
                  },
                  {
                    name: 'Aktif İlan',
                    value: approved.length,
                    icon: CheckCircle,
                    color: '#34d399',
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="stat" key={item.name}>
                      <div
                        className="stat-icon"
                        style={{
                          color: item.color,
                          background: `${item.color}18`,
                        }}
                      >
                        <Icon size={24} />
                      </div>
                      <p>{item.name}</p>
                      <h2>{item.value}</h2>
                    </div>
                  );
                })}
              </div>

              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h2>İlan Onay Durumu</h2>
                    <p>Platformdaki ilanların dağılımı</p>
                  </div>
                </div>

                {[
                  {
                    label: 'Onaylanan',
                    count: approved.length,
                    color: '#34d399',
                  },
                  {
                    label: 'Bekleyen',
                    count: pending.length,
                    color: '#fbbf24',
                  },
                  {
                    label: 'Reddedilen',
                    count: rejected.length,
                    color: '#f87171',
                  },
                ].map((item) => (
                  <div className="progress-item" key={item.label}>
                    <div className="progress-label">
                      <span>{item.label}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="progress-track">
                      <div style={{
                        width: `${
                          products.length
                            ? item.count / products.length * 100
                            : 0
                        }%`,
                        background: item.color,
                      }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h2>Son Eklenen İlanlar</h2>
                    <p>En yeni ilanları incele</p>
                  </div>
                  <button
                    className="primary"
                    onClick={() => changePage('products')}
                  >
                    Tüm İlanlar
                  </button>
                </div>

                {products.slice(0, 5).map((product) => (
                  <div className="recent" key={product.id}>
                    <div>
                      <strong>{product.title}</strong>
                      <p>{product.category}</p>
                    </div>
                    <strong>{money(product.price)}</strong>
                    {statusBadge(product.status)}
                  </div>
                ))}

                {products.length === 0 && (
                  <div className="empty">Henüz ilan yok.</div>
                )}
              </div>
            </>
          )}

          {active === 'products' && (
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2>İlan Yönetimi</h2>
                  <p>İlanları incele, onayla veya reddet.</p>
                </div>

                <button
                  className="secondary"
                  onClick={loadData}
                  disabled={refreshing}
                >
                  <RefreshCw size={16} />
                  Yenile
                </button>
              </div>

              <div className="toolbar">
                <div className="search">
                  <Search size={18} />
                  <input
                    placeholder="İlan ara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Tüm İlanlar</option>
                  <option value="pending">Onay Bekleyenler</option>
                  <option value="approved">Onaylananlar</option>
                  <option value="rejected">Reddedilenler</option>
                  <option value="paused">Durdurulanlar</option>
                  <option value="archived">Arşivlenenler</option>
                </select>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>İlan</th>
                      <th>Fiyat</th>
                      <th>Stok</th>
                      <th>Durum</th>
                      <th>Tarih</th>
                      <th>İşlemler</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="product-cell">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt=""
                              />
                            ) : (
                              <div className="placeholder">
                                <Package size={22} />
                              </div>
                            )}
                            <div>
                              <Link href={`/product/${product.id}`}>
                                {product.title}
                              </Link>
                              <small>{product.category}</small>
                            </div>
                          </div>
                        </td>

                        <td>{money(product.price)}</td>
                        <td>{product.stock}</td>
                        <td>{statusBadge(product.status)}</td>
                        <td>{date(product.created_at)}</td>

                        <td>
                          <div className="actions">
                            {product.status === 'archived' && <small>Arşivlendi — işlem yok</small>}
                            {product.status === 'paused' && <small>Satıcının yeniden onaya göndermesi bekleniyor</small>}
                            {['pending', 'rejected'].includes(product.status) && (
                              <button
                                className="approve"
                                disabled={updating === product.id}
                                onClick={() =>
                                  changeStatus(product.id, 'approved')
                                }
                              >
                                <CheckCircle size={16} />
                                Onayla
                              </button>
                            )}

                            {['pending', 'approved'].includes(product.status) && (
                              <button
                                className="reject"
                                disabled={updating === product.id}
                                onClick={() =>
                                  changeStatus(product.id, 'rejected')
                                }
                              >
                                <XCircle size={16} />
                                Reddet
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredProducts.length === 0 && (
                  <div className="empty">
                    Gösterilecek ilan bulunamadı.
                  </div>
                )}
              </div>
            </div>
          )}

          {active === 'users' && (
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2>Kullanıcı Yönetimi</h2>
                  <p>Toplam {users.length} kayıtlı profil</p>
                </div>
                <button
                  className="secondary"
                  onClick={loadData}
                  disabled={refreshing}
                >
                  <RefreshCw size={16} />
                  Yenile
                </button>
              </div>

              <div className="toolbar">
                <div className="search">
                  <Search size={18} />
                  <input
                    placeholder="Kullanıcı ara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Kullanıcı</th>
                      <th>Kullanıcı ID</th>
                      <th>Yetki</th>
                      <th>Kayıt Tarihi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="product-cell">
                            <div className="avatar">
                              <Users size={20} />
                            </div>
                            <strong>
                              {user.username || 'GameFrom Kullanıcısı'}
                            </strong>
                          </div>
                        </td>
                        <td className="muted">{user.id}</td>
                        <td>
                          <span className={`status ${
                            user.role === 'admin'
                              ? 'admin-role'
                              : 'approved'
                          }`}>
                            {user.role === 'admin'
                              ? 'Yönetici'
                              : 'Üye'}
                          </span>
                        </td>
                        <td>{date(user.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredUsers.length === 0 && (
                  <div className="empty">
                    Kullanıcı bulunamadı.
                  </div>
                )}
              </div>
            </div>
          )}

          {active === 'orders' && (
            <>
              <div className="stats">
                {[['Listelenen sipariş', orders.length], ['Bekleyen', orders.filter(o => o.status === 'pending').length], ['Tamamlanan', orders.filter(o => o.status === 'completed').length], ['İptal edilen', orders.filter(o => o.status === 'cancelled').length]].map(([label, count]) => (
                  <div className="stat" key={label}><p>{label}</p><h2>{count}</h2></div>
                ))}
              </div>
              <div className="panel">
                <div className="panel-header"><div><h2>Sipariş Yönetimi</h2><p>Son 100 sipariş · Test onayı gerçek ödeme değildir.</p></div><button className="secondary" onClick={loadData} disabled={refreshing || !!updating}><RefreshCw size={16}/> Yenile</button></div>
                {ordersError && <div className="error">Siparişler yüklenemedi: {ordersError}</div>}
                <div className="toolbar"><div className="search"><Search size={18}/><input placeholder="Sipariş, ürün veya kullanıcı ara..." value={search} onChange={e => setSearch(e.target.value)}/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Tümü</option><option value="pending">Bekleyen</option><option value="test_waiting">Test onayı bekleyen</option><option value="completed">Tamamlanan</option><option value="cancelled">İptal edilen</option></select></div>
                <div className="table-wrap"><table><thead><tr><th>Sipariş / Ürün</th><th>Alıcı</th><th>Satıcı</th><th>Tutar / Komisyon</th><th>Durum</th><th>Ödeme</th><th>Teslimat</th><th>İşlem</th></tr></thead><tbody>
                  {filteredOrders.map(o => <tr key={o.id}>
                    <td><strong>{productName(o.product_id)}</strong><div className="muted" title={o.id}>{o.id.slice(0,8)} · {date(o.created_at)} · {o.quantity} adet</div><small>{o.is_test ? 'TEST' : 'Gerçek sipariş'}</small></td>
                    <td title={o.buyer_id || ''}>{userName(o.buyer_id)}</td><td title={o.seller_id || ''}>{userName(o.seller_id)}</td>
                    <td>{money(o.total_price)}<div className="muted">Komisyon: {o.commission_amount == null ? '-' : money(o.commission_amount)}</div></td>
                    <td><span className={`status ${o.status === 'completed' ? 'approved' : o.status === 'cancelled' ? 'rejected' : 'pending'}`}>{({pending:'Bekliyor',completed:'Tamamlandı',cancelled:'İptal edildi'} as Record<string,string>)[o.status] || o.status}</span></td>
                    <td>{o.payment_status === 'unpaid' ? 'Ödenmedi' : o.payment_status}{o.is_test && o.test_payment_confirmed_at && <div className="muted">Test onaylandı</div>}</td>
                    <td>{o.delivery_status === 'waiting' ? 'Bekliyor' : o.delivery_status === 'delivered' ? 'Teslim edildi' : o.delivery_status}</td>
                    <td>{awaitingPayment.some(a => a.id === o.id) ? <button className="approve" disabled={!!updating || refreshing} onClick={() => confirmPayment(o.id)}><CheckCircle size={16}/>{updating === o.id ? 'Onaylanıyor...' : 'Test ödemesini onayla'}</button> : <small>İşlem yok</small>}</td>
                  </tr>)}
                </tbody></table>{!ordersError && filteredOrders.length === 0 && <div className="empty">Sipariş bulunamadı.</div>}</div>
              </div>
            </>
          )}

          {!['dashboard', 'products', 'users', 'orders'].includes(active) && (
            <div className="panel coming-soon">
              <div className="coming-icon">
                <Lock size={35} />
              </div>
              <h2>Bu bölüm hazırlanıyor</h2>
              <p>
                Bu özelliğin güvenli altyapısı tamamlandığında
                kullanıma açılacaktır.
              </p>
              <button
                className="primary"
                onClick={() => changePage('dashboard')}
              >
                Genel Bakışa Dön
              </button>
            </div>
          )}

          <footer>
            © {new Date().getFullYear()} GameFrom —
            Yönetim Merkezi
          </footer>

        </div>
      </main>

      <style jsx>{`
        .admin {
          min-height: 100vh;
          background: #0b0b12;
          color: #f5f5fa;
          font-family: Arial, sans-serif;
          font-size: 14px;
        }

        .admin * {
          box-sizing: border-box;
        }

        button, input, select {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        button:disabled {
          opacity: .45;
          cursor: not-allowed;
        }

        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: 260px;
          background: #11111b;
          border-right: 1px solid #252535;
          display: flex;
          flex-direction: column;
          padding: 22px 14px;
          z-index: 50;
          overflow-y: auto;
        }

        .brand {
          display: flex;
          align-items: center;
          flex-direction: column;
          padding: 12px 0 30px;
          gap: 10px;
        }

        .brand img {
          width: 180px;
          height: 55px;
          object-fit: contain;
        }

        .brand span {
          font-size: 10px;
          letter-spacing: 3px;
          color: #a78bfa;
          font-weight: 700;
        }

        .menu-label {
          color: #67677e;
          font-size: 10px;
          letter-spacing: 1.5px;
          padding: 0 14px 14px;
          font-weight: 700;
        }

        nav {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 14px 12px;
          background: transparent;
          border: 1px solid transparent;
          color: #a4a4b7;
          text-align: left;
          border-radius: 9px;
          transition: .2s;
        }

        .nav-item:hover {
          background: #1c1c2a;
          color: white;
        }

        .nav-item.selected {
          background: #7c3aed22;
          border-color: #7c3aed55;
          color: #c4b5fd;
        }

        .notification {
          margin-left: auto;
          background: #7c3aed;
          color: white;
          border-radius: 20px;
          padding: 3px 8px;
          font-size: 11px;
        }

        .sidebar-bottom {
          margin-top: auto;
          padding-top: 30px;
          display: grid;
          gap: 10px;
        }

        .site-link, .logout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 13px;
          border: 1px solid #29293b;
          border-radius: 8px;
          background: #181824;
          color: #c4b5fd;
          text-decoration: none;
        }

        .logout {
          color: #f87171;
        }

        .main {
          margin-left: 260px;
          min-height: 100vh;
        }

        .topbar {
          min-height: 85px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 30px;
          background: #11111b;
          border-bottom: 1px solid #252535;
          gap: 15px;
        }

        .topbar h1 {
          font-size: 21px;
          margin: 0 0 6px;
        }

        .topbar p {
          color: #85859b;
          font-size: 12px;
          margin: 0;
        }

        .topbar-left, .admin-account {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .avatar {
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          background: #7c3aed25;
          color: #c4b5fd;
          border: 1px solid #7c3aed55;
          border-radius: 11px;
          display: grid;
          place-items: center;
        }

        .account-info {
          display: grid;
          gap: 5px;
        }

        small {
          color: #85859b;
          font-size: 12px;
        }

        .content {
          max-width: 1600px;
          margin: auto;
          padding: 28px;
        }

        .welcome {
          background: linear-gradient(
            110deg, #24133e, #171222, #11111b
          );
          border: 1px solid #513080;
          border-radius: 16px;
          padding: 35px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 25px;
          gap: 20px;
        }

        .welcome-label {
          color: #c4b5fd;
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: bold;
        }

        .welcome h2 {
          font-size: 29px;
          margin: 15px 0 10px;
        }

        .welcome p {
          color: #aaa0bb;
          margin: 0;
          line-height: 1.6;
        }

        .welcome-icon {
          color: #a78bfa;
          flex-shrink: 0;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 25px;
        }

        .stat {
          background: #14141f;
          border: 1px solid #28283a;
          border-radius: 13px;
          padding: 23px;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 11px;
          margin-bottom: 18px;
        }

        .stat p {
          color: #9696ab;
          margin: 0 0 10px;
          font-size: 13px;
        }

        .stat h2 {
          font-size: 30px;
          margin: 0;
        }

        .panel {
          background: #14141f;
          border: 1px solid #28283a;
          border-radius: 13px;
          padding: 24px;
          margin-bottom: 24px;
        }

        .panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 24px;
        }

        .panel-header h2 {
          font-size: 18px;
          margin: 0 0 7px;
        }

        .panel-header p {
          font-size: 13px;
          color: #85859b;
          margin: 0;
        }

        .primary, .secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 8px;
          padding: 11px 16px;
          border: 1px solid transparent;
          color: white;
          background: #7c3aed;
          white-space: nowrap;
        }

        .primary:hover {
          background: #6d28d9;
        }

        .secondary {
          background: #20202e;
          border-color: #333347;
        }

        .progress-item {
          margin: 20px 0;
        }

        .progress-label {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          color: #bdbdce;
        }

        .progress-track {
          height: 8px;
          border-radius: 20px;
          background: #282838;
          overflow: hidden;
        }

        .progress-track div {
          height: 100%;
          border-radius: 20px;
        }

        .recent {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto auto;
          align-items: center;
          gap: 20px;
          padding: 17px 0;
          border-top: 1px solid #282838;
        }

        .recent p {
          color: #85859b;
          font-size: 12px;
          margin: 7px 0 0;
        }

        .status {
          display: inline-block;
          width: fit-content;
          padding: 7px 10px;
          border-radius: 6px;
          font-size: 11px;
          white-space: nowrap;
          background: #272737;
          color: #bdbdce;
        }

        .status.approved {
          background: #10b98118;
          color: #34d399;
        }

        .status.pending {
          background: #f59e0b18;
          color: #fbbf24;
        }

        .status.rejected {
          background: #ef444418;
          color: #f87171;
        }

        .status.admin-role {
          background: #7c3aed25;
          color: #c4b5fd;
        }

        .toolbar {
          display: flex;
          gap: 12px;
          margin-bottom: 22px;
          flex-wrap: wrap;
        }

        .search {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 180px;
          color: #85859b;
          border: 1px solid #303042;
          background: #0e0e17;
          border-radius: 8px;
          padding: 12px;
        }

        .search input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: white;
        }

        select {
          border: 1px solid #303042;
          background: #0e0e17;
          color: white;
          padding: 12px;
          border-radius: 8px;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        th {
          padding: 15px 12px;
          color: #85859b;
          font-size: 12px;
          background: #101019;
        }

        td {
          padding: 18px 12px;
          border-bottom: 1px solid #282838;
        }

        .product-cell {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .product-cell img,
        .placeholder {
          width: 55px;
          height: 48px;
          border-radius: 7px;
          object-fit: cover;
          background: #272737;
        }

        .placeholder {
          display: grid;
          place-items: center;
          color: #85859b;
        }

        .product-cell small {
          display: block;
          margin-top: 6px;
        }

        .product-cell a {
          color: white;
          text-decoration: none;
          font-weight: bold;
        }

        .actions {
          display: flex;
          gap: 7px;
        }

        .approve, .reject {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 9px 11px;
          border-radius: 6px;
          border: 1px solid #10b98135;
          background: #10b98115;
          color: #34d399;
          font-size: 12px;
        }

        .reject {
          border-color: #ef444435;
          background: #ef444415;
          color: #f87171;
        }

        .muted {
          color: #85859b;
          font-size: 12px;
        }

        .empty {
          padding: 40px 15px;
          text-align: center;
          color: #85859b;
        }

        .coming-soon {
          text-align: center;
          padding: 65px 25px;
        }

        .coming-icon {
          width: 80px;
          height: 80px;
          display: grid;
          place-items: center;
          margin: 0 auto 25px;
          background: #7c3aed20;
          color: #a78bfa;
          border-radius: 20px;
        }

        .coming-soon p {
          color: #85859b;
          margin-bottom: 25px;
          line-height: 1.7;
        }

        .error, .success {
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          background: #ef444415;
          border: 1px solid #ef444440;
          color: #f87171;
        }

        .success {
          background: #10b98115;
          border-color: #10b98140;
          color: #34d399;
        }

        footer {
          padding: 20px 0;
          color: #67677e;
          font-size: 12px;
          text-align: center;
        }

        .mobile-toggle {
          display: none;
          background: transparent;
          color: white;
          border: none;
        }

        .overlay {
          position: fixed;
          inset: 0;
          background: #000a;
          z-index: 40;
        }

        @media (max-width: 1100px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 800px) {
          .sidebar {
            transform: translateX(-100%);
            transition: transform .2s;
          }

          .sidebar.open {
            transform: translateX(0);
          }

          .main {
            margin-left: 0;
          }

          .mobile-toggle {
            display: block;
          }

          .content {
            padding: 16px;
          }

          .topbar {
            padding: 15px;
          }

          .account-info {
            display: none;
          }

          .welcome {
            padding: 24px;
          }

          .welcome h2 {
            font-size: 23px;
          }

          .welcome-icon {
            display: none;
          }

          .panel {
            padding: 16px;
          }

          .stats {
            gap: 12px;
          }

          .stat {
            padding: 17px;
          }

          .recent {
            grid-template-columns: 1fr auto;
            gap: 12px;
          }

          .recent .status {
            grid-column: 1 / -1;
          }

          .panel-header {
            flex-wrap: wrap;
          }
        }
      `}</style>
    </div>
  );
}
