import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin/AdminShell'
import { RecordForm } from '@/components/admin/RecordForm'

/**
 * Yeni müşteri kaydı oluşturma ekranı.
 * middleware tarafından parola ile korunur.
 */
export const metadata: Metadata = {
  title: 'Yeni kayıt',
  robots: { index: false, follow: false, nocache: true },
}

export default function CreateRecordPage() {
  return (
    <AdminShell
      active="/olustur"
      title="Yeni kayıt"
      lead="Müşterinin bilgilerini girin, kaydedin, çıkan kısa linki NFC kartına yazın. IBAN sonradan değişirse kartı yeniden basmadan buradan güncellersiniz."
    >
      <RecordForm mode="create" />
    </AdminShell>
  )
}
