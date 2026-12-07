# GameFrom — başlangıç projesi

Türkiye odaklı, TRY para birimli dijital oyun ürünleri pazaryeri için Next.js başlangıç arayüzü ve Supabase şema taslağı.

## Yerelde çalıştırma

1. Node.js 20+ kurun.
2. Bu klasörde `npm install` çalıştırın.
3. `npm run dev` çalıştırın.
4. `http://localhost:3000` adresini açın.

## Supabase bağlantısı

1. Supabase üzerinde yeni proje oluşturun.
2. `.env.example` dosyasını `.env.local` olarak kopyalayın.
3. Supabase Project URL ve anon key değerlerini ekleyin.
4. `supabase/schema.sql` dosyasını SQL Editor üzerinden inceleyip uygulayın.

## Önemli: Bu sürümün durumu

Bu teslimat çalışan bir ön yüz başlangıcıdır. Ürün vitrinindeki örnek ürünler demo verisidir; giriş, satıcı doğrulama, gerçek sepet/sipariş, ödeme, otomatik teslimat, komisyon tahsilatı, admin yetkilendirmesi ve uyuşmazlık çözümü henüz bağlanmış değildir. Gerçek para almadan önce ödeme kuruluşunun pazaryeri/dijital ürün modelini yazılı olarak onaylaması, sunucu tarafı ödeme webhook'ları, güvenlik testleri, mesafeli satış/iade ve KVKK metinleri tamamlanmalıdır.

## Komisyon

Planlanan platform komisyonu %5'tir. Sipariş oluşturma ve komisyon hesaplama yalnızca güvenilir sunucu tarafında yapılmalıdır; istemci tarafından gelen komisyon veya tutar değerlerine güvenilmemelidir.
