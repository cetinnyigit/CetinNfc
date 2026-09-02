import { isValidIbanChecksum, isValidTrIban, normalizeIban } from './format'
import type { IbanProfileError, IbanProfileResult } from './types'

export type RawSearchParams = Record<string, string | string[] | undefined>

/** Aynı parametre birden fazla verilirse ilkini alır. */
function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

/**
 * Parametrelerin kısa ve uzun adları.
 *
 * NFC etiketlerinin kapasitesi sınırlı (en yaygın NTAG213'te ~132 karakter),
 * bu yüzden kart için üretilen linkler kısa adları kullanır: ?i=&h=&n=&b=
 * Uzun adlar elle yazılan/eski linkler için desteklenmeye devam eder.
 */
const PARAM_ALIASES = {
  iban: ['i', 'iban'],
  holder: ['h', 'holder'],
  name: ['n', 'name'],
  bank: ['b', 'bank'],
  note: ['t', 'note'],
} as const

/** Önce kısa ada, yoksa uzun ada bakar. */
function read(params: RawSearchParams, key: keyof typeof PARAM_ALIASES): string {
  for (const alias of PARAM_ALIASES[key]) {
    const value = single(params[alias])
    if (value) return value
  }
  return ''
}

/**
 * Kontrol karakterleri (satır sonları dahil) — düzeni bozan görünmez girdi.
 * Regex literal yerine string ile kuruluyor ki kaynak dosyada ham kontrol
 * karakteri bulunmasın.
 */
const CONTROL_CHARS = new RegExp('[\\u0000-\\u001F\\u007F-\\u009F]', 'g')

/**
 * Kullanıcıdan gelen metni güvenli hâle getirir:
 * kontrol karakterlerini atar, boşlukları sadeleştirir, uzunluğu sınırlar.
 * (XSS için React zaten kaçış yapıyor; buradaki amaç düzeni bozan girdiyi engellemek.)
 */
function cleanText(value: string, maxLength: number): string {
  return value
    .replace(CONTROL_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

/**
 * Query parametrelerini IbanProfile'a çevirir.
 *
 * Zorunlu: `iban`, `holder`
 * Opsiyonel: `name` (işletme adı), `bank`, `note`
 *
 * Checksum hatası sayfayı düşürmez; profil yine gösterilir ama uyarı döner.
 * Böylece kart basıldıktan sonra fark edilen bir yazım hatası, müşteriye
 * boş bir hata ekranı yerine bilgiyi + uyarıyı gösterir.
 */
export function parseIbanSearchParams(
  params: RawSearchParams
): IbanProfileResult {
  const errors: IbanProfileError[] = []
  const warnings: IbanProfileError[] = []

  const iban = normalizeIban(read(params, 'iban'))
  const holder = cleanText(read(params, 'holder'), 80)
  const businessName = cleanText(read(params, 'name'), 80)
  const bank = cleanText(read(params, 'bank'), 60)
  const note = cleanText(read(params, 'note'), 160)

  if (!iban) {
    errors.push({ field: 'iban', message: 'IBAN bilgisi eksik.' })
  } else if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban) || iban.length > 34) {
    errors.push({
      field: 'iban',
      message: 'IBAN biçimi tanınmadı. Ülke kodunu ve rakamları kontrol edin.',
    })
  } else {
    const valid = iban.startsWith('TR')
      ? isValidTrIban(iban)
      : isValidIbanChecksum(iban)
    if (!valid) {
      warnings.push({
        field: 'iban',
        message:
          'Bu IBAN doğrulamadan geçmedi. Göndermeden önce rakamları kontrol edin.',
      })
    }
  }

  if (!holder) {
    errors.push({ field: 'holder', message: 'Hesap sahibi bilgisi eksik.' })
  }

  if (errors.length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    warnings,
    profile: {
      iban,
      holder,
      businessName: businessName || holder,
      bank: bank || undefined,
      note: note || undefined,
    },
  }
}
