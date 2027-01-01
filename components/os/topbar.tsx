'use client'

import { usePathname } from 'next/navigation'
import {
  Bell,
  CalendarCheck,
  CaretDown,
  CaretRight,
  Command,
  Globe,
  Lightning,
  List,
  MagnifyingGlass,
  MapPin,
  Moon,
  Plus,
  SlidersHorizontal,
  Stack,
  Sun,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LANGUAGES } from '@/lib/os/i18n'
import { areaByPath } from '@/lib/os/nav'
import { can } from '@/lib/os/rbac'
import { useOs, useT } from '@/lib/os/store'
import type { BranchFilter, Density, Lang, Theme } from '@/lib/os/types'
import { cn } from '@/lib/utils'

const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
}

const DENSITIES: { value: Density; key: string }[] = [
  { value: 'comfortable', key: 'common.comfortable' },
  { value: 'compact', key: 'common.compact' },
]

const THEMES: { value: Theme; key: string }[] = [
  { value: 'dark', key: 'common.deepBlack' },
  { value: 'light', key: 'common.deepWhite' },
]

const ICON_BUTTON =
  'size-9 rounded-full text-on-surface-secondary hover:bg-surface-tertiary hover:text-on-surface'

function CheckDot() {
  return (
    <span aria-hidden="true" className="ms-auto flex items-center">
      <span className="size-1.5 rounded-full bg-royal-violet" />
    </span>
  )
}

export function Topbar() {
  const t = useT()
  const pathname = usePathname()
  const branch = useOs((state) => state.branch)
  const setBranch = useOs((state) => state.setBranch)
  const lang = useOs((state) => state.lang)
  const setLang = useOs((state) => state.setLang)
  const density = useOs((state) => state.density)
  const setDensity = useOs((state) => state.setDensity)
  const theme = useOs((state) => state.theme)
  const setTheme = useOs((state) => state.setTheme)
  const role = useOs((state) => state.role)
  const notifications = useOs((state) => state.notifications)
  const markNotificationsRead = useOs((state) => state.markNotificationsRead)
  const setDrawer = useOs((state) => state.setDrawer)
  const setCommandOpen = useOs((state) => state.setCommandOpen)
  const setMobileNavOpen = useOs((state) => state.setMobileNavOpen)

  const area = areaByPath(pathname)
  const AreaIcon = area?.icon
  const unread = notifications.filter((item) => item.unread).length
  const branchItems = [
    { value: 'all', label: t('common.allBranches') },
    { value: 'setif', label: 'Sétif' },
    { value: 'algiers', label: 'Algiers' },
  ]
  const canBook = can(role, 'bookings.manage')
  const canException = can(role, 'exceptions.manage')
  const canCatalogue = can(role, 'catalogue.manage')

  return (
    <header className="topbar-glass sticky top-0 z-30 flex h-[calc(4rem+env(safe-area-inset-top))] items-center gap-2 px-4 pt-[env(safe-area-inset-top)] md:gap-3 md:px-6 lg:px-9">
      {/* Left: navigation context */}
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <Button
          variant="ghost"
          size="icon"
          className={cn(ICON_BUTTON, 'hidden md:inline-flex lg:hidden')}
          aria-label={t('common.openMenu')}
          onClick={() => setMobileNavOpen(true)}
        >
          <List size={20} aria-hidden="true" />
        </Button>

        {area && AreaIcon ? (
          <div className="flex min-w-0 items-center gap-2.5 md:hidden">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-royal-violet text-white-pure">
              <AreaIcon size={18} weight="fill" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-display text-title-md text-on-surface">{t(area.labelKey)}</span>
              <span className="flex items-center gap-1 truncate text-[11.5px] leading-4 text-on-surface-tertiary">
                <MapPin size={11} aria-hidden="true" className="shrink-0" />
                {branchItems.find((item) => item.value === branch)?.label}
              </span>
            </span>
          </div>
        ) : null}

        {area && AreaIcon ? (
          <nav aria-label="Breadcrumb" className="hidden min-w-0 md:block">
            <ol className="flex min-w-0 items-center gap-1.5 text-label-lg">
              <li className="hidden text-on-surface-tertiary xl:block">NOVRAH</li>
              <li aria-hidden="true" className="hidden text-on-surface-tertiary xl:block">
                <CaretRight size={12} className="rtl:rotate-180" />
              </li>
              <li className="flex min-w-0 items-center gap-2 text-on-surface" aria-current="page">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-royal-violet-soft text-royal-violet dark:text-violet-glow">
                  <AreaIcon size={14} weight="bold" aria-hidden="true" />
                </span>
                <span className="truncate">{t(area.labelKey)}</span>
              </li>
            </ol>
          </nav>
        ) : null}

        <span aria-hidden="true" className="hidden h-5 w-px bg-outline md:block" />

        <Select
          items={branchItems}
          value={branch}
          onValueChange={(value) => {
            if (value) setBranch(value as BranchFilter)
          }}
        >
          <SelectTrigger
            aria-label="Branch"
            className="hidden h-9 w-[164px] gap-1.5 rounded-full border-outline-subtle bg-surface-secondary px-3 text-label-sm hover:border-outline-strong md:flex"
          >
            <MapPin size={15} aria-hidden="true" className="shrink-0 text-royal-violet dark:text-violet-glow" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">{t('common.allBranches')}</SelectItem>
              <SelectItem value="setif">Sétif</SelectItem>
              <SelectItem value="algiers">Algiers</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* Center: command search */}
      <div className="flex min-w-0 flex-1 justify-end md:justify-center">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label={t('common.searchCmd')}
          className="premium-ring group flex size-9 shrink-0 items-center justify-center gap-2.5 rounded-full border border-outline-subtle bg-surface-secondary text-body-sm text-on-surface-tertiary transition-colors hover:border-outline-strong hover:text-on-surface-secondary focus-visible:outline-none md:h-9 md:w-full md:max-w-sm md:justify-start md:px-3.5"
        >
          <MagnifyingGlass size={16} aria-hidden="true" className="shrink-0 transition-colors group-hover:text-royal-violet dark:group-hover:text-violet-glow" />
          <span className="hidden truncate md:inline">{t('common.searchCmd')}</span>
          <kbd className="ms-auto hidden h-5 items-center gap-0.5 rounded-md border border-outline-subtle bg-surface-tertiary px-1.5 font-mono text-[10.5px] text-on-surface-secondary md:inline-flex">
            <Command size={11} aria-hidden="true" />
            <span>K</span>
          </kbd>
        </button>
      </div>

      {/* Right: preferences and actions */}
      <div className="flex shrink-0 items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="hidden h-9 gap-1.5 rounded-full px-2.5 text-on-surface-secondary hover:bg-surface-tertiary hover:text-on-surface sm:inline-flex"
                aria-label={t('common.language')}
              />
            }
          >
            <Globe size={17} aria-hidden="true" />
            <span className="font-mono text-[11px] tracking-wider">{lang.toUpperCase()}</span>
            <CaretDown size={11} aria-hidden="true" className="opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('common.language')}</DropdownMenuLabel>
              {LANGUAGES.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setLang(item.value)}>
                  <span className="font-mono text-[11px] text-on-surface-tertiary">{item.label}</span>
                  <span>{LANGUAGE_NAMES[item.value]}</span>
                  {lang === item.value ? <CheckDot /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          className={cn(ICON_BUTTON, 'hidden sm:inline-flex')}
          aria-label={theme === 'dark' ? t('common.deepWhite') : t('common.deepBlack')}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className={cn(ICON_BUTTON, 'hidden md:inline-flex')}
                aria-label={t('common.density')}
              />
            }
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('common.density')}</DropdownMenuLabel>
              {DENSITIES.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setDensity(item.value)}>
                  {t(item.key)}
                  {density === item.value ? <CheckDot /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('common.theme')}</DropdownMenuLabel>
              {THEMES.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setTheme(item.value)}>
                  {t(item.key)}
                  {theme === item.value ? <CheckDot /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="sm:hidden" />
            <DropdownMenuGroup className="sm:hidden">
              <DropdownMenuLabel>{t('common.language')}</DropdownMenuLabel>
              {LANGUAGES.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setLang(item.value)}>
                  {LANGUAGE_NAMES[item.value]}
                  {lang === item.value ? <CheckDot /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className={cn(ICON_BUTTON, 'relative overflow-visible')}
                aria-label={unread > 0 ? `${t('common.notifications')} (${unread})` : t('common.notifications')}
              />
            }
          >
            <Bell size={18} aria-hidden="true" />
            {unread > 0 ? (
              <span
                aria-hidden="true"
                className="absolute end-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-royal-violet px-1 font-mono text-[9.5px] leading-none font-semibold text-white-pure tabular-nums ring-2 ring-surface"
              >
                {unread}
              </span>
            ) : null}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[340px] max-w-[calc(100vw-1.5rem)] gap-0 overflow-hidden p-0">
            <PopoverHeader className="flex-row items-center justify-between gap-2 border-b border-outline-subtle p-4">
              <PopoverTitle className="font-display text-title-md text-on-surface">
                {t('common.notifications')}
                {unread > 0 ? (
                  <span className="ms-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-royal-violet px-1.5 font-mono text-[10.5px] text-white-pure">
                    {unread}
                  </span>
                ) : null}
              </PopoverTitle>
              <button
                type="button"
                onClick={markNotificationsRead}
                disabled={unread === 0}
                className="rounded-full px-2 py-1 text-label-sm text-royal-violet transition-colors hover:bg-royal-violet-soft disabled:pointer-events-none disabled:opacity-40 dark:text-violet-glow"
              >
                {t('common.markAllRead')}
              </button>
            </PopoverHeader>
            <ul className="flex max-h-[420px] flex-col overflow-y-auto p-1.5">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 rounded-[14px] p-3 transition-colors hover:bg-surface-tertiary/70"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full',
                      item.tone === 'success' && 'bg-success',
                      item.tone === 'warning' && 'bg-warning',
                      item.tone === 'royal' && 'bg-royal-violet'
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-label text-label-lg text-on-surface">{item.title}</span>
                      <span className="font-mono text-[10.5px] whitespace-nowrap text-on-surface-tertiary tabular-nums">
                        {item.time}
                      </span>
                    </span>
                    <span className="mt-1 block text-body-sm text-pretty text-on-surface-secondary">
                      {item.body}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="action"
                className="ms-1 hidden h-9 gap-1.5 px-4 md:inline-flex"
                aria-label="Add"
              />
            }
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>Add</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Quick create</DropdownMenuLabel>
              <DropdownMenuItem disabled={!canBook} onClick={() => setDrawer({ kind: 'booking' })}>
                <CalendarCheck aria-hidden="true" />
                {t('common.newBooking')}
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!canException} onClick={() => setDrawer({ kind: 'exception' })}>
                <Lightning aria-hidden="true" />
                {t('common.addException')}
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!canCatalogue} onClick={() => setDrawer({ kind: 'service' })}>
                <Stack aria-hidden="true" />
                {t('common.newService')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
