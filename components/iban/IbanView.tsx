import { IbanAccountPicker } from './IbanAccountPicker'
import { IbanPanel } from './IbanPanel'
import type { IbanAccountView } from '@/lib/iban/types'

interface IbanViewProps {
  businessName: string
  accounts: IbanAccountView[]
}

/**
 * Kart okutulduğunda ne gösterileceğine karar veren tek yer.
 *
 * - Tek hesap: doğrudan IBAN ekranı. Araya seçim adımı konmaz — müşterilerin
 *   çoğu tek hesaplı ve gereksiz bir dokunuş eklemek kartın tüm değerini
 *   ("telefonu yaklaştır, iş bitsin") zedeler.
 * - Birden fazla hesap: önce hesap listesi, seçilince aynı IBAN ekranı.
 *
 * Sayfalar bu kararı vermez; `/i/[slug]` ve `/iban?...` ikisi de buraya verir.
 */
export function IbanView({ businessName, accounts }: IbanViewProps) {
  if (accounts.length === 1) {
    return (
      <IbanPanel profile={accounts[0].profile} warnings={accounts[0].warnings} />
    )
  }

  return (
    <IbanAccountPicker
      businessName={businessName}
      accounts={accounts}
      // Not kayıt düzeyinde; her hesabın profilinde aynı değerle duruyor.
      note={accounts[0]?.profile.note}
    />
  )
}
