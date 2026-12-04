'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IbanPanel } from './IbanPanel'
import { ArrowIcon, NfcWaveIcon, ShieldIcon } from '@/components/ui/Icons'
import { groupIban } from '@/lib/iban/format'
import { siteConfig } from '@/lib/site-config'
import type { IbanAccountView } from '@/lib/iban/types'

interface IbanAccountPickerProps {
  businessName: string
  accounts: IbanAccountView[]
  /** Kayıt düzeyindeki not. Seçim listesinde de gösterilir. */
  note?: string
}

/**
 * Birden fazla hesabı olan kayıtlarda kart okutulunca açılan ekran.
 *
 * Seçim istemci tarafında tutulur, sayfa değişmez. Gerekçe: `/i/[slug]`
 * statik olarak önbelleğe alınıyor (bkz. o sayfadaki not). Hesap seçimi
 * URL'e taşınsaydı sayfa dinamikleşir, kart her okutmada veritabanına gider
 * ve veritabanı erişilemezken sahadaki kartlar çalışmaz hâle gelirdi.
 * Bu hâliyle hesaplar sayfayla birlikte geliyor: seçim ağ beklemeden açılır.
 */
export function IbanAccountPicker({
  businessName,
  accounts,
  note,
}: IbanAccountPickerProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const selected = accounts.find((account) => account.key === selectedKey)

  if (selected) {
    return (
      <div className="mx-auto w-full max-w-md">
        <button
          type="button"
          onClick={() => setSelectedKey(null)}
          className="mb-4 inline-flex h-11 items-center gap-2 rounded-sm border border-ink/25 bg-paper px-4 text-[14px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink/[0.04]"
        >
          <ArrowIcon className="h-4 w-4 rotate-180" />
          Diğer hesaplar
        </button>

        <IbanPanel profile={selected.profile} warnings={selected.warnings} />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="animate-rise-in border border-ink/15 bg-paper">
        {/* Başlık bandı — tek hesaplı ekranla aynı kimlik */}
        <header className="border-b border-ink bg-ink px-6 py-7 text-paper">
          <div className="h-1 w-10 bg-brass" aria-hidden />
          <p className="mt-5 font-mono text-[10px] uppercase tracking-label text-brass-light">
            Ödeme bilgileri
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight">
            {businessName}
          </h1>
          {/* Tek ifade olarak yazılıyor: React, metin + ifade komşuluğunda
              araya `<!-- -->` ayracı koyuyor ve okunabilirliği bozuyor. */}
          <p className="mt-1.5 text-sm text-paper/60">
            {`${accounts.length} hesap`}
          </p>
        </header>

        <p className="px-6 pb-5 pt-6 text-[15px] leading-relaxed text-ink-600">
          Göndermek istediğiniz hesabı seçin.
        </p>

        <ul>
          {accounts.map((account) => (
            <li key={account.key}>
              <button
                type="button"
                onClick={() => setSelectedKey(account.key)}
                className="group flex w-full items-center gap-4 border-t border-rule px-6 py-5 text-left transition-colors hover:bg-ink/[0.035] active:bg-ink/[0.06]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium leading-snug text-ink">
                    {account.label}
                  </span>
                  <span className="tnum mt-1.5 block break-all font-mono text-[12px] leading-relaxed text-ink-400">
                    {groupIban(account.profile.iban)}
                  </span>
                </span>
                <ArrowIcon className="h-4 w-4 shrink-0 text-ink-400 transition-colors group-hover:text-brass" />
              </button>
            </li>
          ))}
        </ul>

        {note && (
          <p className="border-t border-rule px-6 py-4 text-sm leading-relaxed text-ink-600">
            {note}
          </p>
        )}

        <div className="flex items-start gap-2.5 border-t border-rule px-6 py-5">
          <ShieldIcon className="mt-px h-4 w-4 shrink-0 text-verd" />
          <p className="text-[13px] leading-relaxed text-ink-400">
            Hesabı seçtiğinizde IBAN tek dokunuşla kopyalanır. Bu sayfa arama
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
