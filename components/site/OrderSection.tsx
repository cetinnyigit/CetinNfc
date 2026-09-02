import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { WhatsAppIcon } from '@/components/ui/Icons'
import { siteConfig, whatsappHref } from '@/lib/site-config'
import type { Product } from '@/lib/products/types'

/**
 * Sipariş alma bölümü.
 * Backend yok: her buton, o ürüne göre ön-doldurulmuş bir WhatsApp mesajı açar.
 */
export function OrderSection({ products }: { products: Product[] }) {
  return (
    <Section
      id="iletisim"
      index="05"
      eyebrow="Sipariş & iletişim"
      title="Bir mesaj yeter"
      lead="Hangi kartı istediğinizi ve yönlendirilecek adresi yazın; kartınızı hazırlayıp kargoya verelim. Karar vermeden önce sormak istediğiniz her şeyi de yine buradan sorabilirsiniz."
      dark
    >
      <div className="grid gap-px border border-rule-dark bg-rule-dark lg:grid-cols-[1.2fr_0.8fr]">
        <div className="bg-ink p-8 sm:p-10">
          <p className="font-mono text-[11px] uppercase tracking-label text-brass-light">
            Hazır mesajla başlayın
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-paper/70">
            Aşağıdaki butonlardan birine dokunun; WhatsApp mesajı ürün bilgisiyle
            doldurulmuş olarak açılır, siz sadece göndermeye basın.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            {products.map((product) => (
              <ButtonLink
                key={product.slug}
                href={whatsappHref(
                  `Merhaba, ${product.name} sipariş etmek istiyorum. Bilgi alabilir miyim?`
                )}
                size="lg"
                className="w-full justify-start border-paper/20 bg-transparent text-paper hover:border-brass-light hover:bg-brass-light/10"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] text-brass-light" />
                {product.shortName} için yaz
              </ButtonLink>
            ))}

            <ButtonLink
              href={whatsappHref('Merhaba, kartlar hakkında bir sorum olacaktı.')}
              size="lg"
              className="w-full justify-start border-paper bg-paper text-ink hover:border-brass-light hover:bg-brass-light"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Önce soru sormak istiyorum
            </ButtonLink>
          </div>
        </div>

        <div className="bg-ink p-8 sm:p-10">
          <dl className="space-y-7">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-label text-paper/40">
                WhatsApp
              </dt>
              <dd className="mt-1.5 tnum font-mono text-[15px] text-paper">
                {siteConfig.contact.whatsappDisplay}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-label text-paper/40">
                E-posta
              </dt>
              <dd className="mt-1.5">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="text-[15px] text-paper underline decoration-brass-light/40 underline-offset-4 hover:decoration-brass-light"
                >
                  {siteConfig.contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-label text-paper/40">
                Çalışma saatleri
              </dt>
              <dd className="mt-1.5 text-[15px] text-paper/80">
                {siteConfig.contact.hours}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-label text-paper/40">
                Teslimat
              </dt>
              <dd className="mt-1.5 text-[15px] text-paper/80">
                {siteConfig.contact.city}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </Section>
  )
}
