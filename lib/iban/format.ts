/**
 * IBAN normalizasyonu, biçimlendirme ve doğrulama.
 * Saf fonksiyonlar — hem sunucuda hem istemcide çalışır.
 */

/** Boşluk/tire/nokta gibi ayraçları temizler, büyük harfe çevirir. */
export function normalizeIban(raw: string): string {
  return raw.replace(/[^0-9a-zA-Z]/g, '').toUpperCase()
}

/** Ekranda okunması için dörtlü gruplara ayırır: TR33 0006 1005 ... */
export function groupIban(iban: string): string {
  return normalizeIban(iban).replace(/(.{4})/g, '$1 ').trim()
}

/** Dörtlü grupları dizi olarak döndürür (satır kırma kontrolü için). */
export function ibanChunks(iban: string): string[] {
  return normalizeIban(iban).match(/.{1,4}/g) ?? []
}

/**
 * ISO 13616 mod-97 kontrolü.
 * IBAN'lar 64 bit sayı sınırını aştığı için kalan, parça parça hesaplanır.
 */
function mod97(input: string): number {
  let remainder = 0
  for (const char of input) {
    remainder = (remainder * 10 + Number(char)) % 97
  }
  return remainder
}

/** Genel IBAN checksum doğrulaması (ülke bağımsız). */
export function isValidIbanChecksum(raw: string): boolean {
  const iban = normalizeIban(raw)
  if (iban.length < 15 || iban.length > 34) return false
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) return false

  // İlk 4 karakter sona taşınır, harfler A=10 ... Z=35 ile sayıya çevrilir.
  const rearranged = iban.slice(4) + iban.slice(0, 4)
  const numeric = rearranged.replace(/[A-Z]/g, (letter) =>
    String(letter.charCodeAt(0) - 55)
  )
  return mod97(numeric) === 1
}

/** Türkiye IBAN'ı mı: TR ile başlar, 26 karakter, checksum geçerli. */
export function isValidTrIban(raw: string): boolean {
  const iban = normalizeIban(raw)
  return (
    iban.startsWith('TR') && iban.length === 26 && isValidIbanChecksum(iban)
  )
}

/** IBAN'ın ülke kodu (TR, DE, ...). Geçersizse null. */
export function ibanCountry(raw: string): string | null {
  const iban = normalizeIban(raw)
  return /^[A-Z]{2}/.test(iban) ? iban.slice(0, 2) : null
}

/**
 * Panoya yazılacak biçim: boşluksuz.
 * Bankacılık uygulamalarının çoğu boşluklu metni de kabul eder ama
 * bazıları yapıştırma sırasında ayraçta takılır; boşluksuz en güvenlisi.
 */
export function ibanForClipboard(raw: string): string {
  return normalizeIban(raw)
}
