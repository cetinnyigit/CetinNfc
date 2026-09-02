import Link from 'next/link'
import { Container } from '@/components/ui/Section'
import { Wordmark } from './Header'
import { siteConfig } from '@/lib/site-config'
import type { Product } from '@/lib/products/types'

export function Footer({ products }: { products: Product[] }) {
  return (
    <footer className="border-t border-rule-dark bg-ink text-paper">
      <Container>
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <Wordmark dark />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/55">
              {siteConfig.description}
            </p>
          </div>

          <nav aria-label="Ürünler">
            <p className="font-mono text-[10px] uppercase tracking-label text-paper/40">
              Ürünler
            </p>
            <ul className="mt-4 space-y-2.5">
              {products.map((product) => (
                <li key={product.slug}>
                  <Link
                    href={`/urunler/${product.slug}`}
                    className="text-sm text-paper/75 transition-colors hover:text-brass-light"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Site">
            <p className="font-mono text-[10px] uppercase tracking-label text-paper/40">
              Site
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  href="/#nasil-calisir"
                  className="text-sm text-paper/75 transition-colors hover:text-brass-light"
                >
                  Nasıl çalışır
                </Link>
              </li>
              <li>
                <Link
                  href="/#fiyatlar"
                  className="text-sm text-paper/75 transition-colors hover:text-brass-light"
                >
                  Fiyatlar
                </Link>
              </li>
              <li>
                <Link
                  href="/#sss"
                  className="text-sm text-paper/75 transition-colors hover:text-brass-light"
                >
                  Sık sorulanlar
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="text-sm text-paper/75 transition-colors hover:text-brass-light"
                >
                  İletişim
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-paper/10 py-6 text-xs text-paper/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. Tüm hakları
            saklıdır.
          </p>
          <p className="font-mono tracking-label">TÜRKİYE</p>
        </div>
      </Container>
    </footer>
  )
}
