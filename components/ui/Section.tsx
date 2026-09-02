import type { ReactNode } from 'react'

export function Container({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  )
}

interface SectionProps {
  id?: string
  /** "01", "02" — bölüm numarası, matbaa/defter hissi için. */
  index?: string
  eyebrow?: string
  title?: ReactNode
  lead?: ReactNode
  children: ReactNode
  /** Koyu ink zeminli bölüm. */
  dark?: boolean
  className?: string
}

/**
 * Sayfa bölümü: üstte ince ayraç çizgisi, sol tarafta numaralı etiket.
 * Kart kutuları yerine hat ve tipografiyle ritim kurar.
 */
export function Section({
  id,
  index,
  eyebrow,
  title,
  lead,
  children,
  dark = false,
  className = '',
}: SectionProps) {
  return (
    <section
      id={id}
      className={[
        'scroll-mt-20 border-t py-16 sm:py-24',
        dark
          ? 'border-rule-dark bg-ink text-paper'
          : 'border-rule bg-paper text-ink',
        className,
      ].join(' ')}
    >
      <Container>
        {(eyebrow || index) && (
          <div className="mb-5 flex items-center gap-3">
            {index && (
              <span
                className={`font-mono text-[11px] tracking-label ${
                  dark ? 'text-brass-light/70' : 'text-ink-400'
                }`}
              >
                {index}
              </span>
            )}
            <span
              className={`h-px w-6 ${dark ? 'bg-brass-light/40' : 'bg-rule'}`}
              aria-hidden
            />
            {eyebrow && (
              <span
                className={`font-mono text-[11px] uppercase tracking-label ${
                  dark ? 'text-brass-light' : 'text-brass-dark'
                }`}
              >
                {eyebrow}
              </span>
            )}
          </div>
        )}

        {title && (
          <h2 className="max-w-3xl font-display text-3xl font-semibold leading-[1.12] tracking-tight sm:text-4xl">
            {title}
          </h2>
        )}

        {lead && (
          <p
            className={`mt-4 max-w-prose text-[17px] leading-relaxed ${
              dark ? 'text-paper/70' : 'text-ink-600'
            }`}
          >
            {lead}
          </p>
        )}

        <div className={title || lead ? 'mt-12' : ''}>{children}</div>
      </Container>
    </section>
  )
}
