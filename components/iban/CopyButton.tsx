'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckIcon, CopyIcon } from '@/components/ui/Icons'
import { copyToClipboard } from '@/lib/clipboard'

type CopyState = 'idle' | 'copied' | 'failed'

interface CopyButtonProps {
  /** Panoya yazılacak metin. */
  value: string
  label?: string
  copiedLabel?: string
  /**
   * `lg`: kart sayfasındaki tam genişlik buton.
   * `md`: form içindeki buton (tam genişlik).
   * `sm`: liste satırındaki kompakt buton (içerik kadar genişler).
   */
  size?: 'lg' | 'md' | 'sm'
  /** Butonun altındaki durum satırı gösterilsin mi. */
  showStatus?: boolean
  className?: string
}

export function CopyButton({
  value,
  label = 'IBAN’ı kopyala',
  copiedLabel = 'Kopyalandı',
  size = 'lg',
  showStatus = true,
  className = '',
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle')
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleClick = useCallback(async () => {
    const ok = await copyToClipboard(value)
    setState(ok ? 'copied' : 'failed')

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setState('idle'), 2600)

    // Kısa dokunsal geri bildirim — destekleyen cihazlarda.
    if (ok && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(12)
    }
  }, [value])

  const isCopied = state === 'copied'

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        className={[
          'inline-flex items-center justify-center gap-2.5 rounded-sm border',
          'font-semibold transition-colors duration-150 active:translate-y-px',
          size === 'lg' && 'h-16 w-full gap-3 text-lg',
          size === 'md' && 'h-11 w-full text-[15px]',
          size === 'sm' && 'h-9 px-3.5 text-[13px]',
          isCopied
            ? 'border-verd bg-verd text-paper'
            : 'border-ink bg-ink text-paper hover:bg-ink-800',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {isCopied ? (
          <CheckIcon className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} strokeWidth={2} />
        ) : (
          <CopyIcon className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
        )}
        {isCopied ? copiedLabel : label}
      </button>

      {/* Ekran okuyucular ve kopyalama başarısız olduğunda görünen durum satırı */}
      {showStatus && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-3 min-h-[1.25rem] text-center text-sm ${
            state === 'failed' ? 'text-brass-dark' : 'text-ink-400'
          }`}
        >
          {state === 'copied' && 'Panoya kopyalandı.'}
          {state === 'failed' &&
            'Kopyalanamadı. Metne basılı tutup elle seçebilirsiniz.'}
        </p>
      )}
    </div>
  )
}
