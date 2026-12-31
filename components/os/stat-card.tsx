import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'surface-panel flex flex-col gap-2 overflow-hidden rounded-surface p-5',
        className
      )}
    >
      <span className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-medium tracking-[0.14em] text-on-surface-tertiary uppercase">
        {label}
        {icon ? (
          <span className="grid size-7 place-items-center rounded-lg border border-outline-subtle bg-surface-tertiary text-on-surface-secondary">
            {icon}
          </span>
        ) : null}
      </span>
      <span className="text-balance font-mono text-headline-lg leading-none tracking-tight text-on-surface tabular-nums">
        {value}
      </span>
      {hint ? <span className="text-body-sm text-on-surface-secondary">{hint}</span> : null}
    </div>
  )
}
