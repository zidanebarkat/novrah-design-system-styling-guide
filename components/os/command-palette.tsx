'use client'

import { useRouter } from 'next/navigation'
import { CalendarCheck, Lightning, MapPin, Plus, Stack } from '@phosphor-icons/react'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { AREAS } from '@/lib/os/nav'
import { can } from '@/lib/os/rbac'
import { useOs, useT } from '@/lib/os/store'
import type { DrawerState } from '@/lib/os/types'

const BRANCH_CHOICES = [
  { value: 'all' as const, label: 'All Branches' },
  { value: 'setif' as const, label: 'Sétif' },
  { value: 'algiers' as const, label: 'Algiers' },
]

export function CommandPalette() {
  const router = useRouter()
  const t = useT()
  const open = useOs((state) => state.commandOpen)
  const setOpen = useOs((state) => state.setCommandOpen)
  const role = useOs((state) => state.role)
  const setBranch = useOs((state) => state.setBranch)
  const setDrawer = useOs((state) => state.setDrawer)

  const close = () => setOpen(false)
  const navigate = (path: string) => {
    close()
    router.push(path)
  }
  const openDrawer = (drawer: DrawerState) => {
    close()
    setDrawer(drawer)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Command palette"
      description="Jump to a platform area, switch branch, or run a quick action."
      className="sm:max-w-xl"
    >
      <Command>
        <CommandInput placeholder={t('common.cmdPlaceholder')} />
        <CommandList>
          <CommandEmpty>{t('common.cmdEmpty')}</CommandEmpty>
          <CommandGroup heading={t('common.cmdAreas')}>
            {AREAS.map((area) => {
              const Icon = area.icon
              return (
                <CommandItem
                  key={area.id}
                  value={`${area.num} ${t(area.labelKey)} ${t(area.titleKey)}`}
                  onSelect={() => navigate(area.path)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="font-mono text-label-sm text-on-surface-secondary tabular-nums">
                    {area.num}
                  </span>
                  <span>{t(area.labelKey)}</span>
                  <CommandShortcut className="font-mono text-label-sm">
                    {t(area.domainKey)}
                  </CommandShortcut>
                </CommandItem>
              )
            })}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={t('common.cmdActions')}>
            <CommandItem
              value={`new booking ${t('common.newBooking')}`}
              disabled={!can(role, 'bookings.manage')}
              onSelect={() => openDrawer({ kind: 'booking' })}
            >
              <Plus size={16} aria-hidden="true" />
              {t('common.newBooking')}
            </CommandItem>
            <CommandItem
              value={`add exception ${t('common.addException')}`}
              disabled={!can(role, 'exceptions.manage')}
              onSelect={() => openDrawer({ kind: 'exception' })}
            >
              <Lightning size={16} aria-hidden="true" />
              {t('common.addException')}
            </CommandItem>
            <CommandItem
              value={`new service ${t('common.newService')}`}
              disabled={!can(role, 'catalogue.manage')}
              onSelect={() => openDrawer({ kind: 'service' })}
            >
              <Stack size={16} aria-hidden="true" />
              {t('common.newService')}
            </CommandItem>
            <CommandItem value="daily operations live queue" onSelect={() => navigate('/operations')}>
              <CalendarCheck size={16} aria-hidden="true" />
              {t('area.operations.title')}
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={t('common.cmdBranches')}>
            {BRANCH_CHOICES.map((choice) => (
              <CommandItem
                key={choice.value}
                value={`branch ${choice.label} ${choice.value}`}
                onSelect={() => {
                  setBranch(choice.value)
                  close()
                }}
              >
                <MapPin size={16} aria-hidden="true" />
                {choice.value === 'all' ? t('common.allBranches') : choice.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
