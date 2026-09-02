import { normalizeIban } from './format'

/**
 * Türkiye IBAN yapısı: TR + 2 kontrol hanesi + 5 haneli banka kodu + 1 rezerv
 * + 16 haneli hesap numarası. Banka kodu bu yüzden `iban.slice(4, 9)`.
 * Örn. TR12 0001 0012 ... → "00010" → Ziraat Bankası.
 *
 * Bu eşleme yalnızca bir kolaylıktır: IBAN yapıştırıldığında banka alanı
 * kendiliğinden dolar, yanlışsa elle düzeltilebilir. Listede olmayan kodlarda
 * alan boş bırakılır — asla tahmini bir isim yazılmaz.
 */
const BANK_CODES: Record<string, string> = {
  '00001': 'T.C. Merkez Bankası',
  '00010': 'Ziraat Bankası',
  '00012': 'Halkbank',
  '00015': 'VakıfBank',
  '00032': 'TEB',
  '00046': 'Akbank',
  '00059': 'Şekerbank',
  '00062': 'Garanti BBVA',
  '00064': 'İş Bankası',
  '00067': 'Yapı Kredi',
  '00099': 'ING',
  '00103': 'Fibabanka',
  '00111': 'QNB',
  '00123': 'HSBC',
  '00124': 'Alternatif Bank',
  '00125': 'Burgan Bank',
  '00134': 'DenizBank',
  '00135': 'Anadolubank',
  '00143': 'Aktif Bank',
  '00146': 'Odeabank',
  '00203': 'Albaraka Türk',
  '00205': 'Kuveyt Türk',
  '00206': 'Türkiye Finans',
  '00209': 'Ziraat Katılım',
  '00210': 'Vakıf Katılım',
  '00211': 'Emlak Katılım',
}

/** Banka alanı için öneri listesi (datalist). */
export const BANK_NAMES = Array.from(new Set(Object.values(BANK_CODES))).sort(
  (a, b) => a.localeCompare(b, 'tr')
)

/**
 * IBAN'dan banka adını tahmin eder. Tanınmayan kodda `null` döner;
 * bu durumda alan boş bırakılıp kullanıcıdan yazması beklenir.
 */
export function guessBankFromIban(raw: string): string | null {
  const iban = normalizeIban(raw)
  if (!iban.startsWith('TR') || iban.length < 9) return null
  return BANK_CODES[iban.slice(4, 9)] ?? null
}
