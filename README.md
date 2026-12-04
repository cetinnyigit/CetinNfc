# ÇETİN NFC — IBAN kart sistemi + pazarlama sitesi

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma + Postgres · Vercel

---

## Sistem ne yapıyor

Müşteri IBAN kartı sipariş eder. Siz `/olustur` ekranından kaydı açarsınız,
size **`site.com/i/deneme-kahvecisi`** gibi kısa bir link verir, o linki NFC
kartına yazarsınız. Müşterinin müşterisi telefonunu karta yaklaştırdığında
IBAN sayfası açılır ve tek dokunuşla kopyalanır.

**IBAN sonradan değişirse kart yeniden basılmaz** — `/kayitlar` ekranından
güncellersiniz, sahadaki kart yeni bilgiyi göstermeye başlar.

### Bir müşteri, birden fazla IBAN

Bir kayda istediğiniz kadar banka hesabı eklenebilir (`/olustur` ekranında
**+ IBAN ekle**). Kart okutulunca ne olacağını hesap sayısı belirler:

| Hesap sayısı | Kart okutulunca |
|---|---|
| 1 | Doğrudan IBAN ekranı açılır — araya adım konmaz |
| 2 ve üzeri | Hesaplar alt alta listelenir; dokunulan hesabın IBAN’ı açılır |

Listede banka adı büyük, IBAN altında küçük yazar; sıra formdaki sıradır
(satırları ok tuşlarıyla taşıyabilirsiniz). Seçimden sonra **Diğer hesaplar**
ile listeye dönülür.

Tek hesaplıya seçim adımı eklenmemesi bilinçli: müşterilerin çoğu tek
hesaplı ve fazladan bir dokunuş kartın tüm iddiasını (“telefonu yaklaştır,
iş bitsin”) zedeler.

| Adres | Ne işe yarar | Erişim |
|---|---|---|
| `/olustur` | Yeni müşteri kaydı + link üretimi | **Parola** |
| `/kayitlar` | Tüm kayıtlar, arama, düzenle, sil | **Parola** |
| `/i/<slug>` | Kart okutulunca açılan IBAN sayfası | Herkese açık, `noindex` |
| `/iban?i=...` | Eski usul link (veri URL’in içinde) | Herkese açık, `noindex` |
| `/` | Pazarlama sitesi | Herkese açık |

---

## Kurulum

```bash
npm install
cp .env.example .env      # doldurun (aşağıda)
npx prisma migrate dev    # tabloları oluşturur
npm run dev               # http://localhost:3000
```

### Yerelde veritabanı

Neon’a bağlanmak istemiyorsanız Prisma yerel bir Postgres çalıştırabilir:

```bash
npx prisma dev            # ayrı bir terminalde açık kalmalı
```

Yazdığı `DATABASE_URL`’i `.env`’e kopyalayın. **Port her başlatmada
değişebilir** — bağlantı hatası alırsanız önce bunu kontrol edin.

Uçtan uca duman testi (dev sunucusu ve veritabanı ayaktayken):

```bash
E2E_BASE=http://localhost:3000 node scripts/e2e-smoke.mjs
```

Betik veritabanına test kaydı yazıp sildiği için `DATABASE_URL` localhost’u
göstermiyorsa çalışmayı reddeder.

### `.env` içinde doldurulacaklar

| Değişken | Ne |
|---|---|
| `DATABASE_URL` | Postgres bağlantı adresi (Neon) |
| `ADMIN_PASSWORD` | `/olustur` ve `/kayitlar` parolası |
| `AUTH_SECRET` | Oturum çerezi için rastgele uzun metin |
| `NEXT_PUBLIC_SITE_URL` | Yayındaki alan adınız — `https://` ile birlikte |

> **`ADMIN_PASSWORD` tanımlı değilse yönetim ekranlarına kimse giremez.**
> Bu bilinçli bir varsayılan: eksik yapılandırma sistemi açık bırakmaz, kapatır.

Ayrıca `lib/site-config.ts` içinde WhatsApp numarası ve marka bilgisi var
(yalnızca pazarlama sayfalarını etkiler).

---

## Neden slug, neden veritabanı

İlk sürüm veriyi URL’in içinde taşıyordu (`/iban?i=TR33...&h=...&n=...`).
Ölçtük, iki sorun çıktı:

**1. NFC etiketi taşıyor.** En yaygın/ucuz etiket NTAG213’ün kullanılabilir
belleği 144 bayt. Türkçe karakterler URL’de üç katına çıkıyor (`ı` → `%C4%B1`,
6 bayt):

| Örnek | Bayt | NTAG213 |
|---|---|---|
| Kısa işletme adı | 122 | sığar (payı yok) |
| Orta uzunlukta ad | 133 | sığar (payı yok) |
| “Karadeniz Pide ve Kebap Salonu” | 176 | **taşar** |
| Aynısı + not alanı | 250 | **taşar** |
| `/i/karadeniz-pide` | **44** | rahat sığar |

**2. IBAN değişince kart ölüyordu.** Veri kartın içinde olduğu için müşteri
banka değiştirdiğinde kartı yeniden basmak gerekiyordu; kargo ve kart maliyeti
size kalıyordu.

Slug yapısı ikisini de çözüyor. Eski `/iban?...` linkleri **çalışmaya devam
ediyor** — daha önce bastığınız kartlar ölmedi.

### Veritabanı bağımlılığı ve önbellek

Slug’a geçmenin bedeli: kartlar artık veritabanına bağımlı. Bunu `/i/[slug]`
sayfasını statik önbelleğe alarak (`revalidate = 3600`) dengeledik:

- Kart okutulduğunda veritabanına gidilmez, sayfa önbellekten anında açılır.
- Postgres geçici olarak erişilemez olsa bile sahadaki kartlar son bilinen
  doğru bilgiyi göstermeye devam eder.
- Kayıt güncellendiğinde `revalidatePath` önbelleği anında tazeler; IBAN
  değişikliği beklemeden yayına girer.
- Derleme sırasında veritabanına hiç gidilmez (`generateStaticParams` boş
  döner), yani DB kapalıyken bile proje derlenir.

---

## Güvenlik

- **Yönetim ekranları parolalı.** `/olustur` veritabanına yazdığı için korumasız
  bırakılamaz: adresi bulan biri sizin alan adınız altında sahte bir IBAN
  sayfası oluşturup dolandırıcılıkta kullanabilirdi.
- **İki katmanlı kilit.** `middleware.ts` sayfaları korur; ayrıca her Server
  Action kendi içinde `requireAdmin()` çağırır. Action’lar doğrudan
  çağrılabilen uç noktalar olduğu için yetki tek katmana bırakılmadı.
- **Fail-closed.** Parola tanımlı değilse hiç kimse giremez.
- **IBAN sayfaları `noindex`** ve `robots.txt`’te engelli.
- **`.env` gitignore’da.** Bağlantı adresi ve parola repoya girmez.

---

## Mimari

Sayfalar veriyi doğrudan okumaz; bir **resolver** çağırır. Veri kaynağı
değişse de sayfa ve bileşenler değişmez.

```
lib/iban/
  types.ts     IbanProfile + IbanAccountView + sonuç tipleri
  format.ts    normalize / gruplama / mod-97 doğrulama (saf fonksiyonlar)
  parse.ts     ham girdi → IbanProfile (kısa + uzun parametre adları)
  accounts.ts  kayıt + hesap satırları → hesap listesi (saf, iki yerden çağrılır)
  resolve.ts   resolveIbanAccounts({kind:'query'|'slug'})  ← tek giriş noktası
  records.ts   Prisma CRUD (kayıt + hesapları birlikte)
  slug.ts      Türkçe’den slug üretimi + doğrulama + rezerve adlar
  link.ts      URL kurma + NFC kapasite hesabı
  banks.ts     IBAN banka kodu → banka adı

components/iban/
  IbanView.tsx           tek hesap mı liste mi — karar tek yerde
  IbanAccountPicker.tsx  hesap seçim listesi (istemci tarafı seçim)
  IbanPanel.tsx          tek hesabın IBAN ekranı
```

Resolver her zaman bir hesap **listesi** döndürür; eski `/iban?...` linkleri
yapısı gereği tek hesaplı olduğu için tek elemanlı döner. Böylece sayfalarda
“tek mi çok mu” diye ikinci bir kod yolu oluşmaz.

Kritik nokta: **`/olustur` önizlemesi, kart sayfasıyla aynı
`buildAccountViews` ve aynı `IbanView` üzerinden çizilir.** Araçta gördüğünüz
ekran ile müşterinin göreceği ekran ayrışamaz — birden fazla IBAN
girdiğinizde önizlemede de seçim listesi belirir.

`resolve.ts` içindeki `switch` exhaustive: `IbanSource` union’ına yeni bir
kaynak eklendiğinde TypeScript eksik dalı derleme hatası olarak gösterir.

Hesap seçimi **URL’e değil istemci durumuna** yazılır. Seçim query param’a
taşınsaydı `/i/[slug]` dinamikleşir, kart her okutmada veritabanına gider ve
aşağıdaki önbellek garantisi çökerdi.

### Ürün kataloğu (pazarlama sitesi)

`lib/products/catalog.ts` dosyasına bir nesne ekleyip `published: true`
yaparsanız ana sayfa gridi, `/urunler/[slug]`, fiyat tablosu, footer ve sitemap
otomatik güncellenir.

---

## Tasarım sistemi

| Token | Hex | Kullanım |
|---|---|---|
| `ink` | `#14110E` | Metin, koyu bloklar (sıcak siyah) |
| `paper` | `#F7F4EE` | Sayfa zemini |
| `brass` | `#A97B2E` | Aksan — fiziksel kartın altınının mat karşılığı |
| `verd` | `#1E4A3C` | Onay/güven durumu (“Kopyalandı”) |
| `rule` | `#D9D1C0` | Hairline ayraçlar |

Tipografi: **Archivo** (başlık) · **Public Sans** (metin) · **IBM Plex Mono**
(IBAN ve etiketler, tabular figürlerle). Üçü de `latin-ext` alt kümesiyle
yükleniyor — Türkçe karakterler eksiksiz.

Bilinçli kısıtlar: köşeler keskin (en fazla 4px), gölge yok (ayrım kenarlık ve
zemin kontrastıyla), gradient arka plan yok (kağıt dokusu ince hat ızgarasıyla).

---

## Vercel deploy

1. Repoyu GitHub’a gönderin.
2. Vercel → New Project → repoyu seçin. **Deploy’a basmadan önce** 3. ve 4.
   adımları yapın.
3. **Storage → Neon** ekleyin; `DATABASE_URL` otomatik gelir.
4. Environment Variables: `ADMIN_PASSWORD`, `AUTH_SECRET`,
   `NEXT_PUBLIC_SITE_URL`.
5. Deploy edin.

Migration’ı elle çalıştırmanız gerekmiyor — `package.json` içindeki
`vercel-build` betiği her deploy’da `prisma migrate deploy` çalıştırır,
`postinstall` da Prisma istemcisini üretir.

> `DATABASE_URL` tanımlı değilken deploy **derleme aşamasında hata verir.**
> Bu bilinçli: yayına girmiş ama veritabanı bağlı olmadığı için her kartı
> bozan bir sürüm, başarısız bir derlemeden çok daha kötüdür.

> **Alan adı kısa olsun.** Domain uzunluğu doğrudan NFC bütçesinden yer yer.
> Slug yapısında bol pay var ama kısa alan adı yine de rahatlık sağlar.
