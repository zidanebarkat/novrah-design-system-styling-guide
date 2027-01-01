'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  BellRinging,
  CalendarCheck,
  Clock,
  Gear,
  PaintBrush,
  ShieldCheck,
  Warning,
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { WEEK_HOURS } from '@/lib/os/data'
import { LANGUAGES } from '@/lib/os/i18n'
import { can, isLimited } from '@/lib/os/rbac'
import { useOs, useT } from '@/lib/os/store'
import type { Density, Lang, Role, Theme } from '@/lib/os/types'
import { cn } from '@/lib/utils'
import { PageHeader } from '../page-header'
import { Panel } from '../panel'
import { Segmented } from '../segmented'
import { StatusPill } from '../status-pill'

const SECTIONS = [
  { id: 'general', label: 'General', icon: Gear },
  { id: 'booking', label: 'Booking Rules', icon: CalendarCheck },
  { id: 'availability', label: 'Availability', icon: Clock },
  { id: 'permissions', label: 'Permissions', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: BellRinging },
  { id: 'appearance', label: 'Appearance', icon: PaintBrush },
] as const

type SectionId = (typeof SECTIONS)[number]['id']

interface ConfigDraft {
  general: {
    name: string
    legalId: string
    timezone: string
    currency: string
    use24h: boolean
  }
  booking: {
    slotInterval: string
    minNotice: string
    maxAdvanceDays: string
    cancellationHours: string
    autoConfirm: boolean
    allowWalkIns: boolean
  }
  availability: { day: string; closed: boolean; open: string; close: string }[]
  notifications: {
    confirmations: boolean
    reminder: boolean
    digest: boolean
    reviews: boolean
  }
}

function makeDraft(): ConfigDraft {
  return {
    general: {
      name: 'NOVRAH Studio',
      legalId: 'RC 19-0042 B 26',
      timezone: 'Africa/Algiers (GMT+1)',
      currency: 'DZD — Algerian Dinar',
      use24h: true,
    },
    booking: {
      slotInterval: '15',
      minNotice: '60',
      maxAdvanceDays: '30',
      cancellationHours: '4',
      autoConfirm: true,
      allowWalkIns: true,
    },
    availability: WEEK_HOURS.map((row) => ({ ...row })),
    notifications: {
      confirmations: true,
      reminder: true,
      digest: true,
      reviews: false,
    },
  }
}

function cloneDraft(value: ConfigDraft): ConfigDraft {
  return {
    general: { ...value.general },
    booking: { ...value.booking },
    availability: value.availability.map((row) => ({ ...row })),
    notifications: { ...value.notifications },
  }
}

const TIMEZONES = ['Africa/Algiers (GMT+1)', 'Europe/Paris (GMT+1)', 'UTC (GMT+0)']
const CURRENCIES = ['DZD — Algerian Dinar', 'EUR — Euro', 'USD — US Dollar']
const INTERVALS = ['10', '15', '20', '30', '60']
const NOTICES = ['0', '30', '60', '120', '240']

export function ConfigurationArea() {
  const t = useT()
  const role = useOs((state) => state.role)
  const theme = useOs((state) => state.theme)
  const setTheme = useOs((state) => state.setTheme)
  const density = useOs((state) => state.density)
  const setDensity = useOs((state) => state.setDensity)
  const lang = useOs((state) => state.lang)
  const setLang = useOs((state) => state.setLang)

  const [section, setSection] = useState<SectionId>('general')
  const [saved, setSaved] = useState<ConfigDraft>(() => makeDraft())
  const [draft, setDraft] = useState<ConfigDraft>(() => makeDraft())

  const dirty = JSON.stringify(saved) !== JSON.stringify(draft)
  const readOnly = !can(role, 'business.configure')
  const limited = isLimited(role, 'business.configure')
  const structuralLocked = readOnly || limited

  const save = () => {
    if (readOnly) {
      toast.error(t('common.readOnly'))
      return
    }
    setSaved(cloneDraft(draft))
    toast.success('Configuration saved', {
      description: 'Changes apply to new bookings across every branch.',
    })
  }

  const discard = () => {
    setDraft(cloneDraft(saved))
    toast('Changes discarded')
  }

  const sectionMeta = SECTIONS.find((item) => item.id === section) ?? SECTIONS[0]

  const setGeneral = <K extends keyof ConfigDraft['general']>(key: K, value: ConfigDraft['general'][K]) =>
    setDraft((previous) => ({ ...previous, general: { ...previous.general, [key]: value } }))

  const setBooking = <K extends keyof ConfigDraft['booking']>(key: K, value: ConfigDraft['booking'][K]) =>
    setDraft((previous) => ({ ...previous, booking: { ...previous.booking, [key]: value } }))

  const setNotification = <K extends keyof ConfigDraft['notifications']>(
    key: K,
    value: ConfigDraft['notifications'][K]
  ) =>
    setDraft((previous) => ({
      ...previous,
      notifications: { ...previous.notifications, [key]: value },
    }))

  const setAvailability = (index: number, patch: Partial<ConfigDraft['availability'][number]>) =>
    setDraft((previous) => ({
      ...previous,
      availability: previous.availability.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row
      ),
    }))

  const capabilities: { label: string; capability: Parameters<typeof can>[1] }[] = [
    { label: 'Business configuration', capability: 'business.configure' },
    { label: 'Manage employees', capability: 'employees.manage' },
    { label: 'Manage bookings', capability: 'bookings.manage' },
    { label: 'Catalogue & pricing', capability: 'catalogue.manage' },
    { label: 'Availability exceptions', capability: 'exceptions.manage' },
    { label: 'Subscriptions & billing', capability: 'billing.manage' },
  ]

  return (
    <>
      <PageHeader
        area="configuration"
        actions={
          readOnly ? <StatusPill tone="warning" label={t('common.readOnly')} /> : undefined
        }
      />

      {readOnly ? (
        <Alert className="border-warning/40 bg-warning-soft text-on-warning-soft">
          <Warning size={16} aria-hidden="true" />
          <AlertTitle>{t('common.readOnly')}</AlertTitle>
          <AlertDescription className="text-on-warning-soft">
            Employees can review business configuration but cannot change it. Personal appearance
            preferences remain editable.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav
          aria-label="Configuration sections"
          className="surface-panel edge-light flex h-fit flex-row flex-wrap gap-1 rounded-surface p-2 lg:sticky lg:top-24 lg:flex-col"
        >
          {SECTIONS.map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'premium-ring flex items-center gap-2.5 rounded-control px-3 py-2.5 text-start font-label text-label-lg transition-all duration-200 focus-visible:outline-none',
                  active
                    ? 'btn-active text-white-pure'
                    : 'text-on-surface-secondary hover:bg-surface-tertiary/70 hover:text-on-surface'
                )}
              >
                <Icon
                  size={18}
                  weight={active ? 'fill' : 'regular'}
                  aria-hidden="true"
                  className={active ? 'text-white-pure' : 'text-on-surface-tertiary'}
                />
                {item.label}
              </button>
            )
          })}
        </nav>

        <Panel
          title={sectionMeta.label}
          description={
            section === 'general'
              ? 'Identity and locale used on receipts, bookings and exports.'
              : section === 'booking'
                ? 'Defaults evaluated before a booking is confirmed. Business rules can override them.'
                : section === 'availability'
                  ? 'Recurring weekly hours. Temporary changes belong in the Exception Engine.'
                  : section === 'permissions'
                    ? 'Who can do what — enforced by the API, mirrored by the interface.'
                    : section === 'notifications'
                      ? 'Customer-facing messages and internal digests.'
                      : 'Personal workspace preferences, saved per user.'
          }
        >
          {section === 'general' ? (
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="cfg-name">Business name</FieldLabel>
                  <Input
                    id="cfg-name"
                    value={draft.general.name}
                    disabled={readOnly}
                    onChange={(event) => setGeneral('name', event.target.value)}
                    className="h-10 rounded-input bg-surface"
                  />
                </Field>
                <Field data-disabled={structuralLocked ? true : undefined}>
                  <FieldLabel htmlFor="cfg-legal">Legal identifier</FieldLabel>
                  <Input
                    id="cfg-legal"
                    value={draft.general.legalId}
                    disabled={structuralLocked}
                    onChange={(event) => setGeneral('legalId', event.target.value)}
                    className="h-10 rounded-input bg-surface font-mono"
                  />
                  {limited ? (
                    <FieldDescription>Structural identifiers are owner-only.</FieldDescription>
                  ) : null}
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="cfg-timezone">Timezone</FieldLabel>
                  <Select
                    items={TIMEZONES.map((item) => ({ value: item, label: item }))}
                    value={draft.general.timezone}
                    onValueChange={(value) => {
                      if (value) setGeneral('timezone', value)
                    }}
                  >
                    <SelectTrigger
                      id="cfg-timezone"
                      disabled={structuralLocked}
                      className="h-9 w-full rounded-control border-outline bg-surface"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {TIMEZONES.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-currency">Currency</FieldLabel>
                  <Select
                    items={CURRENCIES.map((item) => ({ value: item, label: item }))}
                    value={draft.general.currency}
                    onValueChange={(value) => {
                      if (value) setGeneral('currency', value)
                    }}
                  >
                    <SelectTrigger
                      id="cfg-currency"
                      disabled={structuralLocked}
                      className="h-9 w-full rounded-control border-outline bg-surface"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {CURRENCIES.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field
                orientation="horizontal"
                className="items-center justify-between rounded-control border border-outline-subtle bg-surface px-3 py-2.5"
              >
                <div className="flex flex-col gap-0.5">
                  <FieldLabel htmlFor="cfg-24h">24-hour time format</FieldLabel>
                  <FieldDescription>Display every time as HH:mm with tabular numerals.</FieldDescription>
                </div>
                <Switch
                  id="cfg-24h"
                  checked={draft.general.use24h}
                  disabled={readOnly}
                  onCheckedChange={(checked) => setGeneral('use24h', checked === true)}
                />
              </Field>
            </FieldGroup>
          ) : null}

          {section === 'booking' ? (
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="cfg-interval">Slot interval</FieldLabel>
                  <Select
                    items={INTERVALS.map((item) => ({ value: item, label: `${item} min` }))}
                    value={draft.booking.slotInterval}
                    onValueChange={(value) => {
                      if (value) setBooking('slotInterval', value)
                    }}
                  >
                    <SelectTrigger
                      id="cfg-interval"
                      disabled={readOnly}
                      className="h-9 w-full rounded-control border-outline bg-surface"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {INTERVALS.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item} min
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-notice">Minimum notice</FieldLabel>
                  <Select
                    items={NOTICES.map((item) => ({
                      value: item,
                      label: item === '0' ? 'No minimum' : `${item} min`,
                    }))}
                    value={draft.booking.minNotice}
                    onValueChange={(value) => {
                      if (value) setBooking('minNotice', value)
                    }}
                  >
                    <SelectTrigger
                      id="cfg-notice"
                      disabled={readOnly}
                      className="h-9 w-full rounded-control border-outline bg-surface"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {NOTICES.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item === '0' ? 'No minimum' : `${item} min`}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-advance">Max advance booking (days)</FieldLabel>
                  <Input
                    id="cfg-advance"
                    type="number"
                    min={1}
                    max={365}
                    value={draft.booking.maxAdvanceDays}
                    disabled={readOnly}
                    onChange={(event) => setBooking('maxAdvanceDays', event.target.value)}
                    className="h-10 rounded-input bg-surface font-mono tabular-nums"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-cancel">Cancellation window (hours)</FieldLabel>
                  <Input
                    id="cfg-cancel"
                    type="number"
                    min={0}
                    max={72}
                    value={draft.booking.cancellationHours}
                    disabled={readOnly}
                    onChange={(event) => setBooking('cancellationHours', event.target.value)}
                    className="h-10 rounded-input bg-surface font-mono tabular-nums"
                  />
                  <FieldDescription>Referenced by the late-cancellation fee rule.</FieldDescription>
                </Field>
              </div>
              <Field
                orientation="horizontal"
                className="items-center justify-between rounded-control border border-outline-subtle bg-surface px-3 py-2.5"
              >
                <div className="flex flex-col gap-0.5">
                  <FieldLabel htmlFor="cfg-autoconfirm">Auto-confirm bookings</FieldLabel>
                  <FieldDescription>Skip manual confirmation when the slot is free.</FieldDescription>
                </div>
                <Switch
                  id="cfg-autoconfirm"
                  checked={draft.booking.autoConfirm}
                  disabled={readOnly}
                  onCheckedChange={(checked) => setBooking('autoConfirm', checked === true)}
                />
              </Field>
              <Field
                orientation="horizontal"
                className="items-center justify-between rounded-control border border-outline-subtle bg-surface px-3 py-2.5"
              >
                <div className="flex flex-col gap-0.5">
                  <FieldLabel htmlFor="cfg-walkins">Accept walk-ins</FieldLabel>
                  <FieldDescription>Allow the queue to add customers without a booking.</FieldDescription>
                </div>
                <Switch
                  id="cfg-walkins"
                  checked={draft.booking.allowWalkIns}
                  disabled={readOnly}
                  onCheckedChange={(checked) => setBooking('allowWalkIns', checked === true)}
                />
              </Field>
            </FieldGroup>
          ) : null}

          {section === 'availability' ? (
            <div className="flex flex-col gap-4">
              <Alert className="border-outline-subtle bg-surface text-on-surface-secondary">
                <Warning size={16} aria-hidden="true" />
                <AlertTitle className="text-on-surface">Use the Exception Engine for holidays</AlertTitle>
                <AlertDescription className="text-on-surface-secondary">
                  Weekly hours are recurring. For closures, absences or late openings, add a dated
                  exception instead of editing this schedule.
                </AlertDescription>
              </Alert>
              <ul className="flex flex-col divide-y divide-outline-subtle">
                {draft.availability.map((row, index) => (
                  <li
                    key={row.day}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="w-24 font-label text-label-lg text-on-surface">{row.day}</span>
                    <div className="flex items-center gap-2">
                      <Switch
                        id={`avail-${row.day}`}
                        checked={row.closed}
                        disabled={readOnly}
                        onCheckedChange={(checked) => setAvailability(index, { closed: checked === true })}
                      />
                      <label
                        htmlFor={`avail-${row.day}`}
                        className="text-body-sm text-on-surface-secondary"
                      >
                        Closed
                      </label>
                    </div>
                    <div className="ms-auto flex items-center gap-2">
                      <Input
                        type="time"
                        aria-label={`${row.day} opening time`}
                        value={row.open}
                        disabled={readOnly || row.closed}
                        onChange={(event) => setAvailability(index, { open: event.target.value })}
                        className="h-9 w-[132px] rounded-control bg-surface font-mono tabular-nums"
                      />
                      <span aria-hidden="true" className="text-on-surface-secondary">
                        –
                      </span>
                      <Input
                        type="time"
                        aria-label={`${row.day} closing time`}
                        value={row.close}
                        disabled={readOnly || row.closed}
                        onChange={(event) => setAvailability(index, { close: event.target.value })}
                        className="h-9 w-[132px] rounded-control bg-surface font-mono tabular-nums"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {section === 'permissions' ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3 rounded-control border border-outline-subtle bg-surface p-4">
                <ShieldCheck
                  size={20}
                  weight="duotone"
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-novrah-blue"
                />
                <div className="flex flex-col gap-0.5">
                  <p className="font-label text-label-lg text-on-surface">
                    Signed in as {t(`role.${role}`)}
                  </p>
                  <p className="text-body-sm text-on-surface-secondary">{t(`role.hint.${role}`)}</p>
                </div>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {capabilities.map((item) => {
                  const allowed = can(role, item.capability)
                  return (
                    <li
                      key={item.capability}
                      className="flex items-center justify-between gap-2 rounded-control border border-outline-subtle bg-surface px-3 py-2.5"
                    >
                      <span className="text-body-md text-on-surface">{item.label}</span>
                      <StatusPill
                        tone={allowed ? 'success' : 'neutral'}
                        label={allowed ? 'Allowed' : 'Restricted'}
                      />
                    </li>
                  )
                })}
              </ul>
              <Button
                variant="action"
                className="w-fit"
                render={<Link href="/people" />}
                nativeButton={false}
              >
                Open the role matrix
              </Button>
            </div>
          ) : null}

          {section === 'notifications' ? (
            <FieldGroup className="gap-3">
              {(
                [
                  { key: 'confirmations', label: 'Booking confirmations', hint: 'Email or in-app confirmation to the customer.' },
                  { key: 'reminder', label: '1-hour reminders', hint: 'Reminder before the appointment with branch details.' },
                  { key: 'digest', label: 'Owner daily digest', hint: 'Revenue, queue health and exceptions at closing time.' },
                  { key: 'reviews', label: 'Negative review alerts', hint: 'Notify the manager when a rating drops below 3.' },
                ] as const
              ).map((item) => (
                <Field
                  key={item.key}
                  orientation="horizontal"
                  className="items-center justify-between rounded-control border border-outline-subtle bg-surface px-3 py-2.5"
                >
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor={`notif-${item.key}`}>{item.label}</FieldLabel>
                    <FieldDescription>{item.hint}</FieldDescription>
                  </div>
                  <Switch
                    id={`notif-${item.key}`}
                    checked={draft.notifications[item.key]}
                    disabled={readOnly}
                    onCheckedChange={(checked) => setNotification(item.key, checked === true)}
                  />
                </Field>
              ))}
            </FieldGroup>
          ) : null}

          {section === 'appearance' ? (
            <div className="flex flex-col gap-5">
              <Field>
                <FieldLabel>{t('common.theme')}</FieldLabel>
                <Segmented
                  ariaLabel={t('common.theme')}
                  value={theme}
                  onChange={(value) => setTheme(value as Theme)}
                  options={[
                    { value: 'dark' as Theme, label: t('common.deepBlack') },
                    { value: 'light' as Theme, label: t('common.deepWhite') },
                  ]}
                />
                <FieldDescription>Applies instantly across every platform area.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel>{t('common.density')}</FieldLabel>
                <Segmented
                  ariaLabel={t('common.density')}
                  value={density}
                  onChange={(value) => setDensity(value as Density)}
                  options={[
                    { value: 'comfortable' as Density, label: t('common.comfortable') },
                    { value: 'compact' as Density, label: t('common.compact') },
                  ]}
                />
                <FieldDescription>Compact tightens cards and widget spacing.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel>{t('common.language')}</FieldLabel>
                <Segmented
                  ariaLabel={t('common.language')}
                  value={lang}
                  onChange={(value) => setLang(value as Lang)}
                  options={LANGUAGES.map((item) => ({ value: item.value, label: item.label }))}
                />
                <FieldDescription>
                  Arabic switches the workspace to right-to-left and activates IBM Plex Sans Arabic.
                </FieldDescription>
              </Field>
            </div>
          ) : null}
        </Panel>
      </div>

      {dirty ? (
        <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-surface border border-outline-subtle bg-surface-overlay/90 px-4 py-3 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl md:bottom-24">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-warning" />
            <p className="font-label text-label-lg text-on-surface">
              Unsaved changes in {sectionMeta.label}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="rose" size="sm" onClick={discard}>
              {t('common.discard')}
            </Button>
            <Button variant="action" size="sm" onClick={save} disabled={readOnly}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      ) : null}
    </>
  )
}
