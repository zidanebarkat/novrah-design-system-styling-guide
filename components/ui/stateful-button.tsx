'use client'

import { useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CheckCircle } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

export type StatefulButtonPhase = 'idle' | 'loading' | 'success'

type ButtonProps = ComponentProps<typeof Button>

export function StatefulButton({
  children,
  className,
  phase: controlledPhase,
  pendingLabel = 'Working…',
  successLabel = 'Done',
  onClick,
  disabled,
  ...props
}: Omit<ButtonProps, 'onClick' | 'children'> & {
  children: ReactNode
  phase?: StatefulButtonPhase
  pendingLabel?: ReactNode
  successLabel?: ReactNode
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void | Promise<void>
}) {
  const [internalPhase, setInternalPhase] = useState<StatefulButtonPhase>('idle')
  const reduceMotion = useReducedMotion()
  const phase = controlledPhase ?? internalPhase
  const busy = phase === 'loading'

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const result = onClick?.(event) as void | Promise<void>
    if (controlledPhase !== undefined || !result || typeof result.then !== 'function') return

    setInternalPhase('loading')
    result
      .then(() => {
        setInternalPhase('success')
        window.setTimeout(() => setInternalPhase('idle'), 1600)
      })
      .catch(() => setInternalPhase('idle'))
  }

  const slide = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
      }

  return (
    <Button
      {...props}
      onClick={handleClick}
      disabled={disabled || busy}
      data-phase={phase}
      aria-busy={busy || undefined}
      className={cn('min-w-[9.5rem]', className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {phase === 'success' ? (
          <motion.span
            key="success"
            {...slide}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2"
          >
            <CheckCircle weight="fill" aria-hidden="true" />
            {successLabel}
          </motion.span>
        ) : phase === 'loading' ? (
          <motion.span
            key="loading"
            {...slide}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2"
          >
            <Spinner aria-hidden="true" />
            {pendingLabel}
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            {...slide}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  )
}
