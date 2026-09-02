/** Türkçe harflerin URL karşılıkları. */
const TR_MAP: Record<string, string> = {
  ç: 'c', Ç: 'c',
  ğ: 'g', Ğ: 'g',
  ı: 'i', I: 'i', İ: 'i', i: 'i',
  ö: 'o', Ö: 'o',
  ş: 's', Ş: 's',
  ü: 'u', Ü: 'u',
  â: 'a', Â: 'a',
  î: 'i', Î: 'i',
  û: 'u', Û: 'u',
}

export const SLUG_MIN = 2
export const SLUG_MAX = 40

/**
 * Uygulamanın kendi yolları — slug olarak kullanılamaz, yoksa
 * /i/<slug> dışındaki sayfalarla çakışma riski doğar.
 */
const RESERVED = new Set([
  'i',
  'iban',
  'olustur',
  'kayitlar',
  'giris',
  'cikis',
  'api',
  'admin',
  'urunler',
  'robots',
  'sitemap',
  'favicon',
  '_next',
  'new',
  'edit',
])

/** İşletme adından slug önerisi üretir. Öneridir; kullanıcı değiştirebilir. */
export function suggestSlug(input: string): string {
  return input
    .split('')
    .map((char) => TR_MAP[char] ?? char)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, '')
}

/**
 * Kullanıcı yazarken uygulanan hafif sadeleştirme.
 *
 * `suggestSlug`'dan farkı: sondaki tireyi kırpmaz. Kırpsaydı kullanıcı
 * "karadeniz-pide" yazarken tire tuşuna bastığı anda tire silinir ve kelime
 * ayıramazdı. Son temizlik kaydetme anında `normalizeSlug` ile yapılır.
 */
export function sanitizeSlugInput(input: string): string {
  return input
    .split('')
    .map((char) => TR_MAP[char] ?? char)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, SLUG_MAX)
}

/** Kaydetmeden önceki son biçim. Sondaki tireler de temizlenir. */
export function normalizeSlug(input: string): string {
  return suggestSlug(input)
}

export type SlugValidation = { ok: true } | { ok: false; message: string }

export function validateSlug(slug: string): SlugValidation {
  if (!slug) {
    return { ok: false, message: 'Adres alanı boş olamaz.' }
  }
  if (slug.length < SLUG_MIN) {
    return { ok: false, message: `En az ${SLUG_MIN} karakter olmalı.` }
  }
  if (slug.length > SLUG_MAX) {
    return { ok: false, message: `En fazla ${SLUG_MAX} karakter olabilir.` }
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      ok: false,
      message: 'Yalnızca küçük harf, rakam ve tire kullanılabilir.',
    }
  }
  if (RESERVED.has(slug)) {
    return { ok: false, message: 'Bu adres sistem tarafından kullanılıyor.' }
  }
  return { ok: true }
}
