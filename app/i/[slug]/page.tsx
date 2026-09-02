import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IbanPanel } from '@/components/iban/IbanPanel'
import { resolveIbanProfile } from '@/lib/iban/resolve'
import { normalizeSlug } from '@/lib/iban/slug'

/**
 * Karta yazılan kısa adres: /i/<slug>
 *
 * Sayfa statik olarak önbelleğe alınır. Bunun iki faydası var:
 *  - Kart okutulduğunda veritabanına gidilmez, ekran anında açılır.
 *  - Veritabanı geçici olarak erişilemez olsa bile sahadaki kartlar
 *    son bilinen doğru bilgiyi göstermeye devam eder.
 *
 * Kayıt güncellendiğinde önbellek `revalidatePath` ile anında tazelenir,
 * yani IBAN değişikliği beklemeden yayına girer.
 */
export const revalidate = 3600

/**
 * Derleme sırasında hiçbir sayfa üretilmez (veritabanına gidilmez); sayfalar
 * ilk okutulduğunda üretilip önbelleğe alınır. Böylece derleme veritabanından
 * bağımsız kalır ama sahadaki kartlar önbellekten anında açılır.
 */
export async function generateStaticParams() {
  return []
}

export const metadata: Metadata = {
  title: 'Ödeme bilgileri',
  robots: { index: false, follow: false, nocache: true },
}

interface PageProps {
  params: { slug: string }
}

export default async function IbanSlugPage({ params }: PageProps) {
  const slug = normalizeSlug(params.slug)
  const result = await resolveIbanProfile({ kind: 'slug', slug })

  // Kayıt yoksa veya pasifse: 404. Müşteriye teknik hata gösterilmez.
  if (!result.ok) notFound()

  return (
    <main className="paper-grid flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <IbanPanel profile={result.profile} warnings={result.warnings} />
    </main>
  )
}
