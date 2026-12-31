import type { ReactNode } from 'react'
import { GlowingEffect } from '@/components/ui/glowing-effect'
import { cn } from '@/lib/utils'

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'surface-panel flex flex-col gap-5 overflow-hidden rounded-surface p-5 sm:p-6',
        className
      )}
    >
      <GlowingEffect disabled={false} spread={36} proximity={48} inactiveZone={0.05} borderWidth={1} />
      {title || action ? (
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {title ? (
              <h2 className="font-display text-title-lg text-balance text-on-surface">{title}</h2>
            ) : null}
            {description ? (
              <p className="max-w-prose text-body-sm text-pretty text-on-surface-secondary">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
        </header>
      ) : null}
      <div className="flex flex-1 flex-col gap-4">{children}</div>
    </section>
  )
}
