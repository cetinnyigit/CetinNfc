import Link from 'next/link'
import { Container } from '@/components/ui/Section'
import { NfcWaveIcon, WhatsAppIcon } from '@/components/ui/Icons'
import { defaultOrderMessage, siteConfig, whatsappHref } from '@/lib/site-config'

const navItems = [
  { href: '/#urunler', label: 'Ürünler' },
  { href: '/#nasil-calisir', label: 'Nasıl çalışır' },
  { href: '/#fiyatlar', label: 'Fiyatlar' },
  { href: '/#sss', label: 'Sık sorulanlar' },
]

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5">
      <NfcWaveIcon
        className={`h-5 w-5 ${dark ? 'text-brass-light' : 'text-brass'}`}
        strokeWidth={1.75}
      />
      <span
        className={`font-display text-[15px] font-semibold uppercase tracking-[0.18em] ${
          dark ? 'text-paper' : 'text-ink'
        }`}
      >
        {siteConfig.name}
      </span>
    </Link>
  )
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Wordmark />

          <nav
            aria-label="Ana menü"
            className="hidden items-center gap-7 md:flex"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-ink-600 transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <a
            href={whatsappHref(defaultOrderMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-sm border border-ink bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-ink-800"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Sipariş ver</span>
            <span className="sm:hidden">Yazın</span>
          </a>
        </div>
      </Container>

      {/* Mobilde menü: hamburger yerine yatay kaydırmalı şerit. JS gerekmiyor. */}
      <div className="border-t border-rule md:hidden">
        <Container>
          <nav
            aria-label="Ana menü (mobil)"
            className="-mx-1 flex gap-5 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap px-1 text-[13px] text-ink-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </Container>
      </div>
    </header>
  )
}
