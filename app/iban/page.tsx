import type { Metadata } from 'next'
import Link from 'next/link'
import { IbanView } from '@/components/iban/IbanView'
import { NfcWaveIcon } from '@/components/ui/Icons'
import { resolveIbanAccounts } from '@/lib/iban/resolve'
import type { RawSearchParams } from '@/lib/iban/parse'
import { siteConfig, whatsappHref } from '@/lib/site-config'

/**
 * IBAN sayfası — kart okutulduğunda açılan ekran.
 *
 * Veriyi query param'dan alır:
 *   /iban?name=...&iban=...&holder=...&bank=...&note=...
 *
 * Bu, slug yapısından önce basılmış kartların adresi. Yeni kartlar
 * `/i/<slug>` kullanıyor; o sayfa aynı `resolveIbanAccounts` ve aynı
 * `IbanView` üzerinden çizilir. Query linkleri yapısı gereği tek hesaplı,
 * bu yüzden burada hesap seçim listesi hiç görünmez.
 */

export const metadata: Metadata = {
  title: 'Ödeme bilgileri',
  // İşletmenin IBAN'ı arama sonuçlarına düşmemeli.
  robots: { index: false, follow: false, nocache: true },
}

interface PageProps {
  searchParams: RawSearchParams
}

export default async function IbanPage({ searchParams }: PageProps) {
  const result = await resolveIbanAccounts({
    kind: 'query',
    params: searchParams,
  })

  return (
    <main className="paper-grid flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      {result.ok ? (
        <IbanView
          businessName={result.businessName}
          accounts={result.accounts}
        />
      ) : (
        <MissingData messages={result.errors.map((error) => error.message)} />
      )}
    </main>
  )
}

/**
 * Parametreler eksik/bozuk geldiğinde gösterilir.
 * Ekranı gören kişi büyük ihtimalle müşteri, işletme sahibi değil —
 * bu yüzden dil suçlayıcı değil, yönlendirici.
 */
function MissingData({ messages }: { messages: string[] }) {
  return (
    <div className="mx-auto w-full max-w-md border border-ink/15 bg-paper">
      <header className="border-b border-ink bg-ink px-6 py-7 text-paper">
        <div className="h-1 w-10 bg-brass" aria-hidden />
        <h1 className="mt-5 font-display text-2xl font-semibold leading-tight tracking-tight">
          Ödeme bilgileri görüntülenemedi
        </h1>
      </header>

      <div className="px-6 py-7">
        <p className="text-[15px] leading-relaxed text-ink-600">
          Bu bağlantıdaki bilgiler eksik göründüğü için IBAN gösterilemiyor.
          Lütfen kartı bir kez daha okutun; sorun sürerse işletmeye bildirin.
        </p>

        <ul className="mt-5 space-y-2 border-l-2 border-brass pl-4">
          {messages.map((message) => (
            <li key={message} className="text-sm text-ink-600">
              {message}
            </li>
          ))}
        </ul>

        <div className="mt-8 border-t border-rule pt-6">
          <p className="font-mono text-[10px] uppercase tracking-label text-ink-400">
            İşletme sahibi misiniz?
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">
            Kartınızın bağlantısı hatalı olabilir. Düzeltmemiz için bize
            yazabilirsiniz.
          </p>
          <a
            href={whatsappHref(
              'Merhaba, IBAN kartımın bağlantısında bir sorun var.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-sm border border-ink bg-ink px-5 text-[15px] font-medium text-paper transition-colors hover:bg-ink-800"
          >
            WhatsApp’tan bildir
          </a>
        </div>
      </div>

      <Link
        href="/"
        className="flex items-center justify-center gap-2 border-t border-rule py-4 text-ink-400 transition-colors hover:text-ink"
      >
        <NfcWaveIcon className="h-3.5 w-3.5 text-brass" />
        <span className="font-mono text-[10px] uppercase tracking-label">
          {siteConfig.name}
        </span>
      </Link>
    </div>
  )
}
