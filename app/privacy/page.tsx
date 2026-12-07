
export default function PrivacyPage() {
  return (
    <main style={{
      minHeight: '100vh',
      background: '#09090f',
      color: '#fff',
      padding: '50px 20px'
    }}>
      <article style={{
        maxWidth: 850,
        margin: 'auto',
        lineHeight: 1.8
      }}>
        <h1>Gizlilik Politikası</h1>
        <p>Son güncelleme: 7 Aralık 2026</p>

        <h2>1. Genel Bilgilendirme</h2>
        <p>
          GameFrom olarak kullanıcılarımızın gizliliğine önem veriyoruz.
          Bu metin, platformumuzu kullanırken işlenen kişisel veriler
          hakkında genel bilgilendirme amacı taşır.
        </p>

        <h2>2. Toplanan Bilgiler</h2>
        <p>
          Hesap oluşturma ve platform kullanımı sırasında kullanıcı adı,
          e-posta adresi, hesap bilgileri ve kullanıcı tarafından
          sağlanan diğer bilgiler işlenebilir.
        </p>

        <h2>3. Bilgilerin Kullanımı</h2>
        <p>
          Bilgiler hesap yönetimi, güvenlik, kullanıcı desteği,
          ilanların yönetimi ve platform hizmetlerinin sunulması
          amaçlarıyla kullanılabilir.
        </p>

        <h2>4. Bilgilerin Korunması</h2>
        <p>
          Kişisel bilgilerin yetkisiz erişime karşı korunması için
          uygun teknik ve idari tedbirlerin alınmasını hedefliyoruz.
        </p>

        <h2>5. Üçüncü Taraf Hizmetler</h2>
        <p>
          Platformun çalışması için Supabase ve benzeri teknoloji
          sağlayıcılarından yararlanılabilir. Bu hizmetler kapsamında
          veriler ilgili sağlayıcılarla işlenebilir.
        </p>

        <h2>6. Kullanıcı Hakları</h2>
        <p>
          Kullanıcılar, yürürlükteki mevzuat kapsamında kişisel
          verilerine ilişkin haklarını kullanabilir ve taleplerini
          GameFrom yönetimine iletebilir.
        </p>

        <h2>7. İletişim</h2>
        <p>
          Gizlilikle ilgili talepleriniz için GameFrom yönetimiyle
          iletişime geçebilirsiniz.
        </p>

        <p style={{ marginTop: 40, color: '#999' }}>
          Bu sayfa taslaktır. Yayına alınmadan önce şirket bilgileri,
          veri sorumlusu iletişim bilgileri, gerçek veri işleme
          süreçleri ve hukuki yükümlülükler doğrultusunda tamamlanmalıdır.
        </p>
      </article>
    </main>
  );
}
