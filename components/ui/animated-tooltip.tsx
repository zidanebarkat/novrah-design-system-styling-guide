'use client'

import { useState, type PointerEvent } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import { cn } from '@/lib/utils'

export type AnimatedTooltipItem = {
  id: number
  name: string
  designation: string
  image: string
}

const SPRING = { stiffness: 120, damping: 16, mass: 0.4 }

export function AnimatedTooltip({
  items,
  className,
  avatarClassName,
}: {
  items: AnimatedTooltipItem[]
  className?: string
  avatarClassName?: string
}) {
  const [activeId, setActiveId] = useState<number | null>(null)
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(0)
  const rotate = useSpring(useTransform(x, [-120, 120], [-12, 12]), SPRING)
  const translateX = useSpring(useTransform(x, [-120, 120], [-14, 14]), SPRING)

  const trackPointer = (event: PointerEvent<HTMLLIElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    x.set(event.clientX - bounds.left - bounds.width / 2)
  }

  return (
    <ul className={cn('flex items-center', className)}>
      {items.map((item) => {
        const active = activeId === item.id
        return (
          <li
            key={item.id}
            className={cn('relative -me-3 last:me-0', active && 'z-30')}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'mouse') return
              x.set(0)
              setActiveId(item.id)
            }}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse') trackPointer(event)
            }}
            onPointerLeave={() => setActiveId(null)}
          >
            <AnimatePresence>
              {active ? (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.72 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22, mass: 0.6 }}
                  style={reduceMotion ? undefined : { x: translateX, rotate }}
                  className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-3 flex -translate-x-1/2 flex-col items-center rounded-control border border-outline bg-popover px-3.5 py-2 text-center whitespace-nowrap shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-6 -bottom-px h-px bg-gradient-to-r from-transparent via-novrah-blue to-transparent"
                  />
                  <span className="font-label text-label-lg text-on-surface">{item.name}</span>
                  <span className="text-label-sm text-on-surface-secondary">{item.designation}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <span
              role="img"
              aria-label={`${item.name}, ${item.designation}`}
              className="relative block size-11 origin-bottom rounded-full border-2 border-surface-secondary transition-transform duration-300 ease-out group-hover:z-30 group-hover/avatar:z-30 hover:z-30 hover:-translate-y-1 hover:scale-110"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt=""
                width={88}
                height={88}
                loading="lazy"
                decoding="async"
                className={cn('size-full rounded-full object-cover object-top', avatarClassName)}
              />
            </span>
          </li>
        )
      })}
    </ul>
  )
}
