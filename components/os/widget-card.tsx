'use client'

import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, DotsSixVertical, EyeSlash, Lock } from '@phosphor-icons/react'
import { GlowingEffect } from '@/components/ui/glowing-effect'
import { useT } from '@/lib/os/store'
import type { WidgetSize } from '@/lib/os/types'
import { cn } from '@/lib/utils'

const SIZES: WidgetSize[] = ['S', 'M', 'L']

export function WidgetCard({
  title,
  size,
  locked,
  editing,
  canMoveLeft,
  canMoveRight,
  onMoveLeft,
  onMoveRight,
  onResize,
  onHide,
  className,
  children,
}: {
  title: string
  size: WidgetSize
  locked: boolean
  editing: boolean
  canMoveLeft: boolean
  canMoveRight: boolean
  onMoveLeft: () => void
  onMoveRight: () => void
  onResize: (size: WidgetSize) => void
  onHide: () => void
  className?: string
  children: ReactNode
}) {
  const t = useT()

  return (
    <article
      className={cn(
        'surface-panel edge-light os-card group relative flex flex-col gap-5 overflow-hidden rounded-surface transition-colors duration-200',
        editing ? 'border-dashed border-novrah-blue' : 'hover:border-outline-strong',
        className
      )}
    >
      <GlowingEffect disabled={editing} spread={36} proximity={48} inactiveZone={0.05} borderWidth={1} />
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {editing && !locked ? (
            <DotsSixVertical
              size={18}
              weight="bold"
              className="shrink-0 text-novrah-blue"
              aria-hidden="true"
            />
          ) : (
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-gold" />
          )}
          <h2 className="truncate font-display text-title-lg text-on-surface">{title}</h2>
        </div>

        {editing && !locked ? (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={!canMoveLeft}
              onClick={onMoveLeft}
              aria-label={`Move ${title} left`}
              className="flex size-7 items-center justify-center rounded-lg bg-surface-tertiary text-on-surface transition-colors hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!canMoveRight}
              onClick={onMoveRight}
              aria-label={`Move ${title} right`}
              className="flex size-7 items-center justify-center rounded-lg bg-surface-tertiary text-on-surface transition-colors hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowRight size={14} aria-hidden="true" />
            </button>
            <div
              role="group"
              aria-label={`Resize ${title}`}
              className="flex items-center gap-0.5 rounded-lg bg-surface-tertiary p-0.5"
            >
              {SIZES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={size === item}
                  onClick={() => onResize(item)}
                  className={cn(
                    'size-6 rounded-md font-mono text-[11px] transition-colors',
                    size === item
                      ? 'bg-royal-violet text-white-pure'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onHide}
              aria-label={`Hide ${title}`}
              className="flex size-7 items-center justify-center rounded-lg bg-error-soft text-on-error-soft transition-opacity hover:opacity-85"
            >
              <EyeSlash size={14} aria-hidden="true" />
            </button>
          </div>
        ) : locked ? (
          <span
            className="flex shrink-0 items-center gap-1.5 text-on-surface-secondary"
            title={t('widget.locked')}
          >
            <Lock size={14} weight="duotone" aria-hidden="true" />
            <span className="font-mono text-[11px] tracking-wider uppercase">
              {t(`widget.locked`)}
            </span>
          </span>
        ) : (
          <span className="rounded-full border border-outline-subtle bg-surface-tertiary/60 px-2 py-0.5 font-mono text-[10.5px] text-on-surface-tertiary">
            {size}
          </span>
        )}
      </header>

      <div className="flex flex-1 flex-col">{children}</div>
    </article>
  )
}
