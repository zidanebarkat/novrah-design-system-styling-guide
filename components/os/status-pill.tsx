import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { BookingStatus } from '@/lib/os/types'

export type StatusTone = 'success' | 'warning' | 'error' | 'royal' | 'neutral' | 'inverted'

const TONE_CLASSES: Record<StatusTone, string> = {
  success:
    'bg-success-soft text-on-success-soft ring-1 ring-inset ring-success/25',
  warning:
    'bg-warning-soft text-on-warning-soft ring-1 ring-inset ring-warning/25',
  error: 'bg-error-soft text-on-error-soft ring-1 ring-inset ring-error/25',
  royal: 'bg-royal-violet text-white-pure',
  neutral:
    'bg-surface-tertiary text-on-surface-secondary ring-1 ring-inset ring-outline-subtle',
  inverted: 'bg-inverted text-on-inverted',
}

export function StatusPill({
  label,
  tone = 'neutral',
  className,
}: {
  label: ReactNode
  tone?: StatusTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-label-sm whitespace-nowrap',
        TONE_CLASSES[tone],
        className
      )}
    >
      {label}
    </span>
  )
}

export const BOOKING_TONE: Record<BookingStatus, StatusTone> = {
  pending: 'neutral',
  confirmed: 'royal',
  'checked-in': 'warning',
  'in-chair': 'inverted',
  completed: 'success',
  cancelled: 'error',
}
