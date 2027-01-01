'use client'

import * as React from 'react'
import { motion } from 'motion/react'

const CarouselContext = React.createContext<{
  index: number
  total: number
  next: () => void
  prev: () => void
  goTo: (index: number) => void
} | null>(null)

function CarouselProvider({
  children,
  total,
}: {
  children: React.ReactNode
  total: number
}) {
  const [index, setIndex] = React.useState(0)

  const next = () => setIndex((i) => (i + 1) % total)
  const prev = () => setIndex((i) => (i - 1 + total) % total)
  const goTo = (idx: number) => setIndex(idx)

  return (
    <CarouselContext.Provider value={{ index, total, next, prev, goTo }}>
      {children}
    </CarouselContext.Provider>
  )
}

function CarouselRoot({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  // Count carousel items automatically
  const total = React.Children.count(children)

  return (
    <CarouselProvider total={total}>
      <div className={cn('relative overflow-hidden', className)}>{children}</div>
    </CarouselProvider>
  )
}

function CarouselContent({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={cn('flex h-full w-full shrink-0 transition-transform duration-300 ease-in-out', className)}>{children}</div>
}

function CarouselItem({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ctx = React.useContext(CarouselContext)
  if (!ctx) throw new Error('CarouselItem must be used within CarouselContent')

  const { index } = ctx
  const x = -index * 100

  return (
    <motion.div
      className={cn(
        'flex h-full w-full shrink-0',
        className,
      )}
      style={{ transform: `translateX(${x}%)` }}
    >
      {children}
    </motion.div>
  )
}

function CarouselPrevious({ className }: { className?: string }) {
  const ctx = React.useContext(CarouselContext)
  if (!ctx) return null
  const { prev } = ctx

  return (
    <button
      onClick={prev}
      className={cn(
        'absolute left-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full bg-action text-on-action px-3 py-2 text-xs font-bold transition-colors hover:bg-action-hover hover:text-on-action',
        className,
      )}
      aria-label='Previous'
    >
      <span className='text-lg'>‹</span>
    </button>
  )
}

function CarouselNext({ className }: { className?: string }) {
  const ctx = React.useContext(CarouselContext)
  if (!ctx) return null
  const { next } = ctx

  return (
    <button
      onClick={next}
      className={cn(
        'absolute right-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full bg-action text-on-action px-3 py-2 text-xs font-bold transition-colors hover:bg-action-hover hover:text-on-action',
        className,
      )}
      aria-label='Next'
    >
      <span className='text-lg'>›</span>
    </button>
  )
}

import { cn } from '@/lib/utils'

export { CarouselRoot as Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext }
