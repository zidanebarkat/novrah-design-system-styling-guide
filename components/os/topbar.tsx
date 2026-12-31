'use client'

import {
  Bell,
  CalendarCheck,
  CaretDown,
  Globe,
  Lightning,
  List,
  MagnifyingGlass,
  MapPin,
  Moon,
  Plus,
  Rows,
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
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

function CheckDot() {
  return (
    <span aria-hidden="true" className="ms-auto flex items-center">
      <span className="size-1.5 rounded-full bg-novrah-blue" />
    </span>
  )
}

export function Topbar() {
  const t = useT()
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
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-outline-subtle bg-surface px-3 md:gap-3 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label={t('common.openMenu')}
        onClick={() => setMobileNavOpen(true)}
      >
        <List size={20} aria-hidden="true" />
      </Button>

      <Select
        items={branchItems}
        value={branch}
        onValueChange={(value) => {
          if (value) setBranch(value as BranchFilter)
        }}
      >
        <SelectTrigger
          aria-label="Branch"
          className="h-10 w-[136px] gap-1.5 rounded-button border-outline-subtle bg-surface-secondary px-3 sm:w-[184px] sm:gap-2 sm:px-3.5"
        >
          <MapPin size={16} aria-hidden="true" className="hidden shrink-0 text-on-surface-tertiary sm:block" />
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

      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="premium-ring ms-auto flex h-10 min-w-0 items-center gap-2.5 rounded-button border border-outline-subtle bg-surface-secondary px-3.5 text-body-sm text-on-surface-secondary transition-colors hover:border-outline-strong hover:bg-surface-tertiary focus-visible:outline-none md:ms-0 md:w-[264px] lg:w-[340px]"
      >
        <MagnifyingGlass size={16} aria-hidden="true" className="shrink-0 text-on-surface-tertiary" />
        <span className="hidden truncate md:inline">{t('common.searchCmd')}</span>
        <Kbd className="ms-auto hidden md:inline-flex">⌘K</Kbd>
      </button>

      <div className="ms-auto flex items-center gap-0.5 md:ms-0">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="sm" className="h-9 gap-1.5 rounded-button px-2.5" aria-label={t('common.language')} />
            }
          >
            <Globe size={18} aria-hidden="true" />
            <span className="font-mono text-[11px] tracking-wider">{lang.toUpperCase()}</span>
            <CaretDown size={12} aria-hidden="true" className="hidden opacity-60 sm:block" />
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

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:inline-flex"
                aria-label={`${t('common.density')}: ${density === 'compact' ? t('common.compact') : t('common.comfortable')}`}
              />
            }
          >
            <Rows size={18} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('common.density')}</DropdownMenuLabel>
              {DENSITIES.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setDensity(item.value)}>
                  {t(item.key)}
                  {density === item.value ? <CheckDot /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('common.theme')}</DropdownMenuLabel>
              {THEMES.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setTheme(item.value)}>
                  {t(item.key)}
                  {theme === item.value ? <CheckDot /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          className="hidden sm:inline-flex"
          aria-label={theme === 'dark' ? t('common.deepWhite') : t('common.deepBlack')}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </Button>

        <Popover>
          <PopoverTrigger
            render={
              <Button variant="ghost" size="icon" className="relative" aria-label={t('common.notifications')} />
            }
          >
            <Bell size={18} aria-hidden="true" />
            {unread > 0 ? (
              <span
                aria-hidden="true"
                className="absolute end-2.5 top-2.5 size-2 rounded-full bg-gold ring-2 ring-surface"
              />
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
                className="rounded-full px-2 py-1 text-label-sm text-novrah-blue transition-colors hover:bg-novrah-blue/10 disabled:pointer-events-none disabled:opacity-40"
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
              <Button className="ms-1.5 h-10 gap-1.5 px-4" aria-label="Add" />
            }
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span className="hidden md:inline">Add</span>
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
