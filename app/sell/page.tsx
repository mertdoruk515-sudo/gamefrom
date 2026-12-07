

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
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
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

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);

    if (files.length > 5) {
      setMessage('En fazla 5 fotoğraf seçebilirsin.');
      e.target.value = '';
      return;
    }

    const valid = files.every((file) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    );

    if (!valid) {
      setMessage('Sadece JPG, PNG veya WEBP fotoğrafları yükleyebilirsin.');
      e.target.value = '';
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setMessage('Her fotoğraf en fazla 5 MB olabilir.');
      e.target.value = '';
      return;
    }

    setMessage('');
    setImages(files);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage('Bağlantı hatası. Tekrar deneyin.');
      return;
    }

    if (images.length > 5) {
      setMessage('En fazla 5 fotoğraf yükleyebilirsin.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/login');
        return;
      }

      const imageUrls: string[] = [];

      for (const file of images) {
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-');
        const path = `${user.id}/${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(path, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from('product-images')
          .getPublicUrl(path);

        imageUrls.push(data.publicUrl);
      }

      const { error } = await supabase.from('products').insert({
        seller_id: user.id,
        title,
        description,
        category,
        price: Number(price),
        stock: Number(stock),
        image_urls: imageUrls,
        image_url: imageUrls[0] || null,
      });

      if (error) throw error;

      setMessage('İlanın başarıyla gönderildi! Fotoğrafların yüklendi.');
      setTitle('');
      setDescription('');
      setPrice('');
      setStock('1');
      setImages([]);
    } catch (error) {
      setMessage(
        'Hata: ' +
          (error instanceof Error ? error.message : 'Bir sorun oluştu.')
      );
    } finally {
      setLoading(false);
    }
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

          <label>Ürün fotoğrafları (En fazla 5)</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImages}
          />

          <p>JPG, PNG veya WEBP. Her fotoğraf en fazla 5 MB.</p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '10px',
            marginTop: '12px'
          }}>
            {previews.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={`Fotoğraf ${index + 1}`}
                style={{
                  width: '100%',
                  height: '110px',
                  objectFit: 'cover',
                  borderRadius: '10px'
                }}
              />
            ))}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Yükleniyor...' : 'İlanı Yayınla'}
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

}
