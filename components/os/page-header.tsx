'use client'

import type { ReactNode } from 'react'
import { AREAS } from '@/lib/os/nav'
import { useT } from '@/lib/os/store'

export function PageHeader({
  area,
  actions,
}: {
  area: string
  actions?: ReactNode
}) {
  const t = useT()
  const def = AREAS.find((item) => item.id === area)
  if (!def) return null

  return (
    <header className="flex flex-col gap-6 border-b border-outline-subtle pb-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className="flex items-center gap-2.5 font-mono text-eyebrow text-on-surface-secondary uppercase">
          <span className="text-gold tabular-nums">{def.num}</span>
          <span
            aria-hidden="true"
            className="h-px w-7 [background:linear-gradient(90deg,var(--gold),transparent)]"
          />
          <span>{t(def.domainKey)}</span>
        </p>
        <h1 className="font-display text-headline-lg text-balance text-on-surface md:text-display">
          {t(def.titleKey)}
        </h1>
        <p className="max-w-2xl text-pretty text-body-md text-on-surface-secondary">
          {t(def.descKey)}
        </p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">{actions}</div>
      ) : null}
    </header>
  )
}
