import Link from 'next/link'
import { CopyButton } from './CopyButton'
import { NfcWaveIcon, ShieldIcon } from '@/components/ui/Icons'
import { ibanChunks, ibanForClipboard } from '@/lib/iban/format'
import { siteConfig } from '@/lib/site-config'
import type { IbanProfile, IbanProfileError } from '@/lib/iban/types'

interface IbanPanelProps {
  profile: IbanProfile
  warnings?: IbanProfileError[]
}

/**
 * Kart okutulduğunda açılan ekran.
 * Mobil öncelikli: IBAN üstte ve büyük, kopyalama butonu başparmağın
 * rahat ulaştığı alanda, geri kalan bilgi altta.
 */
export function IbanPanel({ profile, warnings = [] }: IbanPanelProps) {
  const chunks = ibanChunks(profile.iban)

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="animate-rise-in border border-ink/15 bg-paper">
        {/* Başlık bandı — işletme kimliği */}
        <header className="border-b border-ink bg-ink px-6 py-7 text-paper">
          <div className="h-1 w-10 bg-brass" aria-hidden />
          <p className="mt-5 font-mono text-[10px] uppercase tracking-label text-brass-light">
            Ödeme bilgileri
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight">
            {profile.businessName}
          </h1>
          {profile.bank && (
            <p className="mt-1.5 text-sm text-paper/60">{profile.bank}</p>
          )}
        </header>

        {/* IBAN — sayfanın ana işi */}
        <div className="px-6 pb-6 pt-8">
          <p className="font-mono text-[10px] uppercase tracking-label text-ink-400">
            IBAN
          </p>

          <p
            className="tnum mt-3 select-all font-mono text-[1.6rem] font-medium leading-[1.35] tracking-tight text-ink sm:text-[1.75rem]"
            // Ekran okuyucu rakamları tek tek okusun diye boşluklu okuma.
            aria-label={`IBAN: ${chunks.join(' ')}`}
          >
            {chunks.map((chunk, index) => (
              <span key={index} className="mr-2.5 inline-block whitespace-nowrap">
                {chunk}
              </span>
            ))}
          </p>

          <div className="mt-7">
            <CopyButton value={ibanForClipboard(profile.iban)} />
          </div>
        </div>

        {warnings.length > 0 && (
          <div className="mx-6 mb-6 border-l-2 border-brass bg-brass/[0.07] px-4 py-3">
            {warnings.map((warning) => (
              <p key={warning.message} className="text-[13px] leading-relaxed text-ink-600">
                {warning.message}
              </p>
            ))}
          </div>
        )}

        {/* Doğrulama bilgileri */}
        <dl className="border-t border-rule">
          <div className="flex items-baseline justify-between gap-4 border-b border-rule px-6 py-4">
            <dt className="shrink-0 text-xs text-ink-400">Hesap sahibi</dt>
            <dd className="text-right text-[15px] font-medium text-ink">
              {profile.holder}
            </dd>
          </div>
          {profile.bank && (
            <div className="flex items-baseline justify-between gap-4 border-b border-rule px-6 py-4">
              <dt className="shrink-0 text-xs text-ink-400">Banka</dt>
              <dd className="text-right text-[15px] text-ink">{profile.bank}</dd>
            </div>
          )}
        </dl>

        {profile.note && (
          <p className="border-b border-rule px-6 py-4 text-sm leading-relaxed text-ink-600">
            {profile.note}
          </p>
        )}

        <div className="flex items-start gap-2.5 px-6 py-5">
          <ShieldIcon className="mt-px h-4 w-4 shrink-0 text-verd" />
          <p className="text-[13px] leading-relaxed text-ink-400">
            Göndermeden önce hesap sahibi adını kontrol edin. Bu sayfa arama
            motorlarına kapalıdır.
          </p>
        </div>
      </div>

      {/* Marka imzası */}
      <Link
        href="/"
        className="mt-6 flex items-center justify-center gap-2 text-ink-400 transition-colors hover:text-ink"
      >
        <NfcWaveIcon className="h-3.5 w-3.5 text-brass" />
        <span className="font-mono text-[10px] uppercase tracking-label">
          {siteConfig.name} ile hazırlandı
        </span>
      </Link>
    </div>
  )
}
