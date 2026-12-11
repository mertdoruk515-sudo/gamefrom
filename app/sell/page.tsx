
'use client';

import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import {
  Gamepad2, Coins, ShieldCheck, Gem, ImagePlus,
  CheckCircle2, ArrowLeft
} from 'lucide-react';

const GAMES = [
  'Valorant',
  'PUBG Mobile',
  'Counter-Strike 2',
  'GTA V',
  'Minecraft',
  'Fortnite',
  'Roblox',
  'Free Fire',
  'Apex Legends',
  'League of Legends',
  'Elden Ring',
  'Cyberpunk 2077',
  'Diğer',
];

const CATEGORIES = [
  { name: 'Oyun Parası', icon: Coins, emoji: '🪙', desc: 'VP, UC, RP, Robux ve oyun paraları' },
  { name: 'Oyun Hesapları', icon: ShieldCheck, emoji: '🎮', desc: 'Oyun hesaplarını satışa çıkar' },
  { name: 'Skin & Item', icon: Gem, emoji: '💎', desc: 'Skin, kostüm ve özel itemler' },
];

const DETAILS: Record<string, Record<string, string[]>> = {
  Valorant: {
    'Oyun Parası': ['Valorant VP'],
    'Oyun Hesapları': ['Valorant hesap', 'Rank hesabı', 'Yüksek seviyeli hesap'],
    'Skin & Item': ['Silah skinleri', 'Bıçak skinleri', 'Skin koleksiyonu'],
  },
  'PUBG Mobile': {
    'Oyun Parası': ['PUBG UC'],
    'Oyun Hesapları': ['PUBG hesap', 'Yüksek seviyeli hesap'],
    'Skin & Item': ['Silah skinleri', 'Kıyafet ve kostümler', 'Araç skinleri'],
  },
  'Counter-Strike 2': {
    'Oyun Parası': ['Oyun içi bakiye'],
    'Oyun Hesapları': ['CS2 hesap'],
    'Skin & Item': ['Bıçak skinleri', 'Silah skinleri', 'Eldivenler', 'Sticker ve itemler'],
  },
  'League of Legends': {
    'Oyun Parası': ['RP'],
    'Oyun Hesapları': ['LoL hesap', 'Rank hesabı'],
    'Skin & Item': ['Şampiyon skinleri', 'Kostümler'],
  },
  Fortnite: {
    'Oyun Parası': ['V-Papel'],
    'Oyun Hesapları': ['Fortnite hesap'],
    'Skin & Item': ['Karakter kostümleri', 'Kazmalar', 'Kaplamalar'],
  },
  Roblox: {
    'Oyun Parası': ['Robux'],
    'Oyun Hesapları': ['Roblox hesap'],
    'Skin & Item': ['Avatar itemleri', 'Limited itemler'],
  },
  'Free Fire': {
    'Oyun Parası': ['Elmas'],
    'Oyun Hesapları': ['Free Fire hesap'],
    'Skin & Item': ['Silah skinleri', 'Karakter ve kostümler'],
  },
  'GTA V': {
    'Oyun Parası': ['GTA oyun parası'],
    'Oyun Hesapları': ['GTA hesap'],
    'Skin & Item': ['Araçlar', 'Özel itemler'],
  },
  Minecraft: {
    'Oyun Parası': ['Sunucu bakiyesi'],
    'Oyun Hesapları': ['Minecraft hesap'],
    'Skin & Item': ['Skinler', 'Oyun içi itemler'],
  },
  'Apex Legends': {
    'Oyun Parası': ['Apex Coins'],
    'Oyun Hesapları': ['Apex hesap'],
    'Skin & Item': ['Karakter skinleri', 'Silah skinleri'],
  },
  'Elden Ring': {
    'Oyun Parası': ['Oyun içi eşya ve kaynak'],
    'Oyun Hesapları': ['Elden Ring hesap'],
    'Skin & Item': ['Silahlar', 'Zırhlar', 'Eşyalar'],
  },
  'Cyberpunk 2077': {
    'Oyun Parası': ['Eurodollar'],
    'Oyun Hesapları': ['Cyberpunk hesap'],
    'Skin & Item': ['Silahlar', 'Ekipmanlar'],
  },
  'Diğer': {
    'Oyun Parası': ['Oyun parası'],
    'Oyun Hesapları': ['Oyun hesabı'],
    'Skin & Item': ['Skin', 'Item', 'Kostüm'],
  },
};

const weaponGroups = {
  Tabancalar: ['Glock-18','USP-S','P2000','P250','Desert Eagle','Dual Berettas','Five-SeveN','Tec-9','CZ75-Auto','R8 Revolver'],
  Tüfekler: ['AK-47','M4A4','M4A1-S','FAMAS','Galil AR','AUG','SG 553','AWP','SSG 08','SCAR-20','G3SG1'],
  SMG: ['MAC-10','MP9','MP7','MP5-SD','UMP-45','P90','PP-Bizon'],
  Ağır: ['Nova','XM1014','MAG-7','Sawed-Off','M249','Negev'],
  Bıçaklar: ['Bayonet','Bowie Knife','Butterfly Knife','Classic Knife','Falchion Knife','Flip Knife','Gut Knife','Huntsman Knife','Karambit','Kukri Knife','M9 Bayonet','Navaja Knife','Nomad Knife','Paracord Knife','Shadow Daggers','Skeleton Knife','Stiletto Knife','Survival Knife','Talon Knife','Ursus Knife'],
  Eldivenler: ['Sport Gloves','Driver Gloves','Hand Wraps','Moto Gloves','Specialist Gloves','Hydra Gloves','Bloodhound Gloves','Broken Fang Gloves'],
  Diğer: ['Zeus x27','Sticker','Charm','Ajan','Kasa','Anahtar','Müzik Kiti','Graffiti','Pin','Name Tag']
};

export default function SellPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Oyun Parası');
  const [game, setGame] = useState('Valorant');
  const [detailType, setDetailType] = useState('Valorant VP');
  const [model, setModel] = useState('');
  const [skin, setSkin] = useState('');
  const [wear, setWear] = useState('');
  const [floatValue, setFloatValue] = useState('');
  const [variant, setVariant] = useState('');
  const isCS2 = game === 'Counter-Strike 2' && category === 'Skin & Item';
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('1');
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const numericPrice = Number(price);
  const commission = numericPrice > 0 ? numericPrice * 0.05 : 0;
  const sellerEarnings = numericPrice > 0 ? numericPrice * 0.95 : 0;

  const money = (amount: number) =>
    amount.toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const finalDescription =
    `Ürün türü: ${detailType}\n\n${isCS2 ? [
      `Model: ${model}`, `Skin / eşya: ${skin.trim()}`,
      wear && `Aşınma: ${wear}`, floatValue !== '' && `Float: ${floatValue}`,
      variant && `Özellik: ${variant}`
    ].filter(Boolean).join('\n') + '\n\n' : ''}${description.trim()}`;

  const descriptionLength = Array.from(description.trim()).length;
  const descriptionLimit = 5000 - Array.from(finalDescription).length + descriptionLength;

  const availableDetails = DETAILS[game]?.[category] || ['Diğer'];

  useEffect(() => {
    if (!supabase) {
      router.replace('/login');
      return;
    }

    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) router.replace('/login');
    });
  }, [router]);

  useEffect(() => {
    const urls = images.map(file => URL.createObjectURL(file));
    setPreviews(urls);

    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [images]);

  useEffect(() => {
    const options = DETAILS[game]?.[category] || ['Diğer'];
    setDetailType(options[0]);
    setModel(''); setSkin(''); setWear(''); setFloatValue(''); setVariant('');
  }, [game, category]);

  function showMessage(text: string, type: 'success' | 'error' = 'error') {
    setMessage(text);
    setMessageType(type);
  }

  function handleImages(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);

    if (files.length + images.length > 5) {
      showMessage('En fazla 5 fotoğraf seçebilirsin.');
      e.target.value = '';
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (files.some(file => !validTypes.includes(file.type))) {
      showMessage('Sadece JPG, PNG veya WEBP fotoğrafları yükleyebilirsin.');
      e.target.value = '';
      return;
    }

    if (files.some(file => file.size > 5 * 1024 * 1024)) {
      showMessage('Her fotoğraf en fazla 5 MB olabilir.');
      e.target.value = '';
      return;
    }

    setMessage('');
    setImages(current => [...current, ...files]);
    e.target.value = '';
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      showMessage('Supabase bağlantısı kurulamadı.');
      return;
    }

    if (loading) return;

    if (Array.from(title.trim()).length < 3 || Array.from(title.trim()).length > 150) {
      showMessage('İlan başlığı 3 ile 150 karakter arasında olmalıdır.');
      return;
    }

    if (descriptionLength < 10 || descriptionLength > descriptionLimit) {
      showMessage(`Ürün açıklaman ${10} ile ${descriptionLimit} karakter arasında olmalıdır. Ürün türü bu sayıya dahil değildir.`);
      return;
    }

    if (!game || !category || !detailType) {
      showMessage('Oyun ve ürün türü seçmelisin.');
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 0.01 || numericPrice > 1000000 || !/^\d+(?:\.\d{1,2})?$/.test(price)) {
      showMessage('Fiyat 0,01 ile 1.000.000 TL arasında ve en fazla iki ondalık basamaklı olmalıdır.');
      return;
    }

    if (!stock.trim() || !Number.isInteger(Number(stock)) || Number(stock) < 0 || Number(stock) > 100000) {
      showMessage('Stok 0 ile 100.000 arasında tam sayı olmalıdır.');
      return;
    }

    if (isCS2 && (!model || !skin.trim())) {
      showMessage('CS2 eşya modelini ve skin veya eşya adını gir.');
      return;
    }
    if (isCS2 && floatValue !== '' && (!Number.isFinite(Number(floatValue)) || Number(floatValue) < 0 || Number(floatValue) > 1)) {
      showMessage('Float değeri 0 ile 1 arasında olmalı.');
      return;
    }
    setLoading(true);
    setMessage('');

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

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

      const { error: insertError } = await supabase
        .from('products')
        .insert({
          seller_id: user.id,
          title: title.trim(),
          description: finalDescription,
          category,
          game,
          price: numericPrice,
          stock: Number(stock),
          image_urls: imageUrls,
          image_url: imageUrls[0] || null,
        });

      if (insertError) throw insertError;

      showMessage('İlanın başarıyla gönderildi! Yönetici onayı bekliyor. Onaylandıktan sonra yayınlanacak.', 'success');

      setTitle('');
      setDescription('');
      setCategory('Oyun Parası');
      setGame('Valorant');
      setDetailType('Valorant VP');
      setPrice('');
      setStock('1');
      setImages([]);
      setModel(''); setSkin(''); setWear(''); setFloatValue(''); setVariant('');


    } catch (error) {
      console.error('İlan oluşturma hatası:', error);

      showMessage(
        'İlan oluşturulamadı: ' +
        (error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Bilinmeyen hata.')
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="sellPage">
      <div className="sellContainer">

        <header className="sellHeader">
          <Link href="/" className="sellBrand">
            <img src="/gamefrom-logo.png" alt="GameFrom" />
          </Link>
          <Link href="/" className="backLink">
            <ArrowLeft size={16} /> Ana sayfa
          </Link>
        </header>

        <section className="intro">
          <div className="eyebrow">GAMEFROM SATICI MERKEZİ</div>
          <h1>Yeni ilanını <span>oluştur.</span></h1>
          <p>Önce oyununu, sonra satacağın ürün türünü seç. İlanını incelemeye gönder; onaylandıktan sonra yayınlansın.</p>
        </section>

        <div className="contentGrid">
          <form className="sellCard" onSubmit={handleSubmit}>

            {/* 01 OYUN SEÇİMİ */}
            <div className="sectionTitle">
              <div className="sectionNumber">01</div>
              <div>
                <h2>Hangi oyunda satış yapıyorsun?</h2>
                <p>İlanının ait olduğu oyunu seç.</p>
              </div>
            </div>

            <div className="gameGrid">
              {GAMES.map(item => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setGame(item)}
                  className={`gameOption ${game === item ? 'selected' : ''}`}
                >
                  <Gamepad2 size={19} />
                  <span>{item}</span>
                  {game === item && <CheckCircle2 size={17} />}
                </button>
              ))}
            </div>

            {/* 02 ÜRÜN TÜRÜ */}
            <div className="divider" />

            <div className="sectionTitle">
              <div className="sectionNumber">02</div>
              <div>
                <h2>Ne satıyorsun?</h2>
                <p>Ürününün kategorisini seç.</p>
              </div>
            </div>

            <div className="categoryGrid">
              {CATEGORIES.map(item => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    key={item.name}
                    onClick={() => setCategory(item.name)}
                    className={`categoryOption ${category === item.name ? 'selected' : ''}`}
                  >
                    <Icon size={27} />
                    <strong>{item.name}</strong>
                    <small>{item.desc}</small>
                    {category === item.name && <CheckCircle2 size={18} />}
                  </button>
                );
              })}
            </div>

            {/* 03 ÜRÜN DETAYI */}
            <div className="field">
              <label>ÜRÜNÜNÜN TÜRÜ / DETAYI</label>
              <select
                value={detailType}
                onChange={e => setDetailType(e.target.value)}
                required
              >
                {availableDetails.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <small>
                {game} için {category} kategorisindeki ürün türünü seç.
              </small>
            </div>

            <div className="divider" />

            {isCS2 && <section>
              <div className="sectionTitle"><div><h2>CS2 eşya bilgileri</h2><p>Alıcıların filtrelerle ilanını bulabilmesi için bilgileri doğru gir.</p></div></div>
              <div className="field"><label>SİLAH / BIÇAK / EŞYA MODELİ</label>
                <select required value={model} onChange={e => {setModel(e.target.value); setSkin(''); setWear(''); setFloatValue(''); setVariant('');}}>
                  <option value="">Model seç</option>
                  {Object.entries(weaponGroups).map(([group, items]) => <optgroup key={group} label={group}>{items.map(item => <option key={item} value={item}>{item}</option>)}</optgroup>)}
                </select>
              </div>
              <div className="field"><label>SKIN / EŞYA ADI</label><input required maxLength={150} value={skin} onChange={e => setSkin(e.target.value)} placeholder="Örn: Redline, Doppler, Fade" /></div>
              <div className="field"><label>AŞINMA DURUMU</label><select value={wear} onChange={e => setWear(e.target.value)}><option value="">Uygulanamaz / belirtilmedi</option>{['Factory New','Minimal Wear','Field-Tested','Well-Worn','Battle-Scarred'].map(w => <option key={w}>{w}</option>)}</select></div>
              <div className="field"><label>FLOAT DEĞERİ (İSTEĞE BAĞLI)</label><input type="number" min="0" max="1" step="any" value={floatValue} onChange={e => setFloatValue(e.target.value)} placeholder="0.012345" /></div>
              <div className="field"><label>ÖZEL ÖZELLİK</label><select value={variant} onChange={e => setVariant(e.target.value)}><option value="">Standart / uygulanamaz</option><option>StatTrak™</option><option>Souvenir</option></select></div>
              <div className="divider" />
            </section>}

            {/* 04 ÜRÜN BİLGİLERİ */}
            <div className="sectionTitle">
              <div className="sectionNumber">03</div>
              <div>
                <h2>Ürün bilgileri</h2>
                <p>İlanının başlığını ve açıklamasını oluştur.</p>
              </div>
            </div>

            <div className="selectedSummary">
              <span>Seçtiğin oyun</span>
              <strong>{game}</strong>
              <span>Seçtiğin kategori</span>
              <strong>{category}</strong>
              <span>Ürün türü</span>
              <strong>{detailType}</strong>
            </div>

            <div className="field">
              <label>İLAN BAŞLIĞI</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={`Örn: ${detailType} - Hızlı Teslimat`}
                maxLength={150}
                required
              />
              <small>Alıcıların dikkatini çekecek açık bir başlık kullan.</small>
            </div>

            <div className="field">
              <label>ÜRÜN AÇIKLAMASI</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ürünün özelliklerini, teslimat bilgilerini ve alıcının bilmesi gereken detayları yaz..."
                rows={6}
                maxLength={Math.max(0, descriptionLimit)}
                required
              />
              <small style={{color: descriptionLength < 10 ? '#ffb3c1' : '#a5e5b9'}}>{descriptionLength}/{descriptionLimit} karakter · En az 10 karakter (ürün bilgileri hariç)</small>
            </div>

            <div className="divider" />

            {/* 05 FİYAT VE STOK */}
            <div className="sectionTitle">
              <div className="sectionNumber">04</div>
              <div>
                <h2>Fiyat ve stok</h2>
                <p>Satış fiyatını ve mevcut miktarı belirle.</p>
              </div>
            </div>

            <div className="twoColumns">
              <div className="field">
                <label>SATIŞ FİYATI (₺)</label>
                <input
                  type="number"
                  min="0.01"
                   max="1000000"
                  step="0.01"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  placeholder="250"
                  required
                />
              </div>

              <div className="field">
                <label>STOK ADEDİ</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={e => setStock(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="commissionBox">
              <div className="commissionRow">
                <span>GameFrom komisyonu (%5)</span>
                <strong>{money(commission)} TL</strong>
              </div>
              <div className="commissionRow sellerEarnings">
                <span>Satıştan eline geçecek tutar</span>
                <strong>{money(sellerEarnings)} TL</strong>
              </div>
              <p>Her satışta ürün fiyatının %5'i platform komisyonu olarak hesaplanır.</p>
            </div>

            <div className="divider" />

            {/* 06 FOTOĞRAFLAR */}
            <div className="sectionTitle">
              <div className="sectionNumber">05</div>
              <div>
                <h2>Ürün görselleri</h2>
                <p>İlanına en fazla 5 fotoğraf ekleyebilirsin.</p>
              </div>
            </div>

            <label className="uploadArea">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImages}
                hidden
              />
              <ImagePlus size={32} />
              <strong>Fotoğraf seçmek için tıkla</strong>
              <span>JPG, PNG veya WEBP · En fazla 5 fotoğraf · Her biri 5 MB</span>
            </label>

            {previews.length > 0 && (
              <div className="previewGrid">
                {previews.map((src, index) => (
                  <div className="previewItem" key={src}>
                    <img src={src} alt={`Ürün fotoğrafı ${index + 1}`} />
                    <button
                      type="button"
                      className="removeImage"
                      onClick={() =>
                        setImages(current => current.filter((_, i) => i !== index))
                      }
                    >
                      ×
                    </button>
                    {index === 0 && <span className="mainPhoto">Kapak</span>}
                  </div>
                ))}
              </div>
            )}

            <div className="photoCount">
              {images.length}/5 fotoğraf seçildi
            </div>

            {message && (
              <div className={`message ${messageType}`}>
                {message}
              </div>
            )}

            <button className="submitButton" type="submit" disabled={loading}>
              {loading ? 'İlanın gönderiliyor...' : 'İlanı Onaya Gönder →'}
            </button>

            <p className="secureText">
              İlanın yönetici onayından sonra yayınlanacaktır.
            </p>
          </form>

          <aside className="sidePanel">
            <div className="sideCard">
              <div className="sideIcon">✦</div>
              <h3>Daha iyi ilan, daha fazla ilgi.</h3>
              <p>Doğru oyun ve kategori seçimi, alıcıların ürününü daha kolay bulmasını sağlar.</p>

              <div className="tip">
                <span>01</span>
                <div>
                  <strong>Doğru oyunu seç</strong>
                  <p>İlanını ait olduğu oyuna ekle.</p>
                </div>
              </div>

              <div className="tip">
                <span>02</span>
                <div>
                  <strong>Doğru ürün türünü seç</strong>
                  <p>VP, UC, hesap veya skin kategorisini belirle.</p>
                </div>
              </div>

              <div className="tip">
                <span>03</span>
                <div>
                  <strong>Kaliteli görsel kullan</strong>
                  <p>Ürünün fotoğraflarını ekle.</p>
                </div>
              </div>
            </div>

            <div className="helpCard">
              <span>GAMEFROM</span>
              <h3>Oyuncuların pazaryeri.</h3>
              <p>İlanını oluştur, oyuncularla buluş.</p>
            </div>
          </aside>
        </div>
      </div>

      <style jsx>{`
        .sellPage {
          min-height:100vh;
          background:#090910;
          color:#f5f3ff;
          padding:0 20px 70px;
        }
        .sellContainer {max-width:1120px;margin:auto}
        .sellHeader {
          height:65px;display:flex;align-items:center;
          justify-content:space-between;border-bottom:1px solid #242233;
        }
        .sellBrand {display:flex;align-items:center;width:110px;height:44px;overflow:hidden}
        .sellBrand img {width:110px;height:36px;object-fit:contain;object-position:left}
        .backLink {color:#aaa5bd;text-decoration:none;font-size:14px;display:flex;gap:7px;align-items:center}
        .backLink:hover {color:#bd96ff}
        .intro {padding:45px 0 30px}
        .eyebrow {color:#ae83ff;font-size:11px;font-weight:800;letter-spacing:2px;margin-bottom:15px}
        .intro h1 {font-size:clamp(32px,5vw,48px);line-height:1.15;letter-spacing:-1.5px;margin:0;font-weight:900}
        .intro h1 span {color:#a879ff}
        .intro>p {color:#9994aa;max-width:580px;line-height:1.7;font-size:15px;margin-top:14px}
        .contentGrid {display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:22px;align-items:start}
        .sellCard,.sideCard,.helpCard {background:#11111c;border:1px solid #28253a;border-radius:18px}
        .sellCard {padding:28px}
        .sectionTitle {display:flex;align-items:center;gap:14px;margin-bottom:25px}
        .sectionNumber {width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#211832;color:#b78aff;font-weight:900;font-size:13px;flex-shrink:0}
        .sectionTitle h2 {margin:0 0 5px;font-size:18px}
        .sectionTitle p {margin:0;color:#858095;font-size:12px;line-height:1.5}
        .gameGrid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
        .gameOption {
          min-width:0;display:flex;align-items:center;gap:8px;
          padding:13px 10px;border:1px solid #302c43;
          border-radius:10px;background:#0b0b14;color:#c8c2d8;
          font-size:12px;font-weight:700;cursor:pointer;text-align:left;
        }
        .gameOption span {flex:1}
        .gameOption.selected,.categoryOption.selected {
          border-color:#9865f5;background:#211832;color:#d5baff;
        }
        .gameOption:hover,.categoryOption:hover {border-color:#9865f5}
        .categoryGrid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:25px}
        .categoryOption {
          position:relative;display:flex;flex-direction:column;align-items:flex-start;
          gap:9px;padding:17px 12px;border:1px solid #302c43;
          border-radius:12px;background:#0b0b14;color:#c8c2d8;
          text-align:left;cursor:pointer;min-width:0;
        }
        .categoryOption strong {font-size:13px}
        .categoryOption small {font-size:10px;color:#898399;line-height:1.5}
        .categoryOption>svg:last-child {position:absolute;right:9px;top:9px;color:#b78aff}
        .selectedSummary {display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#191426;border:1px solid #493568;padding:15px;border-radius:12px;margin-bottom:24px}
        .selectedSummary span {font-size:11px;color:#9990aa}
        .selectedSummary strong {font-size:12px;color:#d4baff;text-align:right}
        .field {margin-bottom:23px}
        .field label {display:block;color:#c8c2d8;font-size:11px;font-weight:800;letter-spacing:1px;margin-bottom:10px}
        .field input,.field select,.field textarea {
          width:100%;box-sizing:border-box;border:1px solid #302c43;
          background:#0b0b14;color:white;padding:15px;border-radius:10px;
          outline:none;font:inherit;font-size:14px;
        }
        .field input:focus,.field select:focus,.field textarea:focus {border-color:#9865f5}
        .field input::placeholder,.field textarea::placeholder {color:#656074}
        .field textarea {resize:vertical;min-height:130px;line-height:1.6}
        .field small {display:block;color:#777286;font-size:11px;margin-top:8px}
        .twoColumns {display:grid;grid-template-columns:1fr 1fr;gap:15px}
        .divider {height:1px;background:#28253a;margin:30px 0}
        .commissionBox {background:#191426;border:1px solid #493568;border-radius:12px;padding:17px;margin:-5px 0 25px}
        .commissionRow {display:flex;justify-content:space-between;gap:10px;color:#aaa2bb;font-size:12px;padding:8px 0}
        .commissionRow strong {color:#f0eaff;white-space:nowrap}
        .sellerEarnings {border-top:1px solid #3a2c50;margin-top:8px;padding-top:15px}
        .sellerEarnings strong {color:#a8f0bd;font-size:17px}
        .commissionBox>p {color:#898399;font-size:11px;line-height:1.5;margin:12px 0 0}
        .uploadArea {min-height:145px;border:1px dashed #66518f;background:#171322;border-radius:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;cursor:pointer;padding:18px;color:#c5a6ff}
        .uploadArea:hover {border-color:#b38aff;background:#1c162b}
        .uploadArea strong {font-size:14px;color:white}
        .uploadArea span {color:#898399;font-size:11px}
        .previewGrid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:17px}
        .previewItem {height:115px;position:relative;border-radius:10px;overflow:hidden;background:#080810;border:1px solid #302c43}
        .previewItem img {width:100%;height:100%;object-fit:cover}
        .removeImage {position:absolute;top:6px;right:6px;border:none;background:#17111f;color:white;width:25px;height:25px;border-radius:50%;cursor:pointer;font-size:19px}
        .mainPhoto {position:absolute;bottom:6px;left:6px;background:#8854e8;color:white;font-size:10px;padding:4px 7px;border-radius:5px}
        .photoCount {color:#928ba3;font-size:11px;margin-top:12px;text-align:right}
        .message {padding:13px;border-radius:9px;font-size:13px;margin-top:20px;line-height:1.5;overflow-wrap:anywhere}
        .message.success {background:#17291f;border:1px solid #285c3b;color:#a5e5b9}
        .message.error {background:#2b171d;border:1px solid #713343;color:#ffb3c1}
        .submitButton {width:100%;border:none;border-radius:11px;padding:17px;margin-top:23px;color:white;background:linear-gradient(110deg,#7944d6,#a15ef5);font-size:14px;font-weight:800;cursor:pointer}
        .submitButton:hover {filter:brightness(1.13)}
        .submitButton:disabled {opacity:.6;cursor:not-allowed}
        .secureText {color:#777286;text-align:center;font-size:11px;margin:13px 0 0}
        .sidePanel {display:flex;flex-direction:column;gap:16px}
        .sideCard {padding:23px}
        .sideIcon {width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#2a1c40;color:#c29bff;font-size:23px}
        .sideCard h3 {font-size:19px;line-height:1.4;margin:18px 0 9px}
        .sideCard>p,.helpCard p {color:#928ba3;font-size:12px;line-height:1.7}
        .tip {display:flex;gap:12px;border-top:1px solid #292638;padding-top:17px;margin-top:17px}
        .tip>span {color:#b78aff;font-size:12px;font-weight:900}
        .tip strong {font-size:12px}
        .tip p {color:#858095;font-size:11px;margin:5px 0 0;line-height:1.5}
        .helpCard {padding:22px;background:linear-gradient(135deg,#201532,#12111d)}
        .helpCard>span {color:#b78aff;font-size:10px;font-weight:900;letter-spacing:2px}
        .helpCard h3 {margin:12px 0 5px;font-size:18px}
        .helpCard p {margin-bottom:0}
        @media(max-width:800px) {
          .contentGrid {grid-template-columns:1fr}
          .sidePanel {display:grid;grid-template-columns:1fr 1fr}
        }
        @media(max-width:600px) {
          .gameGrid {grid-template-columns:repeat(2,minmax(0,1fr))}
          .categoryGrid {grid-template-columns:1fr}
          .categoryOption {min-height:95px}
        }
        @media(max-width:520px) {
          .sellPage {padding-left:13px;padding-right:13px}
          .sellCard {padding:20px 15px}
          .intro {padding:38px 0 25px}
          .twoColumns {grid-template-columns:1fr;gap:0}
          .sidePanel {display:flex}
          .previewGrid {grid-template-columns:repeat(2,minmax(0,1fr))}
        }
      `}</style>
    </main>
  );
}
