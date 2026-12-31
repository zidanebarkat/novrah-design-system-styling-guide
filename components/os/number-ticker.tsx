'use client'

import NumberFlow from '@number-flow/react'
import { cn } from '@/lib/utils'

export function NumberTicker({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  className,
}: {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  className?: string
}) {
  return (
    <NumberFlow
      value={value}
      locales="en-US"
      prefix={prefix || undefined}
      suffix={suffix || undefined}
      format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
      transformTiming={{ duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
      spinTiming={{ duration: 750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
      className={cn('tabular-nums', className)}
    />
  )
}
