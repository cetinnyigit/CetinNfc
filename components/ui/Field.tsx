import type { ReactNode } from 'react'

export const inputClass =
  'h-14 w-full rounded-sm border border-ink/20 bg-paper px-4 text-[17px] text-ink placeholder:text-ink-400/50 focus:border-ink focus:outline-none'

export type FieldTone = 'neutral' | 'ok' | 'warn' | 'error'

const toneClasses: Record<FieldTone, string> = {
  neutral: 'text-ink-400',
  ok: 'text-verd',
  warn: 'text-brass-dark',
  error: 'text-brass-dark',
}

export function Field({
  label,
  required,
  hint,
  error,
  tone = 'neutral',
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  error?: string
  tone?: FieldTone
  children: ReactNode
}) {
  const message = error ?? hint
  const messageTone: FieldTone = error ? 'error' : tone

  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-label text-ink-400">
        {label}
        {required && <span className="text-brass">zorunlu</span>}
      </span>
      {children}
      {message && (
        <span className={`mt-2 block text-[13px] ${toneClasses[messageTone]}`}>
          {message}
        </span>
      )}
    </label>
  )
}
