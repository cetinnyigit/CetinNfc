import Link from 'next/link'
import { Section } from '@/components/ui/Section'
import { ArrowIcon, ProductGlyph } from '@/components/ui/Icons'
import type { Product } from '@/lib/products/types'

/**
 * Katalogdan gelen ürünleri listeler. Kaç ürün olduğunu bilmez —
 * yeni bir kart türü eklendiğinde bu dosya değişmez.
 */
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <Section
      id="urunler"
      index="01"
      eyebrow="Ürünler"
      title="İşinize göre kart seçin"
      lead="Her kart tek bir işi yapar ve onu iyi yapar. Aynı işletmede birden fazla kart türünü birlikte kullanabilirsiniz."
    >
      <div className="grid gap-px border border-rule bg-rule md:grid-cols-2">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </Section>
  )
}

function ProductCard({ product }: { product: Product }) {
  const accent =
    product.accent === 'verd'
      ? { text: 'text-verd', border: 'border-verd/25', bg: 'bg-verd/[0.06]' }
      : { text: 'text-brass', border: 'border-brass/30', bg: 'bg-brass/[0.07]' }

  return (
    <article className="group relative flex flex-col bg-paper p-7 transition-colors hover:bg-paper-200 sm:p-9">
      <div className="flex items-start justify-between gap-4">
        <span
          className={`inline-flex h-11 w-11 items-center justify-center border ${accent.border} ${accent.bg} ${accent.text}`}
        >
          <ProductGlyph icon={product.icon} className="h-5 w-5" />
        </span>

        {product.badge && (
          <span className="border border-ink/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-label text-ink-400">
            {product.badge}
          </span>
        )}
      </div>

      <h3 className="mt-6 font-display text-2xl font-semibold leading-tight tracking-tight">
        <Link href={`/urunler/${product.slug}`} className="before:absolute before:inset-0">
          {product.name}
        </Link>
      </h3>

      <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
        {product.tagline}
      </p>

      <dl className="mt-6 border-t border-rule pt-4">
        <dt className="font-mono text-[10px] uppercase tracking-label text-ink-400">
          Kart okutulunca
        </dt>
        <dd className="mt-1.5 text-sm text-ink">{product.destination}</dd>
      </dl>

      <div className="mt-auto flex items-end justify-between gap-4 pt-8">
        <div>
          <span className="font-display text-xl font-semibold tracking-tight">
            {product.priceLabel}
          </span>
          {product.priceHint && (
            <span className="ml-1.5 text-xs text-ink-400">
              {product.priceHint}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
          Detay
          <ArrowIcon className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  )
}
