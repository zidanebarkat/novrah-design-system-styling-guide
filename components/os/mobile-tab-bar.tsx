'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  CalendarCheck,
  CaretRight,
  DotsThreeCircle,
  Lightning,
  Plus,
  Stack,
  type Icon,
} from '@phosphor-icons/react'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { LANGUAGES } from '@/lib/os/i18n'
import { AREAS, areaByPath } from '@/lib/os/nav'
import { can } from '@/lib/os/rbac'
import { useOs, useT } from '@/lib/os/store'
import type { BranchFilter, Density, Lang, Role, Theme } from '@/lib/os/types'
import { cn } from '@/lib/utils'
import { Segmented } from './segmented'

const PRIMARY_TABS = ['overview', 'operations', 'services'] as const
const ROLES: Role[] = ['owner', 'manager', 'employee']

const LANGUAGE_NAMES: Record<Lang, string> = { en: 'English', fr: 'Français', ar: 'العربية' }

function isActivePath(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`)
}

function TabLink({
  href,
  label,
  icon: IconComponent,
  active,
}: {
  href: string
  label: string
  icon: Icon
  active: boolean
}) {
  const reduceMotion = useReducedMotion()
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className="premium-ring relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 focus-visible:outline-none"
    >
      <span className="relative grid h-8 w-14 place-items-center">
        {active ? (
          <motion.span
            layoutId="mobile-tab-pill"
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-royal-violet-soft"
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 38 }}
          />
        ) : null}
        <IconComponent
          size={22}
          weight={active ? 'fill' : 'regular'}
          aria-hidden="true"
          className={cn(
            'relative transition-colors',
            active ? 'text-royal-violet dark:text-violet-glow' : 'text-on-surface-tertiary'
          )}
        />
      </span>
      <span
        className={cn(
          'max-w-full truncate text-[11px] leading-none font-medium transition-colors',
          active ? 'text-on-surface' : 'text-on-surface-tertiary'
        )}
      >
        {label}
      </span>
    </Link>
  )
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow text-[10.5px] text-on-surface-tertiary">{label}</span>
      <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  )
}

export function MobileTabBar() {
  const t = useT()
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)

  const role = useOs((state) => state.role)
  const setRole = useOs((state) => state.setRole)
  const branch = useOs((state) => state.branch)
  const setBranch = useOs((state) => state.setBranch)
  const theme = useOs((state) => state.theme)
  const setTheme = useOs((state) => state.setTheme)
  const lang = useOs((state) => state.lang)
  const setLang = useOs((state) => state.setLang)
  const density = useOs((state) => state.density)
  const setDensity = useOs((state) => state.setDensity)
  const setDrawer = useOs((state) => state.setDrawer)

  const primary = PRIMARY_TABS.map((id) => AREAS.find((area) => area.id === id)!).filter(Boolean)
  const current = areaByPath(pathname)
  const moreActive = !!current && !PRIMARY_TABS.includes(current.id as (typeof PRIMARY_TABS)[number])

  const quickActions: { label: string; hint: string; icon: Icon; allowed: boolean; onSelect: () => void }[] = [
    {
      label: t('common.newBooking'),
      hint: 'Reserve a slot for a walk-in or returning client',
      icon: CalendarCheck,
      allowed: can(role, 'bookings.manage'),
      onSelect: () => setDrawer({ kind: 'booking' }),
    },
    {
      label: t('common.addException'),
      hint: 'Closure, absence or special hours — non-destructive',
      icon: Lightning,
      allowed: can(role, 'exceptions.manage'),
      onSelect: () => setDrawer({ kind: 'exception' }),
    },
    {
      label: t('common.newService'),
      hint: 'Add a service with duration, price and branches',
      icon: Stack,
      allowed: can(role, 'catalogue.manage'),
      onSelect: () => setDrawer({ kind: 'service' }),
    },
  ]

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-subtle bg-surface/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto flex h-16 max-w-md items-center gap-1 px-2">
          {primary.slice(0, 2).map((area) => (
            <TabLink
              key={area.id}
              href={area.path}
              label={t(area.labelKey)}
              icon={area.icon}
              active={isActivePath(pathname, area.path)}
            />
          ))}

          <div className="flex flex-1 justify-center">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              aria-label="Quick create"
              className="btn-ink premium-ring -mt-6 grid size-14 place-items-center rounded-full shadow-[0_14px_30px_-10px_rgba(0,0,0,0.55)] ring-4 ring-surface transition-transform active:scale-95 focus-visible:outline-none"
            >
              <Plus size={24} weight="bold" aria-hidden="true" />
            </button>
          </div>

          {primary.slice(2).map((area) => (
            <TabLink
              key={area.id}
              href={area.path}
              label={t(area.labelKey)}
              icon={area.icon}
              active={isActivePath(pathname, area.path)}
            />
          ))}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            className="premium-ring relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 focus-visible:outline-none"
          >
            <span
              className={cn(
                'grid h-8 w-14 place-items-center rounded-full transition-colors',
                moreActive && 'bg-royal-violet-soft'
              )}
            >
              <DotsThreeCircle
                size={22}
                weight={moreActive ? 'fill' : 'regular'}
                aria-hidden="true"
                className={moreActive ? 'text-royal-violet dark:text-violet-glow' : 'text-on-surface-tertiary'}
              />
            </span>
            <span
              className={cn(
                'text-[11px] leading-none font-medium',
                moreActive ? 'text-on-surface' : 'text-on-surface-tertiary'
              )}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      <Drawer open={createOpen} onOpenChange={setCreateOpen} showSwipeHandle>
        <DrawerContent className="border-outline bg-surface-overlay pb-[env(safe-area-inset-bottom)]">
          <DrawerHeader className="items-start px-5 pt-2 text-start">
            <DrawerTitle className="font-display text-title-lg text-on-surface">Quick create</DrawerTitle>
            <DrawerDescription className="text-body-sm text-on-surface-secondary">
              Start a new record — it opens in the full editor.
            </DrawerDescription>
          </DrawerHeader>
          <ul className="flex flex-col gap-2 p-4">
            {quickActions.map((action) => {
              const ActionIcon = action.icon
              return (
                <li key={action.label}>
                  <button
                    type="button"
                    disabled={!action.allowed}
                    onClick={() => {
                      setCreateOpen(false)
                      action.onSelect()
                    }}
                    className="premium-ring flex w-full items-center gap-3.5 rounded-2xl border border-outline-subtle bg-surface-secondary p-3.5 text-start transition-colors active:bg-surface-tertiary disabled:opacity-40 focus-visible:outline-none"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-royal-violet-soft text-royal-violet dark:text-violet-glow">
                      <ActionIcon size={20} weight="duotone" aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-label text-label-lg text-on-surface">{action.label}</span>
                      <span className="text-body-sm text-pretty text-on-surface-secondary">
                        {action.allowed ? action.hint : 'Not available for your role'}
                      </span>
                    </span>
                    <CaretRight size={16} aria-hidden="true" className="shrink-0 text-on-surface-tertiary rtl:rotate-180" />
                  </button>
                </li>
              )
            })}
          </ul>
        </DrawerContent>
      </Drawer>

      <Drawer open={moreOpen} onOpenChange={setMoreOpen} showSwipeHandle>
        <DrawerContent className="border-outline bg-surface-overlay">
          <DrawerHeader className="items-start px-5 pt-2 text-start">
            <DrawerTitle className="font-display text-title-lg text-on-surface">NOVRAH Business OS</DrawerTitle>
            <DrawerDescription className="text-body-sm text-on-surface-secondary">
              Every platform area and your workspace preferences.
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex min-h-0 flex-col gap-6 overflow-y-auto p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <nav aria-label="All areas">
              <ul className="grid grid-cols-4 gap-2">
                {AREAS.map((area) => {
                  const AreaIcon = area.icon
                  const active = isActivePath(pathname, area.path)
                  return (
                    <li key={area.id}>
                      <Link
                        href={area.path}
                        onClick={() => setMoreOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'premium-ring flex h-full flex-col items-center gap-2 rounded-2xl border p-2.5 text-center transition-colors focus-visible:outline-none',
                          active
                            ? 'border-transparent bg-royal-violet text-white-pure'
                            : 'border-outline-subtle bg-surface-secondary text-on-surface active:bg-surface-tertiary'
                        )}
                      >
                        <AreaIcon size={22} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
                        <span className="line-clamp-2 text-[11px] leading-tight font-medium">{t(area.labelKey)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <SettingRow label="Branch">
              <Segmented<BranchFilter>
                ariaLabel="Branch"
                value={branch}
                onChange={setBranch}
                options={[
                  { value: 'all', label: t('common.allBranches') },
                  { value: 'setif', label: 'Sétif' },
                  { value: 'algiers', label: 'Algiers' },
                ]}
              />
            </SettingRow>

            <SettingRow label="Workspace role">
              <Segmented<Role>
                ariaLabel="Workspace role"
                value={role}
                onChange={setRole}
                options={ROLES.map((item) => ({ value: item, label: t(`role.${item}`) }))}
              />
            </SettingRow>

            <SettingRow label={t('common.theme')}>
              <Segmented<Theme>
                ariaLabel={t('common.theme')}
                value={theme}
                onChange={setTheme}
                options={[
                  { value: 'dark', label: t('common.deepBlack') },
                  { value: 'light', label: t('common.deepWhite') },
                ]}
              />
            </SettingRow>

            <SettingRow label={t('common.language')}>
              <Segmented<Lang>
                ariaLabel={t('common.language')}
                value={lang}
                onChange={setLang}
                options={LANGUAGES.map((item) => ({ value: item.value, label: LANGUAGE_NAMES[item.value] }))}
              />
            </SettingRow>

            <SettingRow label={t('common.density')}>
              <Segmented<Density>
                ariaLabel={t('common.density')}
                value={density}
                onChange={setDensity}
                options={[
                  { value: 'comfortable', label: t('common.comfortable') },
                  { value: 'compact', label: t('common.compact') },
                ]}
              />
            </SettingRow>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
