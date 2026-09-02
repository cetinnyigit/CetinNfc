import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { CheckIcon } from '@/components/ui/Icons'
import { siteConfig, whatsappHref } from '@/lib/site-config'
import type { Product } from '@/lib/products/types'

/**
 * Adet kademeleri. Rakamlar placeholder — `price` alanlarını kendi
 * fiyatlarınızla değiştirin.
 */
const tiers = [
  {
    id: 'tek',
    name: 'Tek kart',
    quantity: '1 – 4 adet',
    price: siteConfig.pricePlaceholder, // TODO: fiyat
    unit: 'adet',
    description: 'Denemek isteyen ya da tek masası olan işletmeler için.',
    features: ['Tek kart, tek yönlendirme', 'Kargo dahil', 'Kart size kodlanmış gelir'],
    featured: false,
  },
  {
    id: 'esnaf',
    name: 'Esnaf paketi',
    quantity: '5 – 19 adet',
    price: siteConfig.pricePlaceholder, // TODO: fiyat
    unit: 'adet',
    description: 'Birden fazla masası veya şubesi olan işletmeler için.',
    features: [
      'Karışık sipariş verebilirsiniz (yorum + IBAN)',
      'Kargo dahil',
      'Yönlendirme adresini sonradan değiştirme desteği',
    ],
    featured: true,
  },
  {
    id: 'toplu',
    name: 'Toplu sipariş',
    quantity: '20 adet ve üzeri',
    price: siteConfig.pricePlaceholder, // TODO: fiyat
    unit: 'adet',
    description: 'Zincir işletmeler ve bayiler için.',
    features: [
      'Adede göre özel fiyat',
      'Kart üzerine logo/işletme adı baskısı',
      'Öncelikli üretim',
    ],
    featured: false,
  },
]

export function Pricing({ products }: { products: Product[] }) {
  return (
    <Section
      id="fiyatlar"
      index="03"
      eyebrow="Fiyatlar"
      title="Aylık ödeme yok, tek seferlik"
      lead="Kartı bir kez alırsınız, ömrü boyunca çalışır. Abonelik, komisyon veya gizli ücret yoktur."
    >
      <div className="grid gap-px border border-rule bg-rule lg:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={`relative flex flex-col p-7 sm:p-9 ${
              tier.featured ? 'bg-ink text-paper' : 'bg-paper'
            }`}
          >
            {tier.featured && (
              <span className="absolute right-7 top-7 border border-brass-light/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-label text-brass-light sm:right-9 sm:top-9">
                En sık tercih
              </span>
            )}

            <p
              className={`font-mono text-[11px] uppercase tracking-label ${
                tier.featured ? 'text-brass-light' : 'text-brass-dark'
              }`}
            >
              {tier.quantity}
            </p>

            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">
              {tier.name}
            </h3>

            <p
              className={`mt-2.5 text-[15px] leading-relaxed ${
                tier.featured ? 'text-paper/70' : 'text-ink-600'
              }`}
            >
              {tier.description}
            </p>

            <div className="mt-7 flex items-baseline gap-2">
              <span className="font-display text-4xl font-semibold tracking-tight">
                {tier.price}
              </span>
              <span
                className={`text-sm ${
                  tier.featured ? 'text-paper/50' : 'text-ink-400'
                }`}
              >
                / {tier.unit}
              </span>
            </div>

            <ul className="mt-7 space-y-3">
              {tier.features.map((feature) => (
                <li key={feature} className="flex gap-3 text-sm leading-relaxed">
                  <CheckIcon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      tier.featured ? 'text-brass-light' : 'text-verd'
                    }`}
                  />
                  <span className={tier.featured ? 'text-paper/85' : 'text-ink-600'}>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-9">
              <ButtonLink
                href={whatsappHref(
                  `Merhaba, ${tier.name} (${tier.quantity}) hakkında bilgi almak istiyorum.`
                )}
                variant={tier.featured ? 'primary' : 'outline'}
                className={`w-full ${
                  tier.featured
                    ? 'border-paper bg-paper text-ink hover:border-brass-light hover:bg-brass-light'
                    : ''
                }`}
              >
                Fiyat teklifi al
              </ButtonLink>
            </div>
          </div>
        ))}
      </div>

      {/* Ürün bazlı liste fiyatları — katalogdan geliyor. */}
      <div className="mt-10 border border-rule">
        <p className="border-b border-rule bg-paper-200 px-6 py-3 font-mono text-[11px] uppercase tracking-label text-ink-400">
          Kart türüne göre liste fiyatı
        </p>
        <dl>
          {products.map((product, index) => (
            <div
              key={product.slug}
              className={`flex items-center justify-between gap-4 px-6 py-4 ${
                index > 0 ? 'border-t border-rule' : ''
              }`}
            >
              <dt className="text-[15px] text-ink">{product.name}</dt>
              <dd className="shrink-0 font-display font-semibold tracking-tight">
                {product.priceLabel}
                {product.priceHint && (
                  <span className="ml-1.5 text-xs font-normal text-ink-400">
                    {product.priceHint}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-ink-400">
        {siteConfig.pricingNote}
      </p>
    </Section>
  )
}
