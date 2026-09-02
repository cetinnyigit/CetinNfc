import { normalizeIban } from './format'

export interface IbanLinkInput {
  businessName?: string
  iban: string
  holder: string
  bank?: string
  note?: string
}

/**
 * Karta yazılacak yolu üretir.
 *
 * Kısa parametre adları (`i`, `h`, `n`, `b`, `t`) bilinçli: NFC etiketlerinin
 * kapasitesi karakter bazında sınırlı ve uzun adlar boşa yer harcıyor.
 * `parse.ts` her iki adı da okuduğu için eski uzun linkler çalışmaya devam eder.
 *
 * Boş alanlar URL'e hiç eklenmez.
 */
export function buildIbanPath(input: IbanLinkInput): string {
  const params = new URLSearchParams()

  // Sıra sabit tutuluyor ki aynı bilgi her zaman aynı URL'i üretsin.
  params.set('i', normalizeIban(input.iban))
  if (input.holder?.trim()) params.set('h', input.holder.trim())
  if (input.businessName?.trim()) params.set('n', input.businessName.trim())
  if (input.bank?.trim()) params.set('b', input.bank.trim())
  if (input.note?.trim()) params.set('t', input.note.trim())

  return `/iban?${params.toString()}`
}

/** Karta yazılacak tam adres. `origin` sonundaki eğik çizgi temizlenir. */
export function buildIbanUrl(origin: string, input: IbanLinkInput): string {
  return `${origin.replace(/\/+$/, '')}${buildIbanPath(input)}`
}

/** Yaygın NFC etiketlerinin kullanılabilir bellek miktarları (bayt). */
export const NFC_TAGS = [
  { id: 'ntag213', name: 'NTAG213', userMemory: 144, note: 'en yaygın / en ucuz' },
  { id: 'ntag215', name: 'NTAG215', userMemory: 504, note: 'orta kapasite' },
  { id: 'ntag216', name: 'NTAG216', userMemory: 888, note: 'yüksek kapasite' },
] as const

export type NfcTag = (typeof NFC_TAGS)[number]

/**
 * Bir URL'in NDEF URI kaydı olarak kaplayacağı yaklaşık bayt sayısı.
 *
 * NDEF, bilinen adres öneklerini ("https://" gibi) tek bayta indirger.
 * Üstüne TLV başlığı + kayıt başlığı + sonlandırıcı için sabit bir pay eklenir.
 * Sonuç yaklaşıktır; yazılım/etiket farkına karşı sınıra yakınken uyarılır.
 */
export function ndefUriBytes(url: string): number {
  const prefixes = ['https://www.', 'http://www.', 'https://', 'http://']
  const prefix = prefixes.find((candidate) => url.startsWith(candidate))
  const rest = prefix ? url.slice(prefix.length) : url

  // Türkçe karakterler UTF-8'de 2 bayt tuttuğu için karakter değil bayt sayılır.
  const bodyBytes = new TextEncoder().encode(rest).length

  const IDENTIFIER_CODE = 1 // önek kodu
  const OVERHEAD = 7 // TLV + kayıt başlığı + sonlandırıcı için pay
  return bodyBytes + IDENTIFIER_CODE + OVERHEAD
}

export interface NfcFit {
  bytes: number
  /** Sığdığı en küçük etiket; hiçbirine sığmıyorsa null. */
  smallestTag: NfcTag | null
  /** En yaygın etikete (NTAG213) sığıyor mu. */
  fitsCommonTag: boolean
  /** NTAG213 doluluk oranı, 0–1+ arası. */
  commonTagRatio: number
}

export function evaluateNfcFit(url: string): NfcFit {
  const bytes = ndefUriBytes(url)
  const smallestTag = NFC_TAGS.find((tag) => bytes <= tag.userMemory) ?? null
  const common = NFC_TAGS[0]

  return {
    bytes,
    smallestTag: smallestTag ?? null,
    fitsCommonTag: bytes <= common.userMemory,
    commonTagRatio: bytes / common.userMemory,
  }
}
