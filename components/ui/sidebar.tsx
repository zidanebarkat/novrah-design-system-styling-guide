'use client'

import Link from 'next/link'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from '@phosphor-icons/react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

const DEFAULT_COLLAPSED_WIDTH = 76
const DEFAULT_EXPANDED_WIDTH = 280

type SidebarContextValue = {
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  animate: boolean
  collapsedWidth: number
  expandedWidth: number
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) throw new Error('useSidebar must be used within <Sidebar>')
  return context
}

export function Sidebar({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
  collapsedWidth = DEFAULT_COLLAPSED_WIDTH,
  expandedWidth = DEFAULT_EXPANDED_WIDTH,
}: {
  children: ReactNode
  open?: boolean
  setOpen?: Dispatch<SetStateAction<boolean>>
  animate?: boolean
  collapsedWidth?: number
  expandedWidth?: number
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(animate ? false : true)

  const open = openProp ?? uncontrolledOpen
  const setOpen = useCallback<Dispatch<SetStateAction<boolean>>>(
    (value) => {
      if (setOpenProp) {
        setOpenProp(value)
        return
      }
      setUncontrolledOpen(value)
    },
    [setOpenProp]
  )

  const contextValue = useMemo(
    () => ({ open, setOpen, animate, collapsedWidth, expandedWidth }),
    [open, setOpen, animate, collapsedWidth, expandedWidth]
  )

  return <SidebarContext.Provider value={contextValue}>{children}</SidebarContext.Provider>
}

export function DesktopSidebar({
  children,
  className,
  ...props
}: Omit<ComponentProps<typeof motion.aside>, 'children'> & { children: ReactNode }) {
  const { open, setOpen, animate, collapsedWidth, expandedWidth } = useSidebar()
  const reduceMotion = useReducedMotion()
  const animated = animate && !reduceMotion
  const width = animate ? (open ? expandedWidth : collapsedWidth) : expandedWidth

  return (
    <div
      className="sticky top-0 z-40 hidden h-screen shrink-0 lg:block"
      style={{ width: animate ? collapsedWidth : expandedWidth }}
    >
      <motion.aside
        data-state={open ? 'expanded' : 'collapsed'}
        initial={false}
        animate={{ width }}
        transition={
          animated ? { type: 'spring', stiffness: 340, damping: 36, mass: 0.7 } : { duration: 0 }
        }
        onMouseEnter={() => {
          if (animate) setOpen(true)
        }}
        onMouseLeave={(event) => {
          if (!animate || event.currentTarget.contains(document.activeElement)) return
          setOpen(false)
        }}
        onFocus={() => {
          if (animate && !open) setOpen(true)
        }}
        onBlur={(event) => {
          if (!animate) return
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
        }}
        className={cn(
          'absolute inset-y-0 start-0 z-40 flex flex-col overflow-hidden border-e border-outline-subtle bg-surface-secondary transition-shadow duration-300',
          open && animate && 'shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)]',
          className
        )}
        {...props}
      >
        {children}
      </motion.aside>
    </div>
  )
}

export function MobileSidebar({
  children,
  open,
  setOpen,
  title = 'Navigation',
  description,
  className,
}: {
  children: ReactNode
  open?: boolean
  setOpen?: (open: boolean) => void
  title?: string
  description?: string
  className?: string
}) {
  const context = useContext(SidebarContext)
  const isOpen = open ?? context?.open ?? false
  const changeOpen = (next: boolean) => {
    if (setOpen) setOpen(next)
    else context?.setOpen(next)
  }

  // The drawer always shows the full, expanded sidebar regardless of the desktop hover state.
  const drawerContext = useMemo<SidebarContextValue>(
    () => ({
      open: true,
      setOpen: (value) => {
        const next = typeof value === 'function' ? value(true) : value
        changeOpen(next)
      },
      animate: false,
      collapsedWidth: context?.collapsedWidth ?? DEFAULT_COLLAPSED_WIDTH,
      expandedWidth: context?.expandedWidth ?? DEFAULT_EXPANDED_WIDTH,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [context?.collapsedWidth, context?.expandedWidth, setOpen]
  )

  return (
    <Sheet open={isOpen} onOpenChange={changeOpen}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className={cn(
          'w-[296px] gap-0 border-outline-subtle bg-surface-secondary p-0 text-on-surface data-[side=left]:w-[296px] data-[side=left]:sm:max-w-[296px]',
          className
        )}
      >
        <SheetTitle className="sr-only">{title}</SheetTitle>
        <SheetDescription className="sr-only">{description ?? title}</SheetDescription>
        <SidebarContext.Provider value={drawerContext}>
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {children}
          </motion.div>
        </SidebarContext.Provider>
        <button
          type="button"
          onClick={() => changeOpen(false)}
          aria-label="Close navigation"
          className="premium-ring absolute end-3.5 top-5 z-20 grid size-9 place-items-center rounded-control text-on-surface-secondary transition-colors hover:bg-action hover:text-on-action focus-visible:outline-none"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </SheetContent>
    </Sheet>
  )
}

export function SidebarBody({
  children,
  className,
  mobileTitle,
  mobileDescription,
  mobileOpen,
  onMobileOpenChange,
}: {
  children: ReactNode
  className?: string
  mobileTitle?: string
  mobileDescription?: string
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}) {
  return (
    <>
      <DesktopSidebar className={className}>{children}</DesktopSidebar>
      <MobileSidebar
        open={mobileOpen}
        setOpen={onMobileOpenChange}
        title={mobileTitle}
        description={mobileDescription}
      >
        {children}
      </MobileSidebar>
    </>
  )
}

export type SidebarLinkItem = {
  label: string
  href: string
  icon: ReactNode
  active?: boolean
  num?: string
}

export function SidebarLink({
  link,
  className,
  activeLayoutId,
  onNavigate,
}: {
  link: SidebarLinkItem
  className?: string
  activeLayoutId?: string
  onNavigate?: () => void
}) {
  const { open, animate } = useSidebar()
  const showLabel = open || !animate
  const { active, href, icon, label, num } = link

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group/nav relative flex h-11 items-center gap-3 overflow-hidden rounded-[16px] px-3 py-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active
          ? 'bg-action text-white-pure shadow-[0_8px_20px_-8px_var(--action)]'
          : 'text-on-surface-secondary hover:bg-action/30 hover:text-on-action',
        className
      )}
    >
      {active ? (
        <motion.span
          aria-hidden="true"
          layoutId={activeLayoutId}
          className="btn-active absolute inset-0 rounded-[14px] opacity-90"
          transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
        />
      ) : null}
      <span className="relative z-10 flex size-7 shrink-0 items-center justify-center">
        {icon}
      </span>
      <AnimatePresence initial={false}>
        {showLabel ? (
          <motion.span
            key="label"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex min-w-0 items-center gap-2 whitespace-nowrap"
          >
            {num ? (
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  active ? 'text-white-pure/70' : 'text-on-surface-tertiary'
                )}
              >
                {num}
              </span>
            ) : null}
            <span className="truncate font-label text-label-lg">{label}</span>
          </motion.span>
        ) : null}
      </AnimatePresence>
    </Link>
  )
}
