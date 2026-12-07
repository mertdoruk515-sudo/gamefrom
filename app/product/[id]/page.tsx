

'use client';

import { useEffect, useState, type FormEvent, type CSSProperties } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  ShoppingCart,
  ShieldCheck,
  Zap,
  LogOut,
  UserRound,
  MessageCircle,
} from 'lucide-react';

type Product = {
  id: string | number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  seller_id: string;
  image_urls: string[] | null;
  image_url: string | null;
};

type Comment = {
  id: string;
  display_name: string;
  content: string;
  created_at: string;
};

const money = (n: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2,
  }).format(n);

const categories = ['Oyun Parası', 'Oyun Hesapları', 'Skin & Item'];

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = String(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [user, setUser] = useState<any>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [photoIndex, setPhotoIndex] = useState(0);

  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentMessage, setCommentMessage] = useState('');

  useEffect(() => {
    if (!supabase) return;

    async function loadUser() {
      const { data } = await supabase!.auth.getUser();
      setUser(data.user);
    }

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadProduct() {
      if (!supabase) {
        setError('Veritabanı bağlantısı kurulamadı.');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .maybeSingle();

      if (error) {
        setError('Ürün yüklenemedi: ' + error.message);
        setLoading(false);
        return;
      }

      if (!data) {
        setError('Bu ürün bulunamadı.');
        setLoading(false);
        return;
      }

      const currentProduct = data as Product;
      setProduct(currentProduct);

      const { data: similarProducts } = await supabase
        .from('products')
        .select('*')
        .eq('category', currentProduct.category)
        .neq('id', currentProduct.id)
        .limit(4);

      setRelated((similarProducts || []) as Product[]);

      const { data: commentData } = await supabase
        .from('product_comments')
        .select('*')
        .eq('product_id', String(currentProduct.id))
        .order('created_at', { ascending: false });

      setComments((commentData || []) as Comment[]);
      setLoading(false);
    }

    loadProduct();
  }, [productId]);

  const photos = product
    ? product.image_urls?.length
      ? product.image_urls
      : product.image_url
        ? [product.image_url]
        : []
    : [];

  function previousPhoto() {
    setPhotoIndex(index => index === 0 ? photos.length - 1 : index - 1);
  }

  function nextPhoto() {
    setPhotoIndex(index => index === photos.length - 1 ? 0 : index + 1);
  }

  async function addComment(e: FormEvent) {
    e.preventDefault();
    setCommentMessage('');

    if (!supabase || !product) return;

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setCommentMessage('Yorum yazmak için önce giriş yapmalısın.');
      return;
    }

    if (commentText.trim().length < 3) {
      setCommentMessage('Yorumun en az 3 karakter olmalı.');
      return;
    }

    setCommentLoading(true);

    const displayName =
      authData.user.email?.split('@')[0] || 'Kullanıcı';

    const { data, error } = await supabase
      .from('product_comments')
      .insert({
        product_id: String(product.id),
        user_id: authData.user.id,
        display_name: displayName,
        content: commentText.trim(),
      })
      .select()
      .single();

    if (error) {
      setCommentMessage('Yorum gönderilemedi: ' + error.message);
    } else {
      setComments(previous => [data as Comment, ...previous]);
      setCommentText('');
      setCommentMessage('Yorumun başarıyla eklendi!');
    }

    setCommentLoading(false);
  }

  async function logout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.push('/');
  }

  const pageStyle: CSSProperties = {
    minHeight: '100vh',
    background: '#0b0912',
    color: 'white',
    paddingBottom: 70,
  };

  const panelStyle: CSSProperties = {
    background: '#171321',
    border: '1px solid #302440',
    borderRadius: 16,
    padding: 20,
  };

  if (loading) {
    return (
      <main style={pageStyle}>
        <div style={{ padding: 50, textAlign: 'center' }}>
          Ürün yükleniyor...
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main style={pageStyle}>
        <div style={{ padding: 50, textAlign: 'center' }}>
          <h2>Ürün bulunamadı</h2>
          <p>{error}</p>
          <Link href="/" style={{ color: '#bd8cff' }}>
            Ana sayfaya dön
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      {/* ÜST MENÜ */}
      <header style={{
        background: '#120e1c',
        borderBottom: '1px solid #302440',
        padding: '16px 20px',
      }}>
        <div style={{
          maxWidth: 1200,
          margin: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          flexWrap: 'wrap',
        }}>
          <Link href="/" style={{
            color: 'white',
            fontSize: 27,
            fontWeight: 900,
            textDecoration: 'none',
          }}>
            GAME<span style={{ color: '#b77aff' }}>FROM</span>
          </Link>

          <nav style={{
            display: 'flex',
            gap: 18,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}>
            {categories.map(category => (
              <Link
                key={category}
                href="/#categories"
                style={{
                  color: '#d6cadd',
                  textDecoration: 'none',
                  fontSize: 14,
                }}
              >
                {category}
              </Link>
            ))}
          </nav>

          <div style={{
            display: 'flex',
            gap: 15,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}>
            {user ? (
              <>
                <Link href="/profile" style={headerLink}>
                  <UserRound size={17} />
                  Hesabım
                </Link>
                <button onClick={logout} style={headerButton}>
                  <LogOut size={16} />
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <Link href="/login" style={headerLink}>Giriş Yap</Link>
                <Link href="/register" style={headerLink}>Kayıt Ol</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1150, margin: 'auto', padding: '25px 20px' }}>
        <Link href="/" style={{
          color: '#c39aff',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 25,
          textDecoration: 'none',
        }}>
          <ArrowLeft size={18} /> Ana sayfaya dön
        </Link>

        {/* ÜRÜN DETAYI */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: 35,
        }}>
          <section>
            <div style={{
              ...panelStyle,
              padding: 0,
              overflow: 'hidden',
              position: 'relative',
            }}>
              {photos.length > 0 ? (
                <img
                  src={photos[photoIndex]}
                  alt={product.title}
                  style={{
                    width: '100%',
                    height: 430,
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              ) : (
                <div style={{
                  height: 430,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  color: '#b77aff',
                  gap: 12,
                }}>
                  <Gamepad2 size={70} />
                  Fotoğraf bulunmuyor
                </div>
              )}

              {photos.length > 1 && (
                <>
                  <button onClick={previousPhoto} style={arrowStyle}>
                    <ChevronLeft />
                  </button>
                  <button
                    onClick={nextPhoto}
                    style={{ ...arrowStyle, right: 12, left: 'auto' }}
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>

            {photos.length > 1 && (
              <div style={{
                display: 'flex',
                gap: 10,
                marginTop: 12,
                flexWrap: 'wrap',
              }}>
                {photos.map((photo, index) => (
                  <button
                    key={photo}
                    onClick={() => setPhotoIndex(index)}
                    style={{
                      width: 75,
                      height: 75,
                      padding: 0,
                      borderRadius: 10,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: photoIndex === index
                        ? '2px solid #b77aff'
                        : '1px solid #393044',
                      background: '#171321',
                    }}
                  >
                    <img
                      src={photo}
                      alt={`Ürün fotoğrafı ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section>
            <span style={{
              color: '#bd8cff',
              background: '#241735',
              padding: '7px 12px',
              borderRadius: 20,
              fontSize: 13,
            }}>
              {product.category}
            </span>

            <h1 style={{ fontSize: 32, marginTop: 20, marginBottom: 15 }}>
              {product.title}
            </h1>

            <div style={{
              fontSize: 34,
              color: '#c69aff',
              fontWeight: 800,
              marginBottom: 25,
            }}>
              {money(Number(product.price))}
            </div>

            <div style={panelStyle}>
              <h3>Ürün açıklaması</h3>
              <p style={{
                color: '#c5bdce',
                lineHeight: 1.8,
                whiteSpace: 'pre-wrap',
              }}>
                {product.description}
              </p>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '15px 0',
              borderBottom: '1px solid #302440',
            }}>
              <span style={{ color: '#aaa' }}>Stok durumu</span>
              <b>{product.stock > 0 ? `${product.stock} adet` : 'Stokta yok'}</b>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '15px 0',
              borderBottom: '1px solid #302440',
            }}>
              <span style={{ color: '#aaa' }}>Satıcı</span>
              <b>GameFrom satıcısı</b>
            </div>

            <button
              disabled={product.stock <= 0}
              onClick={() => alert('Sepet sistemi bir sonraki aşamada bağlanacak.')}
              style={{
                width: '100%',
                padding: 17,
                border: 0,
                borderRadius: 12,
                background: product.stock > 0
                  ? 'linear-gradient(90deg, #843cf5, #bd68ff)'
                  : '#555',
                color: 'white',
                fontSize: 16,
                fontWeight: 700,
                marginTop: 25,
                cursor: product.stock > 0 ? 'pointer' : 'not-allowed',
              }}
            >
              <ShoppingCart size={19} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              {product.stock > 0 ? 'Sepete ekle' : 'Stokta yok'}
            </button>

            <div style={{
              display: 'flex',
              gap: 18,
              marginTop: 25,
              color: '#bdb2ca',
              flexWrap: 'wrap',
            }}>
              <span><ShieldCheck size={17} /> Güvenli alışveriş</span>
              <span><Zap size={17} /> Dijital ürün</span>
            </div>
          </section>
        </div>

        {/* YORUMLAR */}
        <section style={{ marginTop: 55 }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageCircle color="#bd8cff" />
            Ürün yorumları ({comments.length})
          </h2>

          <div style={{ ...panelStyle, marginTop: 18 }}>
            <h3>Yorumunu paylaş</h3>

            {user ? (
              <form onSubmit={addComment}>
                <textarea
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Bu ürün hakkındaki düşüncelerini yaz..."
                  rows={4}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    background: '#0e0b16',
                    color: 'white',
                    border: '1px solid #49375e',
                    borderRadius: 10,
                    padding: 14,
                    resize: 'vertical',
                    fontSize: 15,
                    marginTop: 10,
                  }}
                />

                <button
                  type="submit"
                  disabled={commentLoading}
                  style={{
                    marginTop: 12,
                    padding: '12px 22px',
                    background: 'linear-gradient(90deg, #843cf5, #bd68ff)',
                    border: 0,
                    borderRadius: 10,
                    color: 'white',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {commentLoading ? 'Gönderiliyor...' : 'Yorum gönder'}
                </button>
              </form>
            ) : (
              <p style={{ color: '#c5bdce' }}>
                Yorum yazmak için <Link href="/login" style={{ color: '#bd8cff' }}>giriş yap</Link>.
              </p>
            )}

            {commentMessage && (
              <p style={{ color: '#c69aff', marginTop: 12 }}>
                {commentMessage}
              </p>
            )}
          </div>

          <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
            {comments.length === 0 ? (
              <div style={{ ...panelStyle, color: '#aaa' }}>
                Henüz yorum yapılmamış. İlk yorumu sen yaz!
              </div>
            ) : (
              comments.map(comment => (
                <article key={comment.id} style={panelStyle}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}>
                    <b>{comment.display_name}</b>
                    <span style={{ color: '#92869f', fontSize: 13 }}>
                      {new Date(comment.created_at).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                  <p style={{
                    color: '#d0c7d8',
                    lineHeight: 1.7,
                    whiteSpace: 'pre-wrap',
                  }}>
                    {comment.content}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* BENZER ÜRÜNLER */}
        <section style={{ marginTop: 55 }}>
          <h2>Benzer ürünler</h2>
          <p style={{ color: '#aaa', marginTop: -5 }}>
            Aynı kategorideki diğer ilanlara göz at.
          </p>

          {related.length === 0 ? (
            <div style={{ ...panelStyle, color: '#aaa', marginTop: 18 }}>
              Şimdilik bu kategoride başka ürün bulunmuyor.
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 18,
              marginTop: 20,
            }}>
              {related.map(item => {
                const image = item.image_urls?.[0] || item.image_url;

                return (
                  <Link
                    key={item.id}
                    href={`/product/${item.id}`}
                    style={{
                      background: '#171321',
                      border: '1px solid #302440',
                      borderRadius: 15,
                      overflow: 'hidden',
                      textDecoration: 'none',
                      color: 'white',
                    }}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={item.title}
                        style={{
                          width: '100%',
                          height: 170,
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    ) : (
                      <div style={{
                        height: 170,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#bd8cff',
                      }}>
                        <Gamepad2 size={45} />
                      </div>
                    )}

                    <div style={{ padding: 15 }}>
                      <div style={{
                        color: '#bd8cff',
                        fontSize: 12,
                        marginBottom: 8,
                      }}>
                        {item.category}
                      </div>
                      <h3 style={{ fontSize: 16, margin: '0 0 12px' }}>
                        {item.title}
                      </h3>
                      <b style={{ color: '#c69aff', fontSize: 19 }}>
                        {money(Number(item.price))}
                      </b>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

const headerLink: CSSProperties = {
  color: '#d6cadd',
  textDecoration: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 14,
};

const headerButton: CSSProperties = {
  background: 'transparent',
  border: '1px solid #49375e',
  borderRadius: 8,
  color: '#d6cadd',
  padding: '8px 11px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  cursor: 'pointer',
};

const arrowStyle: CSSProperties = {
  position: 'absolute',
  top: '50%',
  left: 12,
  transform: 'translateY(-50%)',
  width: 42,
  height: 42,
  borderRadius: '50%',
  border: '1px solid #5b4674',
  background: '#171321dd',
  color: 'white',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

