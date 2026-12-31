'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { CaretDoubleLeft, Lightning, Plus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SidebarLink, useSidebar } from '@/components/ui/sidebar'
import { AREAS } from '@/lib/os/nav'
import { can } from '@/lib/os/rbac'
import { branchName } from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { Role } from '@/lib/os/types'
import { cn } from '@/lib/utils'
import { StatusPill } from './status-pill'

const ROLES: Role[] = ['owner', 'manager', 'employee']

const PANEL_MOTION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 4 },
  transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const },
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT()
  const pathname = usePathname()
  const { open, setOpen, animate, expandedWidth } = useSidebar()
  const role = useOs((state) => state.role)
  const setRole = useOs((state) => state.setRole)
  const branch = useOs((state) => state.branch)
  const exceptionCount = useOs((state) => state.exceptions.length)
  const setDrawer = useOs((state) => state.setDrawer)

  const expanded = open || !animate
  const canManageExceptions = can(role, 'exceptions.manage')
  const branchLabel = branch === 'all' ? t('common.allBranches') : branchName(branch)
  const roleItems = ROLES.map((item) => ({ value: item, label: t(`role.${item}`) }))

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ width: expandedWidth }}>
      <div className="flex items-center gap-2 px-3.5 pt-4 pb-4">
        <Link
          href="/overview"
          onClick={onNavigate}
          className="premium-ring group flex min-w-0 flex-1 items-center gap-3 rounded-[14px] focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-royal-violet font-display text-lg font-bold text-white-pure shadow-[0_12px_26px_-14px_var(--royal-violet)] transition-transform duration-300 group-hover:scale-105"
          >
            N
          </span>
          <AnimatePresence initial={false}>
            {expanded ? (
              <motion.span
                key="brand"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0 whitespace-nowrap"
              >
                <span className="block font-display text-[19px] leading-none font-semibold tracking-[-0.02em] text-on-surface">
                  NOVRAH
                </span>
                <span className="mt-2 flex items-center gap-1.5 font-mono text-[11px] tracking-[0.06em] text-on-surface-secondary">
                  <span className="inline-flex size-1.5 rounded-full bg-success" aria-hidden="true" />
                  {t('brand.live')} · Business OS
                </span>
              </motion.span>
            ) : null}
          </AnimatePresence>
        </Link>
        {expanded && animate ? (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Collapse sidebar"
            className="premium-ring grid size-8 shrink-0 place-items-center rounded-control text-on-surface-tertiary transition-colors hover:bg-surface-tertiary hover:text-on-surface focus-visible:outline-none"
          >
            <CaretDoubleLeft size={15} aria-hidden="true" className="rtl:rotate-180" />
          </button>
        ) : null}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pb-3">
        {expanded ? (
          <p className="eyebrow px-3 pb-2 text-[10.5px] text-on-surface-tertiary">Platform</p>
        ) : (
          <div aria-hidden="true" className="pb-2" />
        )}

        <nav aria-label="Platform areas" className="flex shrink-0 flex-col gap-1">
          {AREAS.map((area) => {
            const active = pathname === area.path || pathname.startsWith(`${area.path}/`)
            const Icon = area.icon
            return (
              <SidebarLink
                key={area.id}
                activeLayoutId="novrah-sidebar-active"
                onNavigate={onNavigate}
                link={{
                  href: area.path,
                  label: t(area.labelKey),
                  num: area.num,
                  active,
                  icon: (
                    <Icon
                      size={18}
                      weight={active ? 'fill' : 'regular'}
                      aria-hidden="true"
                      className={cn(
                        'shrink-0 transition-colors',
                        active
                          ? 'text-white-pure'
                          : 'text-on-surface-tertiary group-hover/nav:text-on-surface'
                      )}
                    />
                  ),
                }}
              />
            )
          })}
        </nav>

        <div className="flex-1" />

        <AnimatePresence mode="wait" initial={false}>
          {expanded ? (
            <motion.div key="expanded" {...PANEL_MOTION} className="mt-5 flex shrink-0 flex-col gap-3">
              <section
                aria-label={t('common.exceptionEngine')}
                className="surface-panel edge-light relative overflow-hidden rounded-surface p-4"
              >
                <div className="relative flex items-start justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 font-label text-[13.5px] leading-tight text-on-surface">
                    <span className="grid size-6 shrink-0 place-items-center rounded-lg border border-outline-subtle bg-surface-tertiary/70 text-novrah-blue">
                      <Lightning size={13} weight="duotone" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">{t('common.exceptionEngine')}</span>
                  </span>
                  <StatusPill
                    tone="warning"
                    label={t('common.activeCount', { count: exceptionCount })}
                    className="shrink-0 px-2 py-0.5 text-[11px]"
                  />
                </div>
                <p className="relative mt-2.5 text-[12px] leading-snug text-pretty text-on-surface-secondary">
                  Temporary overrides never rewrite your weekly schedule.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="relative mt-3 h-8 w-full"
                  disabled={!canManageExceptions}
                  title={canManageExceptions ? undefined : t('common.ownerPermission')}
                  onClick={() => {
                    onNavigate?.()
                    setDrawer({ kind: 'exception' })
                  }}
                >
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  {t('common.addException')}
                </Button>
              </section>

              <section
                aria-label={t('common.activeBranch')}
                className="surface-panel relative shrink-0 overflow-hidden rounded-surface"
              >
                <div className="relative h-24">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/studio-barber.png"
                    alt=""
                    className="absolute inset-0 size-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 [background:linear-gradient(180deg,transparent_0%,rgba(5,6,8,0.35)_45%,rgba(5,6,8,0.9)_100%)]" />
                  <span className="absolute bottom-2.5 start-3.5 font-display text-[17px] font-semibold tracking-tight text-white-pure">
                    NOVRAH Studio
                  </span>
                  <span className="absolute top-2.5 end-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 font-mono text-[10px] tracking-[0.12em] text-white-pure uppercase">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
                    {t('common.activeBranch')}
                  </span>
                </div>
                <div className="flex flex-col gap-2.5 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-sm text-on-surface-secondary">
                      {t('common.activeBranch')}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface">{branchLabel}</span>
                  </div>
                  <div>
                    <p className="text-label-sm text-on-surface-secondary">
                      {t('common.roleLabel')}
                    </p>
                    <Select
                      items={roleItems}
                      value={role}
                      onValueChange={(value) => {
                        if (value) setRole(value as Role)
                      }}
                    >
                      <SelectTrigger
                        size="sm"
                        aria-label={t('common.roleLabel')}
                        className="mt-1.5 h-9 w-full rounded-control border-outline bg-surface"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {ROLES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {t(`role.${item}`)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <p className="mt-2 text-label-sm leading-snug text-on-surface-secondary">
                      {t(`role.hint.${role}`)}
                    </p>
                  </div>
                  <Link
                    href="/register"
                    onClick={onNavigate}
                    className="premium-ring flex items-center justify-center gap-2 rounded-control border border-outline-subtle bg-surface px-3 py-2.5 text-label-sm text-on-surface-secondary transition-colors hover:border-outline-strong hover:bg-surface-tertiary hover:text-on-surface focus-visible:outline-none"
                  >
                    <Plus size={14} aria-hidden="true" />
                    Create another workspace
                  </Link>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="rail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-4 flex shrink-0 flex-col items-center gap-1.5"
            >
              <button
                type="button"
                aria-label={t('common.addException')}
                title={canManageExceptions ? t('common.addException') : t('common.ownerPermission')}
                disabled={!canManageExceptions}
                onClick={() => setDrawer({ kind: 'exception' })}
                className="premium-ring relative grid size-10 place-items-center rounded-[14px] border border-outline-subtle bg-surface-tertiary/60 text-novrah-blue transition-colors hover:border-outline-strong hover:bg-surface-tertiary focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
              >
                <Lightning size={17} weight="duotone" aria-hidden="true" />
                {exceptionCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-warning"
                  />
                ) : null}
              </button>
              <Link
                href="/register"
                onClick={onNavigate}
                aria-label="Create another workspace"
                title="Create another workspace"
                className="premium-ring grid size-10 place-items-center rounded-[14px] border border-outline-subtle bg-surface text-on-surface-secondary transition-colors hover:border-outline-strong hover:bg-surface-tertiary hover:text-on-surface focus-visible:outline-none"
              >
                <Plus size={17} aria-hidden="true" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
