
'use client';

import { useEffect, useState } from 'react';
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

const money = (n: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2,
  }).format(n);

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [photoIndex, setPhotoIndex] = useState(0);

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
        .eq('id', String(params.id))
        .maybeSingle();

      if (error) {
        setError('Ürün yüklenemedi: ' + error.message);
      } else if (!data) {
        setError('Bu ürün bulunamadı.');
      } else {
        setProduct(data as Product);
      }

      setLoading(false);
    }

    loadProduct();
  }, [params.id]);

  const photos = product
    ? product.image_urls?.length
      ? product.image_urls
      : product.image_url
        ? [product.image_url]
        : []
    : [];

  function previousPhoto() {
    setPhotoIndex((index) =>
      index === 0 ? photos.length - 1 : index - 1
    );
  }

  function nextPhoto() {
    setPhotoIndex((index) =>
      index === photos.length - 1 ? 0 : index + 1
    );
  }

  if (loading) {
    return (
      <main className="authPage">
        <div className="authCard">
          <h2>Ürün yükleniyor...</h2>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="authPage">
        <div className="authCard">
          <h2>Ürün bulunamadı</h2>
          <p>{error}</p>
          <Link href="/" style={{ color: '#b77aff' }}>
            Ana sayfaya dön
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: '#0b0912',
      color: 'white',
      padding: '30px 20px 70px'
    }}>
      <div style={{ maxWidth: 1150, margin: 'auto' }}>
        <Link
          href="/"
          style={{
            color: '#c39aff',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 30,
            textDecoration: 'none'
          }}
        >
          <ArrowLeft size={18} /> Ana sayfaya dön
        </Link>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: 35
        }}>
          <section>
            <div style={{
              background: '#171321',
              border: '1px solid #302440',
              borderRadius: 18,
              overflow: 'hidden',
              position: 'relative',
              minHeight: 320
            }}>
              {photos.length > 0 ? (
                <img
                  src={photos[photoIndex]}
                  alt={product.title}
                  style={{
                    width: '100%',
                    height: 430,
                    objectFit: 'contain',
                    display: 'block'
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
                  gap: 12
                }}>
                  <Gamepad2 size={70} />
                  Fotoğraf bulunmuyor
                </div>
              )}

              {photos.length > 1 && (
                <>
                  <button
                    onClick={previousPhoto}
                    style={arrowStyle}
                    aria-label="Önceki fotoğraf"
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    onClick={nextPhoto}
                    style={{ ...arrowStyle, right: 12, left: 'auto' }}
                    aria-label="Sonraki fotoğraf"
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
                flexWrap: 'wrap'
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
                      background: '#171321'
                    }}
                  >
                    <img
                      src={photo}
                      alt={`Ürün fotoğrafı ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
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
              fontSize: 13
            }}>
              {product.category}
            </span>

            <h1 style={{
              fontSize: 32,
              marginTop: 20,
              marginBottom: 15
            }}>
              {product.title}
            </h1>

            <div style={{
              fontSize: 34,
              color: '#c69aff',
              fontWeight: 800,
              marginBottom: 25
            }}>
              {money(Number(product.price))}
            </div>

            <div style={{
              background: '#171321',
              border: '1px solid #302440',
              borderRadius: 15,
              padding: 20,
              marginBottom: 20
            }}>
              <h3>Ürün açıklaması</h3>
              <p style={{
                color: '#c5bdce',
                lineHeight: 1.8,
                whiteSpace: 'pre-wrap'
              }}>
                {product.description}
              </p>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '15px 0',
              borderBottom: '1px solid #302440'
            }}>
              <span style={{ color: '#aaa' }}>Stok durumu</span>
              <b>{product.stock > 0 ? `${product.stock} adet` : 'Stokta yok'}</b>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '15px 0',
              borderBottom: '1px solid #302440'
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
                cursor: product.stock > 0 ? 'pointer' : 'not-allowed'
              }}
            >
              <ShoppingCart
                size={19}
                style={{ verticalAlign: 'middle', marginRight: 8 }}
              />
              {product.stock > 0 ? 'Sepete ekle' : 'Stokta yok'}
            </button>

            <div style={{
              display: 'flex',
              gap: 18,
              marginTop: 25,
              color: '#bdb2ca',
              flexWrap: 'wrap'
            }}>
              <span><ShieldCheck size={17} /> Güvenli alışveriş</span>
              <span><Zap size={17} /> Dijital ürün</span>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

const arrowStyle: React.CSSProperties = {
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
  justifyContent: 'center'
};
