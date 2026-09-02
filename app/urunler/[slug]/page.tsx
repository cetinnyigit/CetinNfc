import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { Container, Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import {
  ArrowIcon,
  CheckIcon,
  ProductGlyph,
  WhatsAppIcon,
} from '@/components/ui/Icons'
import {
  getProductBySlug,
  getProductSlugs,
  getProducts,
} from '@/lib/products/repository'
import { whatsappHref } from '@/lib/site-config'

interface PageProps {
  params: { slug: string }
}

/** Katalogdaki her ürün için sayfa build sırasında üretilir. */
export async function generateStaticParams() {
  const slugs = await getProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug)
  if (!product) return { title: 'Ürün bulunamadı' }

  return {
    title: product.name,
    description: product.tagline,
    alternates: { canonical: `/urunler/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.tagline,
      url: `/urunler/${product.slug}`,
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const [product, allProducts] = await Promise.all([
    getProductBySlug(params.slug),
    getProducts(),
  ])

  if (!product) notFound()

  const others = allProducts.filter((item) => item.slug !== product.slug)
  const accentText = product.accent === 'verd' ? 'text-verd' : 'text-brass'
  const accentBorder =
    product.accent === 'verd' ? 'border-verd/25' : 'border-brass/30'
  const accentBg = product.accent === 'verd' ? 'bg-verd/[0.06]' : 'bg-brass/[0.07]'

  return (
    <>
      <Header />
      <main>
        <div className="paper-grid border-b border-rule">
          <Container>
            <nav aria-label="Konum" className="pt-8">
              <ol className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-label text-ink-400">
                <li>
                  <Link href="/" className="hover:text-ink">
                    Anasayfa
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href="/#urunler" className="hover:text-ink">
                    Ürünler
                  </Link>
                </li>
              </ol>
            </nav>

            <div className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
              <div>
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center border ${accentBorder} ${accentBg} ${accentText}`}
                >
                  <ProductGlyph icon={product.icon} className="h-5 w-5" />
                </span>

                <h1 className="mt-7 max-w-2xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
                  {product.name}
                </h1>

                <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-600">
                  {product.tagline}
                </p>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink
                    href={whatsappHref(
                      `Merhaba, ${product.name} sipariş etmek istiyorum.`
                    )}
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    <WhatsAppIcon className="h-[18px] w-[18px]" />
                    Sipariş ver
                  </ButtonLink>

                  {product.demoHref && (
                    <ButtonLink
                      href={product.demoHref}
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      {product.demoLabel ?? 'Örneği gör'}
                      <ArrowIcon className="h-4 w-4" />
                    </ButtonLink>
                  )}
                </div>
              </div>

              {/* Künye: kart okutulunca ne olur + fiyat */}
              <aside className="self-start border border-ink/15 bg-paper">
                <div className="border-b border-rule px-6 py-4">
                  <p className="font-mono text-[10px] uppercase tracking-label text-ink-400">
                    Künye
                  </p>
                </div>
                <dl className="divide-y divide-rule">
                  <div className="px-6 py-4">
                    <dt className="text-xs text-ink-400">Kart okutulunca</dt>
                    <dd className="mt-1 text-[15px]">{product.destination}</dd>
                  </div>
                  <div className="px-6 py-4">
                    <dt className="text-xs text-ink-400">Yönlendirme tipi</dt>
                    <dd className="mt-1 text-[15px]">
                      {product.actionKind === 'external-link'
                        ? 'Doğrudan platform linki'
                        : 'Size özel barındırılan sayfa'}
                    </dd>
                  </div>
                  <div className="px-6 py-4">
                    <dt className="text-xs text-ink-400">Fiyat</dt>
                    <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">
                      {product.priceLabel}
                      {product.priceHint && (
                        <span className="ml-1.5 text-xs font-normal text-ink-400">
                          {product.priceHint}
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </aside>
            </div>
          </Container>
        </div>

        <Section index="01" eyebrow="Ne işe yarar" title="Kısaca">
          <p className="max-w-prose text-[17px] leading-relaxed text-ink-600">
            {product.description}
          </p>

          <ul className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-2">
            {product.features.map((feature) => (
              <li key={feature} className="flex gap-3.5 bg-paper p-6">
                <CheckIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-verd" />
                <span className="text-[15px] leading-relaxed">{feature}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section index="02" eyebrow="Kimler kullanıyor" title="Kimin için uygun">
          <div className="grid gap-10 lg:grid-cols-2">
            <ul className="space-y-3">
              {product.audience.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 border-b border-rule pb-3 text-[15px]"
                >
                  <span className="h-1.5 w-1.5 shrink-0 bg-brass" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <div className="border border-ink/15 bg-paper-200 p-7 sm:p-9">
              <p className="font-mono text-[11px] uppercase tracking-label text-brass-dark">
                Sipariş sonrası
              </p>
              <ol className="mt-6 space-y-6">
                {product.setupSteps.map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span className="tnum shrink-0 font-mono text-xs text-ink-400">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[15px] leading-relaxed text-ink-600">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Section>

        {others.length > 0 && (
          <Section index="03" eyebrow="Diğer kartlar" title="Bunlar da var">
            <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
              {others.map((item) => (
                <Link
                  key={item.slug}
                  href={`/urunler/${item.slug}`}
                  className="group flex items-start justify-between gap-6 bg-paper p-7 transition-colors hover:bg-paper-200"
                >
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-600">
                      {item.tagline}
                    </p>
                  </div>
                  <ArrowIcon className="mt-1 h-5 w-5 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </Section>
        )}
      </main>
      <Footer products={allProducts} />
    </>
  )
}
