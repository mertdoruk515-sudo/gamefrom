
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function SellPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Oyun Parası');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('1');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) {
      router.replace('/login');
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.replace('/login');
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage('Bağlantı hatası. Tekrar deneyin.');
      return;
    }

    setLoading(true);
    setMessage('');

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace('/login');
      return;
    }

    const { error } = await supabase.from('products').insert({
      seller_id: user.id,
      title,
      description,
      category,
      price: Number(price),
      stock: Number(stock),
    });

    setLoading(false);

    if (error) {
      setMessage('Hata: ' + error.message);
      return;
    }

    setMessage('İlanın başarıyla gönderildi! Onay bekliyor.');
    setTitle('');
    setDescription('');
    setPrice('');
    setStock('1');
  }

  return (
    <main className="authPage">
      <div className="authCard">
        <h1>GAMEFROM</h1>
        <h2>Ürün İlanı Oluştur</h2>
        <p>Ürün bilgilerini doldur ve ilanını gönder.</p>

        <form onSubmit={handleSubmit}>
          <label>Ürün başlığı</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Örn: 1000 Valorant VP"
            required
          />

          <label>Kategori</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Oyun Parası</option>
            <option>Oyun Hesapları</option>
            <option>Skin & Item</option>
          </select>

          <label>Açıklama</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ürünün detaylarını yaz..."
            required
          />

          <label>Fiyat (TL)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Örn: 250"
            required
          />

          <label>Stok adedi</label>
          <input
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Gönderiliyor...' : 'İlanı Yayınla'}
          </button>
        </form>

        {message && <p>{message}</p>}

        <a href="/" style={{ color: '#b77aff' }}>
          Ana sayfaya dön
        </a>
      </div>
    </main>
  );
}
