/**
 * Ürün kataloğunun veri modeli.
 *
 * Bu tip, kartın bugün statik bir dizide mi yoksa yarın veritabanında mı
 * durduğundan bağımsızdır. Prisma eklendiğinde model alanları buraya map edilir,
 * sayfalar ve bileşenler değişmez.
 */

/** Kartın okutulduğunda ne yaptığı. */
export type ProductActionKind =
  /** Doğrudan platform linkine gider (Instagram, Google yorum). Ayrı sayfa gerekmez. */
  | 'external-link'
  /** Bu sitede barındırılan dinamik bir sayfayı açar (örn. /iban). */
  | 'hosted-page'

export type ProductIcon = 'review' | 'iban' | 'menu' | 'card'

export type ProductAccent = 'brass' | 'verd'

export interface Product {
  /** URL segmenti: /urunler/<slug> */
  slug: string
  /** Katalogda ve başlıklarda görünen tam ad. */
  name: string
  /** Dar alanlarda (rozet, liste) kullanılan kısa ad. */
  shortName: string
  /** Tek cümlelik değer önerisi. */
  tagline: string
  /** Ürün sayfasındaki açıklama paragrafı. */
  description: string
  /** "Kart okutulunca ne açılır?" sorusunun cevabı. */
  destination: string
  actionKind: ProductActionKind
  icon: ProductIcon
  accent: ProductAccent
  /** Öne çıkan özellikler (kısa maddeler). */
  features: string[]
  /** "Kimler için?" maddeleri. */
  audience: string[]
  /** Kurulum adımları (sipariş sonrası ne oluyor). */
  setupSteps: string[]
  /** TODO: gerçek fiyatla değiştirin. */
  priceLabel: string
  /** Fiyat satırının altındaki küçük açıklama. */
  priceHint?: string
  /** Varsa canlı örnek linki (örn. örnek IBAN sayfası). */
  demoHref?: string
  demoLabel?: string
  /** Rozet metni: "En çok tercih edilen" vb. */
  badge?: string
  /** Katalogda gösterilsin mi. Yakında çıkacak ürünler için false. */
  published: boolean
  /** Sıralama; küçük olan önce. */
  order: number
}

/** Katalog kaynağının sözleşmesi. Statik dizi de Prisma da bunu uygular. */
export interface ProductRepository {
  list(): Promise<Product[]>
  findBySlug(slug: string): Promise<Product | null>
  slugs(): Promise<string[]>
}
