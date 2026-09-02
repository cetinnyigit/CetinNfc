import 'server-only'

import { parseIbanSearchParams, type RawSearchParams } from './parse'
import { getRecordBySlug } from './records'
import type { IbanProfileResult } from './types'

/**
 * IBAN verisinin nereden geldiğini tanımlar.
 *
 * - `query`: eski usul /iban?i=... linkleri. Daha önce basılmış kartlar için
 *   desteklenmeye devam ediyor; veri tamamen linkin içinde.
 * - `slug`: /i/<slug> kısa linkleri. Veri veritabanında; kartı yeniden
 *   basmadan IBAN güncellenebiliyor ve link NFC etiketinde çok daha az yer
 *   kaplıyor.
 */
export type IbanSource =
  | { kind: 'query'; params: RawSearchParams }
  | { kind: 'slug'; slug: string }

/** Kaynak ne olursa olsun tek bir sonuç tipi döndüren giriş noktası. */
export async function resolveIbanProfile(
  source: IbanSource
): Promise<IbanProfileResult> {
  switch (source.kind) {
    case 'query':
      return parseIbanSearchParams(source.params)

    case 'slug': {
      const record = await getRecordBySlug(source.slug)

      if (!record) {
        return {
          ok: false,
          errors: [
            {
              field: 'general',
              message: 'Bu adrese ait bir kayıt bulunamadı.',
            },
          ],
        }
      }

      // Kayıt zaten oluşturulurken doğrulanıyor; yine de aynı ayrıştırıcıdan
      // geçiriyoruz ki checksum uyarısı gibi kontroller tek yerde kalsın.
      return parseIbanSearchParams({
        i: record.iban,
        h: record.holder,
        n: record.businessName ?? '',
        b: record.bank ?? '',
        t: record.note ?? '',
      })
    }

    default: {
      // Yeni bir kaynak eklendiğinde TypeScript burada hata verir.
      const exhaustive: never = source
      throw new Error(`Bilinmeyen IBAN kaynağı: ${JSON.stringify(exhaustive)}`)
    }
  }
}
