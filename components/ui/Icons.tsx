import type { SVGProps } from 'react'
import type { ProductIcon } from '@/lib/products/types'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

/** NFC dalgaları — markanın ana motifi. */
export function NfcWaveIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M7 8.5a5 5 0 0 1 0 7" />
      <path d="M10.5 6a9 9 0 0 1 0 12" />
      <path d="M14 3.5a13 13 0 0 1 0 17" />
    </svg>
  )
}

/** Telefonu karta yaklaştırma hareketi. */
export function TapIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="2.5" width="10" height="19" rx="1.5" />
      <path d="M6.5 5.5h3" />
      <path d="M17 9a5 5 0 0 1 0 6" />
      <path d="M20 6.5a9 9 0 0 1 0 11" />
    </svg>
  )
}

export function ReviewIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m12 3.5 2.6 5.3 5.9.85-4.25 4.14 1 5.86L12 16.8l-5.25 2.75 1-5.86L3.5 9.65l5.9-.85z" />
    </svg>
  )
}

export function IbanIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 9.5 12 4l9 5.5" />
      <path d="M4.5 9.5v9M9.5 9.5v9M14.5 9.5v9M19.5 9.5v9" />
      <path d="M2.5 20.5h19" />
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="4" y="2.5" width="16" height="19" rx="1" />
      <path d="M8 7.5h8M8 11.5h8M8 15.5h5" />
    </svg>
  )
}

export function CardIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
      <path d="M2.5 9.5h19" />
      <path d="M6 14.5h4" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="9" y="9" width="11.5" height="11.5" rx="1.5" />
      <path d="M15 5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  )
}

export function ArrowIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.5 12h15M13.5 6l6 6-6 6" />
    </svg>
  )
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3 4.5 6v6c0 4.2 3 7.5 7.5 9 4.5-1.5 7.5-4.8 7.5-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m0 1.82c2.16 0 4.19.84 5.72 2.37a8.03 8.03 0 0 1 2.37 5.72c0 4.46-3.63 8.09-8.1 8.09a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.11.82.83-3.04-.2-.31a8.05 8.05 0 0 1-1.24-4.32c0-4.46 3.63-8.09 8.1-8.09m-3.6 4.13c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.6c.13.17 1.76 2.7 4.27 3.78.6.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.08.15-1.19-.06-.1-.23-.17-.48-.29-.25-.13-1.48-.73-1.71-.81-.23-.09-.4-.13-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.24-.74-.67-1.25-1.49-1.39-1.74-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.35-.77-1.85-.2-.48-.41-.42-.56-.42z" />
    </svg>
  )
}

const productIcons: Record<ProductIcon, (props: IconProps) => JSX.Element> = {
  review: ReviewIcon,
  iban: IbanIcon,
  menu: MenuIcon,
  card: CardIcon,
}

/** Katalogdaki `icon` anahtarını bileşene çevirir. */
export function ProductGlyph({
  icon,
  ...props
}: IconProps & { icon: ProductIcon }) {
  const Glyph = productIcons[icon] ?? CardIcon
  return <Glyph {...props} />
}
