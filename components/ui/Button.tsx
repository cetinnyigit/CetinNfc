import Link from 'next/link'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'outline' | 'ghost'
type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  // Gölge yok: kontrast ve kenarlıkla ayrışıyor.
  primary:
    'bg-ink text-paper border border-ink hover:bg-ink-800 hover:border-ink-800',
  outline:
    'bg-transparent text-ink border border-ink/25 hover:border-ink hover:bg-ink/[0.04]',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-ink/[0.06]',
}

const sizes: Record<Size, string> = {
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-14 px-7 text-base',
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  variant?: Variant
  size?: Size
  children: ReactNode
  /** Harici linkler için otomatik rel/target. */
  external?: boolean
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  external,
  className = '',
  children,
  ...props
}: ButtonLinkProps) {
  const classes = [
    'inline-flex items-center justify-center gap-2.5 rounded-sm font-medium',
    'transition-colors duration-150',
    variants[variant],
    sizes[size],
    className,
  ].join(' ')

  const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href)

  if (isExternal) {
    return (
      <a
        href={href}
        className={classes}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
        {...props}
      >
        {children}
      </a>
    )
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  )
}
