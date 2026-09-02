import Link from 'next/link'
import { NfcWaveIcon } from '@/components/ui/Icons'
import { ButtonLink } from '@/components/ui/Button'
import { siteConfig } from '@/lib/site-config'

export default function NotFound() {
  return (
    <main className="paper-grid flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <Link href="/" className="inline-flex items-center gap-2.5">
        <NfcWaveIcon className="h-5 w-5 text-brass" />
        <span className="font-display text-[15px] font-semibold uppercase tracking-[0.18em]">
          {siteConfig.name}
        </span>
      </Link>

      <p className="mt-12 font-mono text-[11px] uppercase tracking-label text-brass-dark">
        404
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Bu sayfa bulunamadı
      </h1>
      <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-600">
        Aradığınız bağlantı taşınmış ya da hiç var olmamış olabilir.
      </p>

      <ButtonLink href="/" size="lg" className="mt-8">
        Anasayfaya dön
      </ButtonLink>
    </main>
  )
}
