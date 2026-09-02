import Link from 'next/link'
import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Section'
import { NfcWaveIcon } from '@/components/ui/Icons'
import { logout } from '@/lib/actions/auth'
import { siteConfig } from '@/lib/site-config'

const navItems = [
  { href: '/olustur', label: 'Yeni kayıt' },
  { href: '/kayitlar', label: 'Kayıtlar' },
]

/** Yönetim ekranlarının ortak çerçevesi: üst menü + başlık bandı. */
export function AdminShell({
  title,
  lead,
  active,
  actions,
  children,
}: {
  title: string
  lead?: string
  active: '/olustur' | '/kayitlar'
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-rule bg-paper">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-8">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <NfcWaveIcon className="h-5 w-5 text-brass" strokeWidth={1.75} />
                <span className="font-display text-[15px] font-semibold uppercase tracking-[0.18em] text-ink">
                  {siteConfig.name}
                </span>
              </Link>

              <nav aria-label="Yönetim menüsü" className="flex items-center gap-6">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active === item.href ? 'page' : undefined}
                    className={`text-sm transition-colors ${
                      active === item.href
                        ? 'text-ink underline decoration-brass decoration-2 underline-offset-8'
                        : 'text-ink-400 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <form action={logout}>
              <button
                type="submit"
                className="text-sm text-ink-400 transition-colors hover:text-ink"
              >
                Çıkış
              </button>
            </form>
          </div>
        </Container>
      </header>

      <main>
        <div className="paper-grid border-b border-rule">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6 py-10 sm:py-12">
              <div>
                <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  {title}
                </h1>
                {lead && (
                  <p className="mt-3 max-w-prose text-[16px] leading-relaxed text-ink-600">
                    {lead}
                  </p>
                )}
              </div>
              {actions}
            </div>
          </Container>
        </div>

        <Container>
          <div className="py-10 sm:py-14">{children}</div>
        </Container>
      </main>
    </div>
  )
}
