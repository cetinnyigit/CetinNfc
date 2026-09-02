/**
 * Sitenin tek doğruluk kaynağı: marka bilgisi, iletişim kanalları, fiyat notları.
 * İçeriği değiştirmek için bileşenlere değil bu dosyaya dokunun.
 */

export const siteConfig = {
  name: 'ÇETİN NFC',
  legalName: 'Çetin NFC', // TODO: resmi ticari unvanınızı yazın
  tagline: 'Telefonu yaklaştır, iş bitsin.',
  description:
    'Küçük işletmeler için NFC kartlar. Müşteriniz telefonunu karta yaklaştırır; Instagram sayfanız, Google yorum ekranınız veya IBAN bilginiz anında açılır. Uygulama yok, kurulum yok.',

  /**
   * Vercel deploy sonrası kendi alan adınızla değiştirin.
   * Meta etiketleri ve mutlak URL üretimi buradan besleniyor.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cetinnfc.vercel.app',

  contact: {
    /**
     * TODO: Kendi numaranızı yazın. Uluslararası format, sadece rakam: 90 + numara.
     * Örnek: 5321234567 numarası için '905321234567'
     */
    whatsapp: '905XXXXXXXXX',
    whatsappDisplay: '+90 5XX XXX XX XX',
    email: 'cetinnyigit34@gmail.com',
    city: 'Türkiye geneli kargo',
    hours: 'Hafta içi 09:00 – 19:00',
  },

  /** Fiyatlandırma bölümünün altında görünen küçük not. */
  pricingNote:
    'Fiyatlara KDV dahildir. 10 adet ve üzeri siparişlerde adet fiyatı düşer, WhatsApp’tan yazın.',

  /** Fiyatı henüz netleşmemiş alanlarda gösterilecek placeholder. */
  pricePlaceholder: '₺ ---',
} as const

/**
 * Ön-doldurulmuş mesajla WhatsApp linki üretir.
 * Numara henüz doldurulmadıysa (placeholder X içeriyorsa) e-postaya düşer,
 * böylece site canlıdayken kırık bir wa.me linki tıklanmaz.
 */
export function whatsappHref(message: string): string {
  const number = siteConfig.contact.whatsapp
  if (!/^\d{10,15}$/.test(number)) {
    return `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      'NFC Kart Talebi'
    )}&body=${encodeURIComponent(message)}`
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export const defaultOrderMessage =
  'Merhaba, NFC kartlar hakkında bilgi almak istiyorum.'
