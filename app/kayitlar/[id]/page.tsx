import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AdminShell } from '@/components/admin/AdminShell'
import { RecordForm } from '@/components/admin/RecordForm'
import { removeRecord } from '@/lib/actions/records'
import { getRecordById } from '@/lib/iban/records'

export const metadata: Metadata = {
  title: 'Kaydı düzenle',
  robots: { index: false, follow: false, nocache: true },
}

export const dynamic = 'force-dynamic'

export default async function EditRecordPage({
  params,
}: {
  params: { id: string }
}) {
  const record = await getRecordById(params.id)
  if (!record) notFound()

  return (
    <AdminShell
      active="/kayitlar"
      title={record.businessName || record.holder}
      lead="Değişiklik kaydedildiği anda sahadaki kart yeni bilgiyi göstermeye başlar; kartı yeniden basmanız gerekmez."
      actions={
        <Link
          href="/kayitlar"
          className="text-sm text-ink-400 underline decoration-rule underline-offset-4 hover:text-ink"
        >
          Listeye dön
        </Link>
      }
    >
      <RecordForm
        mode="edit"
        initialValues={{
          id: record.id,
          slug: record.slug,
          businessName: record.businessName ?? '',
          holder: record.holder,
          note: record.note ?? '',
          internalNote: record.internalNote ?? '',
          active: record.active,
          accounts: record.accounts.map((account) => ({
            key: account.id,
            iban: account.iban,
            bank: account.bank ?? '',
            holder: account.holder ?? '',
            // Kayıtlı banka adı, IBAN'dan otomatik doldurma ile ezilmemeli.
            bankTouched: Boolean(account.bank),
          })),
        }}
      />

      {/* Silme — geri alınamaz olduğu için formdan ayrı ve en altta. */}
      <section className="mt-16 border-t border-rule pt-10">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Kaydı sil
        </h2>
        <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-ink-600">
          Silinen kayıt geri getirilemez ve <code className="font-mono text-[13px]">/i/{record.slug}</code>{' '}
          adresi çalışmayı bırakır — o adresi taşıyan basılı kart kullanılamaz
          hâle gelir. Kartı geçici olarak kapatmak istiyorsanız silmek yerine
          yukarıdaki <strong>Yayında</strong> kutusunu kaldırın.
        </p>

        <form action={removeRecord} className="mt-6">
          <input type="hidden" name="id" value={record.id} />
          <button
            type="submit"
            className="h-11 rounded-sm border border-brass-dark px-5 text-[15px] font-medium text-brass-dark transition-colors hover:bg-brass-dark hover:text-paper"
          >
            Kaydı kalıcı olarak sil
          </button>
        </form>
      </section>
    </AdminShell>
  )
}
