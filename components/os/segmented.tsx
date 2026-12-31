'use client'

import { useId, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: ReactNode }[]
  ariaLabel: string
  className?: string
}) {
  const layoutId = useId()
  const reduceMotion = useReducedMotion()

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'relative inline-flex w-fit shrink-0 items-center rounded-button border border-outline-subtle bg-surface-tertiary/60 p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.1)]',
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'premium-ring relative isolate inline-flex h-8 items-center justify-center rounded-full px-3.5 font-label text-label-sm whitespace-nowrap transition-colors duration-200',
              active ? 'text-white-pure' : 'text-on-surface-secondary hover:text-on-surface'
            )}
          >
            {active ? (
              <motion.span
                aria-hidden="true"
                layoutId={layoutId}
                className="btn-active absolute inset-0 -z-10 rounded-full"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 520, damping: 38, mass: 0.6 }
                }
              />
            ) : null}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
