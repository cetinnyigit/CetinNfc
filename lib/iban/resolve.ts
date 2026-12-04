import 'server-only'

import { buildAccountViews } from './accounts'
import { parseIbanSearchParams, type RawSearchParams } from './parse'
import { getRecordBySlug } from './records'
import type { IbanAccountsResult } from './types'

/**
 * IBAN verisinin nereden geldiğini tanımlar.
 *
 * - `query`: eski usul /iban?i=... linkleri. Daha önce basılmış kartlar için
 *   desteklenmeye devam ediyor; veri tamamen linkin içinde ve tek hesaplı.
 * - `slug`: /i/<slug> kısa linkleri. Veri veritabanında; kartı yeniden
 *   basmadan IBAN güncellenebiliyor, birden fazla hesap tanımlanabiliyor ve
 *   link NFC etiketinde çok daha az yer kaplıyor.
 */
export type IbanSource =
  | { kind: 'query'; params: RawSearchParams }
  | { kind: 'slug'; slug: string }

/**
 * Kaynak ne olursa olsun tek bir sonuç tipi döndüren giriş noktası.
 *
 * Sonuç her zaman bir hesap *listesi*. Query linkleri tek hesaplı olduğu için
 * tek elemanlı döner — sayfa tarafında iki ayrı kod yolu oluşmaz.
 */
export async function resolveIbanAccounts(
  source: IbanSource
): Promise<IbanAccountsResult> {
  switch (source.kind) {
    case 'query': {
      const parsed = parseIbanSearchParams(source.params)
      if (!parsed.ok) return { ok: false, errors: parsed.errors }

      return {
        ok: true,
        businessName: parsed.profile.businessName,
        accounts: [
          {
            key: 'query',
            label: parsed.profile.bank ?? parsed.profile.holder,
            profile: parsed.profile,
            warnings: parsed.warnings,
          },
        ],
      }
    }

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

      return buildAccountViews({
        businessName: record.businessName,
        holder: record.holder,
        note: record.note,
        accounts: record.accounts.map((account) => ({
          key: account.id,
          iban: account.iban,
          bank: account.bank,
          holder: account.holder,
        })),
      })
    }

    default: {
      // Yeni bir kaynak eklendiğinde TypeScript burada hata verir.
      const exhaustive: never = source
      throw new Error(`Bilinmeyen IBAN kaynağı: ${JSON.stringify(exhaustive)}`)
    }
  }
}
