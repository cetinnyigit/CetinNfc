import { parseIbanSearchParams } from './parse'
import type {
  IbanAccountsResult,
  IbanAccountView,
  IbanProfileError,
} from './types'

/**
 * Hesap listesinin kart sayfasına hazırlanması.
 *
 * Saf fonksiyon — bilinçli olarak `server-only` değil. İki yerden çağrılıyor:
 *  - `resolve.ts`: veritabanından gelen kayıt için (müşterinin gördüğü ekran),
 *  - `RecordForm`: formdaki anlık değerler için (sizin gördüğünüz önizleme).
 *
 * Aynı fonksiyon olduğu için önizleme ile canlı kart ayrışamaz.
 */

export interface IbanAccountInput {
  /** Kararlı kimlik: veritabanı id'si veya formdaki satır kimliği. */
  key: string
  iban: string
  bank?: string | null
  /** Yalnızca kaydın varsayılan sahibinden farklıysa dolu. */
  holder?: string | null
}

export interface IbanRecordLike {
  businessName?: string | null
  /** Hesapların varsayılan sahibi. */
  holder: string
  note?: string | null
  accounts: IbanAccountInput[]
}

function trimmed(value: string | null | undefined): string {
  return value?.trim() ?? ''
}

export function buildAccountViews(record: IbanRecordLike): IbanAccountsResult {
  const accounts: IbanAccountView[] = []
  const failures: IbanProfileError[] = []

  record.accounts.forEach((account) => {
    const ownHolder = trimmed(account.holder)

    // Her hesap, kart sayfasının kullandığı ayrıştırıcıdan geçer: checksum
    // uyarısı ve metin temizliği tek yerde kalsın.
    const parsed = parseIbanSearchParams({
      i: account.iban,
      h: ownHolder || record.holder,
      n: trimmed(record.businessName),
      b: trimmed(account.bank),
      t: trimmed(record.note),
    })

    if (!parsed.ok) {
      failures.push(...parsed.errors)
      return
    }

    accounts.push({
      key: account.key,
      // Etiket hesapları birbirinden ayırmalı. Banka adı en ayırt edici;
      // yoksa hesaba özel sahip adı; o da yoksa sırasıyla numaralanır.
      // (Kaydın varsayılan sahibi etiket olarak kullanılmaz — her hesapta
      // aynı olurdu ve liste ayırt edilemez hâle gelirdi.)
      label: parsed.profile.bank || ownHolder,
      profile: parsed.profile,
      warnings: parsed.warnings,
    })
  })

  // Etiketsiz kalanlar numaralanır. Numara, listedeki görünen sırayı izler.
  accounts.forEach((account, index) => {
    if (!account.label) account.label = `Hesap ${index + 1}`
  })

  if (accounts.length === 0) {
    return {
      ok: false,
      errors:
        failures.length > 0
          ? dedupe(failures)
          : [
              {
                field: 'general',
                message: 'Bu kayda ait bir IBAN bulunamadı.',
              },
            ],
    }
  }

  return {
    ok: true,
    // Başlık ilk hesabın profilinden alınır; `parse` zaten işletme adı boşsa
    // hesap sahibine düşüyor, o kural burada ikinci kez yazılmasın.
    businessName: accounts[0].profile.businessName,
    accounts,
  }
}

function dedupe(errors: IbanProfileError[]): IbanProfileError[] {
  const seen = new Set<string>()
  return errors.filter((error) => {
    if (seen.has(error.message)) return false
    seen.add(error.message)
    return true
  })
}
