
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';

type Product = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  price: number;
  image_url?: string;
  image_urls?: string[];
  images?: string[];
};

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadProduct() {
      if (!supabase || !id) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        setProduct(data as Product);
      }

      setLoading(false);
    }

    loadProduct();
  }, [id]);

  const images = product
    ? [
        ...(Array.isArray(product.image_urls) ? product.image_urls : []),
        ...(Array.isArray(product.images) ? product.images : []),
        ...(product.image_url ? [product.image_url] : []),
      ].filter((value, index, array) =>
        typeof value === 'string' &&
        value.length > 0 &&
        array.indexOf(value) === index
      ).slice(0, 5)
    : [];

  function addToCart() {
    if (!product) return;

    try {
      const cart = JSON.parse(
        localStorage.getItem('gamefrom-cart') || '[]'
      );

      const existing = cart.find(
        (item: { id: string }) => item.id === product.id
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image: images[0] || '',
          quantity: 1,
        });
      }

      localStorage.setItem('gamefrom-cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('gamefrom-cart-updated'));

      setMessage('Ürün sepetine eklendi!');
      setTimeout(() => setMessage(''), 2500);
    } catch {
      setMessage('Sepete eklenirken bir hata oluştu.');
    }
  }

  if (loading) {
    return <main className="detail-page">İlan yükleniyor...</main>;
  }

  if (!product) {
    return (
      <main className="detail-page">
        <h2>İlan bulunamadı</h2>
        <Link href="/">Ana sayfaya dön</Link>
      </main>
    );
  }

  return (
    <main className="detail-page">
      <header className="detail-header">
        <Link href="/" className="detail-logo">GF <span>GAMEFROM</span></Link>
        <Link href="/cart" className="detail-cart">🛒 Sepetim</Link>
      </header>

      <div className="detail-container">
        <Link href="/" className="detail-back">← İlanlara geri dön</Link>

        <div className="detail-grid">
          <section className="detail-gallery">
            <div className="detail-main-image">
              {images[selectedImage] ? (
                <img src={images[selectedImage]} alt={product.title} />
              ) : (
                <div className="detail-no-image">🎮 Fotoğraf bulunmuyor</div>
              )}
            </div>

            {images.length > 1 && (
              <div className="detail-thumbnails">
                {images.map((image, index) => (
                  <button
                    key={image}
                    className={selectedImage === index ? 'active' : ''}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img src={image} alt={`Ürün fotoğrafı ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="detail-info">
            <span className="detail-category">
              {product.category || 'Oyun İlanı'}
            </span>

            <h1>{product.title}</h1>

            <div className="detail-price">
              {Number(product.price).toLocaleString('tr-TR')} TL
            </div>

            <div className="detail-divider" />

            <h3>Ürün Açıklaması</h3>
            <p className="detail-description">
              {product.description || 'Bu ilan için henüz açıklama eklenmemiş.'}
            </p>

            <div className="detail-security">
              <span>🛡️</span>
              <div>
                <strong>GameFrom Güvenli Alışveriş</strong>
                <p>Güvenli alışveriş özellikleri hazırlanıyor.</p>
              </div>
            </div>

            <button className="detail-add-button" onClick={addToCart}>
              🛒 SEPETE EKLE
            </button>

            {message && <div className="detail-message">{message}</div>}

            <button
              className="detail-buy-button"
              onClick={() => router.push('/cart')}
            >
              SEPETİME GİT
            </button>
          </section>
        </div>
      </div>

      <style jsx>{`
        .detail-page {
          min-height: 100vh;
          background: #090914;
          color: white;
          font-family: Arial, sans-serif;
        }
        .detail-header {
          height: 75px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #29243e;
          background: #10101d;
        }
        .detail-logo {
          color: #a78bfa;
          font-size: 25px;
          font-weight: 900;
          text-decoration: none;
        }
        .detail-logo span {
          color: white;
          font-size: 17px;
          margin-left: 7px;
        }
        .detail-cart {
          color: white;
          text-decoration: none;
          border: 1px solid #7547d8;
          padding: 12px 18px;
          border-radius: 9px;
        }
        .detail-container {
          max-width: 1150px;
          margin: 35px auto;
          padding: 0 20px;
        }
        .detail-back {
          display: inline-block;
          color: #b8a2f7;
          text-decoration: none;
          margin-bottom: 25px;
        }
        .detail-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 45px;
        }
        .detail-main-image {
          width: 100%;
          height: 440px;
          background: #171525;
          border: 1px solid #30264c;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .detail-main-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .detail-no-image {
          color: #aaa;
          font-size: 20px;
        }
        .detail-thumbnails {
          display: flex;
          gap: 10px;
          margin-top: 13px;
        }
        .detail-thumbnails button {
          width: 75px;
          height: 70px;
          padding: 3px;
          background: #171525;
          border: 2px solid #30264c;
          border-radius: 9px;
          cursor: pointer;
        }
        .detail-thumbnails button.active {
          border-color: #a78bfa;
        }
        .detail-thumbnails img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 5px;
        }
        .detail-info {
          background: #11101e;
          border: 1px solid #30264c;
          border-radius: 16px;
          padding: 30px;
          height: fit-content;
        }
        .detail-category {
          color: #b69aff;
          background: #241a3e;
          padding: 8px 13px;
          border-radius: 20px;
          font-size: 12px;
        }
        .detail-info h1 {
          font-size: 29px;
          line-height: 1.3;
          margin: 23px 0;
        }
        .detail-price {
          color: #b69aff;
          font-size: 34px;
          font-weight: 900;
        }
        .detail-divider {
          height: 1px;
          background: #30264c;
          margin: 25px 0;
        }
        .detail-info h3 {
          font-size: 17px;
        }
        .detail-description {
          color: #c4c0d2;
          line-height: 1.8;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .detail-security {
          display: flex;
          gap: 13px;
          background: #1b1830;
          border: 1px solid #3b2c63;
          border-radius: 10px;
          padding: 15px;
          margin: 25px 0;
        }
        .detail-security > span {
          font-size: 25px;
        }
        .detail-security p {
          color: #aaa;
          font-size: 12px;
          margin-bottom: 0;
        }
        .detail-add-button,
        .detail-buy-button {
          width: 100%;
          padding: 16px;
          border: none;
          border-radius: 9px;
          font-weight: 900;
          cursor: pointer;
          margin-top: 10px;
        }
        .detail-add-button {
          color: white;
          background: linear-gradient(90deg, #7139d5, #a855f7);
        }
        .detail-buy-button {
          color: #d8c8ff;
          background: #211936;
          border: 1px solid #7046bd;
        }
        .detail-message {
          color: #a7f3d0;
          margin-top: 12px;
          text-align: center;
        }
        @media (max-width: 750px) {
          .detail-grid {
            grid-template-columns: 1fr;
            gap: 25px;
          }
          .detail-main-image {
            height: 300px;
          }
          .detail-info {
            padding: 22px;
          }
          .detail-info h1 {
            font-size: 23px;
          }
        }
      `}</style>
    </main>
  );
}
