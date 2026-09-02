import type { Product } from './types'

/**
 * Ürün kataloğu.
 *
 * Yeni bir kart türü eklemek için: aşağıya bir nesne ekleyin, `published: true`
 * yapın. Ana sayfa gridi, /urunler/[slug] detay sayfası, fiyat tablosu ve
 * sitemap otomatik olarak güncellenir — başka hiçbir dosyaya dokunmanız gerekmez.
 *
 * Fiyatlar placeholder'dır (`priceLabel`), gerçek rakamlarla değiştirin.
 */
export const products: Product[] = [
  {
    slug: 'yorum-karti',
    name: 'Instagram / Google Yorum Kartı',
    shortName: 'Yorum Kartı',
    tagline:
      'Müşteri telefonunu yaklaştırsın, Instagram sayfanız veya Google yorum ekranınız açılsın.',
    description:
      'Masaya, kasaya ya da tezgâha koyduğunuz tek bir kart. Müşteri telefonunu yaklaştırdığında doğrudan Instagram profilinize ya da Google yorum yazma ekranına gider. Arada uygulama indirme, QR okutma veya isim arama adımı yoktur — bu adımların her biri müşterinin yarı yolda bırakma sebebidir.',
    destination: 'Instagram profiliniz veya Google yorum yazma ekranı',
    actionKind: 'external-link',
    icon: 'review',
    accent: 'brass',
    features: [
      'Instagram takip sayfası veya Google yorum ekranı — hangisini isterseniz',
      'Kart doğrudan platforma gider, arada sayfa yok',
      'Yorum yazma ekranı açık gelir, müşteri işletmenizi aramak zorunda kalmaz',
      'Pil, şarj veya internet bağlantısı gerektirmez (kartın kendisi pasiftir)',
      'iPhone ve Android’de kurulum olmadan çalışır',
    ],
    audience: [
      'Kafe, restoran ve pastaneler',
      'Kuaför, berber ve güzellik salonları',
      'Butik, mağaza ve showroom’lar',
      'Google puanını yükseltmek isteyen her işletme',
    ],
    setupSteps: [
      'Instagram kullanıcı adınızı veya Google işletme bağlantınızı bize iletin.',
      'Kartı sizin adresinize kodlanmış şekilde gönderiyoruz.',
      'Kartı masaya koyun; ilk müşteriden itibaren çalışır.',
    ],
    priceLabel: '₺ ---', // TODO: fiyatı yazın
    priceHint: 'adet fiyatı',
    badge: 'En çok tercih edilen',
    published: true,
    order: 1,
  },
  {
    slug: 'iban-karti',
    name: 'IBAN Kartı',
    shortName: 'IBAN Kartı',
    tagline:
      'IBAN’ınızı yazdırmayın, okutun. Müşteri tek dokunuşla kopyalasın.',
    description:
      'Havale ile ödeme alan işletmeler için. Müşteri telefonunu karta yaklaştırır; işletme adınız, banka bilginiz ve IBAN’ınız büyük punto ile ekrana gelir. "Kopyala" butonuna basar, bankacılık uygulamasına yapıştırır. Rakam okurken yapılan hatalar, yanlış hesaba giden paralar ve "IBAN’ı bir daha yazar mısınız" telefonları biter.',
    destination: 'IBAN bilgilerinizi gösteren, tek tıkla kopyalanan sayfa',
    actionKind: 'hosted-page',
    icon: 'iban',
    accent: 'verd',
    features: [
      'IBAN dörtlü gruplar hâlinde, büyük punto ile okunur',
      'Tek dokunuşla panoya kopyalanır (eski telefonlarda da çalışan yedek yöntem)',
      'Hesap sahibi ve banka adı görünür — müşteri doğru yere gönderdiğinden emin olur',
      'Sayfa arama motorlarına kapalıdır, bilgileriniz Google’a düşmez',
      'Mobil için tasarlandı; buton başparmağın ulaştığı yerdedir',
    ],
    audience: [
      'Havale/EFT ile ödeme alan esnaf',
      'Sipariş üzerine üretim yapan atölyeler',
      'Pazar ve stant satıcıları',
      'POS komisyonundan kaçınmak isteyen işletmeler',
    ],
    setupSteps: [
      'İşletme adı, hesap sahibi, banka ve IBAN bilginizi bize iletin.',
      'Kartı, size özel sayfaya yönlenecek şekilde kodlayıp gönderiyoruz.',
      'Kart okutulduğunda müşteriniz IBAN’ı doğrudan kopyalar.',
    ],
    priceLabel: '₺ ---', // TODO: fiyatı yazın
    priceHint: 'adet fiyatı',
    demoHref:
      '/iban?n=Deneme%20Kahvecisi&i=TR330006100519786457841326&h=Ahmet%20Y%C4%B1lmaz&b=%C3%96rnek%20Bankas%C4%B1',
    demoLabel: 'Örnek sayfayı aç',
    published: true,
    order: 2,
  },
]
