import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { AdminShell } from '@/components/admin/AdminShell'
import { CopyButton } from '@/components/iban/CopyButton'
import { ArrowIcon } from '@/components/ui/Icons'
import { inputClass } from '@/components/ui/Field'
import { groupIban } from '@/lib/iban/format'
import { listRecords } from '@/lib/iban/records'

export const metadata: Metadata = {
  title: 'Kayıtlar',
  robots: { index: false, follow: false, nocache: true },
}

// Liste her zaman güncel veriyi göstermeli; önbelleğe alınmaz.
export const dynamic = 'force-dynamic'

/** Linkleri, aracın açıldığı adrese göre kurar. */
function currentOrigin(): string {
  const headerList = headers()
  const host = headerList.get('host') ?? ''
  const protocol = host.startsWith('localhost') || host.startsWith('127.0.0.1')
    ? 'http'
    : (headerList.get('x-forwarded-proto') ?? 'https')
  return `${protocol}://${host}`
}

export default async function RecordsPage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const query = searchParams.q?.trim() ?? ''
  const records = await listRecords(query)
  const origin = currentOrigin()

  return (
    <AdminShell
      active="/kayitlar"
      title="Kayıtlar"
      lead="Kartı basılmış tüm müşteriler. IBAN’ı güncellediğinizde sahadaki kart yeniden basılmadan yeni bilgiyi gösterir."
      actions={
        <Link
          href="/olustur"
          className="inline-flex h-11 items-center gap-2 rounded-sm border border-ink bg-ink px-5 text-[15px] font-medium text-paper transition-colors hover:bg-ink-800"
        >
          Yeni kayıt
        </Link>
      }
    >
      <form method="get" className="mb-8 flex max-w-lg items-stretch gap-3">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="İşletme, hesap sahibi, adres, banka veya IBAN ara"
          className={inputClass}
        />
        <button
          type="submit"
          className="shrink-0 rounded-sm border border-ink/25 px-5 text-[15px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink/[0.04]"
        >
          Ara
        </button>
      </form>

      {records.length === 0 ? (
        <div className="border border-dashed border-rule bg-paper-200/50 px-6 py-16 text-center">
          <p className="text-[15px] text-ink-600">
            {query
              ? `“${query}” için kayıt bulunamadı.`
              : 'Henüz kayıt yok. İlk müşteriniz için bir kayıt oluşturun.'}
          </p>
          {query && (
            <Link
              href="/kayitlar"
              className="mt-4 inline-block text-sm text-ink-400 underline decoration-rule underline-offset-4 hover:text-ink"
            >
              Aramayı temizle
            </Link>
          )}
        </div>
      ) : (
        <>
          <p className="mb-4 font-mono text-[11px] uppercase tracking-label text-ink-400">
            {records.length} kayıt
          </p>

          <ul className="border border-rule">
            {records.map((record, index) => {
              const url = `${origin}/i/${record.slug}`

              return (
                <li
                  key={record.id}
                  className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6 ${
                    index > 0 ? 'border-t border-rule' : ''
                  } ${record.active ? 'bg-paper' : 'bg-paper-200/60'}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h2 className="font-display text-lg font-semibold tracking-tight">
                        {record.businessName || record.holder}
                      </h2>
                      {!record.active && (
                        <span className="border border-ink/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-label text-ink-400">
                          Yayında değil
                        </span>
                      )}
                      {record.accounts.length > 1 && (
                        <span className="border border-brass/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-label text-brass-dark">
                          {`${record.accounts.length} hesap`}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-ink-600">{record.holder}</p>

                    {/* Hesaplar alt alta: kaç IBAN'ı olduğu listeden görünsün. */}
                    <ul className="mt-2 space-y-1">
                      {record.accounts.map((account) => (
                        <li
                          key={account.id}
                          className="tnum break-all font-mono text-[12px] text-ink-400"
                        >
                          {groupIban(account.iban)}
                          {account.bank && ` · ${account.bank}`}
                        </li>
                      ))}
                    </ul>

                    <p className="mt-1.5 break-all font-mono text-[12px] text-brass-dark">
                      /i/{record.slug}
                    </p>

                    {record.internalNote && (
                      <p className="mt-2 text-[13px] text-ink-400">
                        {record.internalNote}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <CopyButton
                      value={url}
                      label="Linki kopyala"
                      copiedLabel="Kopyalandı"
                      size="sm"
                      showStatus={false}
                    />
                    <Link
                      href={`/kayitlar/${record.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-ink/25 px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink/[0.04]"
                    >
                      Düzenle
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </AdminShell>
  )
}
