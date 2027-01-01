'use client'

import { type FormEvent, type ReactNode, useMemo, useState } from 'react'
import { CheckCircle, Warning } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { BRANCHES } from '@/lib/os/data'
import { formatDZD, nowTime, todayIso } from '@/lib/os/format'
import { can } from '@/lib/os/rbac'
import {
  branchName,
  countAffectedBookings,
  exceptionTargetLabel,
  getService,
  getStaff,
  serviceName,
  staffName,
} from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type {
  BranchId,
  ExceptionScope,
  ExceptionType,
  NewBookingInput,
  NewExceptionInput,
} from '@/lib/os/types'

const EXCEPTION_TYPES: ExceptionType[] = [
  'closure',
  'opening-hours',
  'staff-absence',
  'booking-block',
  'price-override',
]
const SCOPES: ExceptionScope[] = ['branch', 'staff', 'service']
const SERVICE_CATEGORIES = ['Cuts', 'Beard', 'Rituals', 'Colouring', 'Kids']

function nextSlot(): string {
  const [hours, minutes] = nowTime().split(':').map(Number)
  const total = hours * 60 + minutes
  const rounded = Math.ceil((total + 15) / 30) * 30
  if (rounded < 9 * 60 || rounded > 19 * 60) return '10:00'
  const h = Math.floor(rounded / 60)
  const m = rounded % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function UniversalDrawer() {
  const drawer = useOs((state) => state.drawer)
  const setDrawer = useOs((state) => state.setDrawer)

  return (
    <Sheet
      open={drawer !== null}
      onOpenChange={(open) => {
        if (!open) setDrawer(null)
      }}
    >
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 rounded-s-sheet border-outline bg-surface-overlay p-0 text-on-surface data-[side=right]:w-full data-[side=right]:sm:max-w-[480px]"
      >
        {drawer?.kind === 'exception' ? <ExceptionForm /> : null}
        {drawer?.kind === 'booking' ? <BookingForm /> : null}
        {drawer?.kind === 'service' ? <ServiceForm serviceId={drawer.serviceId} /> : null}
      </SheetContent>
    </Sheet>
  )
}

function DrawerLayout({
  eyebrow,
  title,
  description,
  onSubmit,
  footer,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  footer: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <SheetHeader className="gap-1.5 border-b border-outline-subtle p-6 pe-14">
        <p className="flex items-center gap-2 font-mono text-eyebrow text-novrah-blue uppercase">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
          {eyebrow}
        </p>
        <SheetTitle className="font-display text-headline-md text-on-surface">{title}</SheetTitle>
        <SheetDescription className="text-body-sm text-on-surface-secondary">{description}</SheetDescription>
      </SheetHeader>
      <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        <SheetFooter className="flex-row items-center justify-end gap-2 border-t border-outline-subtle bg-surface-tertiary/40 p-4">
          {footer}
        </SheetFooter>
      </form>
    </>
  )
}

function ExceptionForm() {
  const t = useT()
  const setDrawer = useOs((state) => state.setDrawer)
  const addException = useOs((state) => state.addException)
  const role = useOs((state) => state.role)
  const staff = useOs((state) => state.staff)
  const services = useOs((state) => state.services)
  const bookings = useOs((state) => state.bookings)

  const [draft, setDraft] = useState<NewExceptionInput>({
    type: 'closure',
    scope: 'branch',
    targetId: 'setif',
    branchId: 'setif',
    fromDate: todayIso(),
    toDate: todayIso(),
    allDay: true,
    startTime: '09:00',
    endTime: '20:00',
    note: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const canManage = can(role, 'exceptions.manage')

  const targets = useMemo(() => {
    if (draft.scope === 'branch') {
      return BRANCHES.map((branch) => ({ value: branch.id as string, label: branch.name }))
    }
    if (draft.scope === 'staff') {
      return staff.map((member) => ({
        value: member.id,
        label: `${member.name} · ${member.title} · ${branchName(member.branchId)}`,
      }))
    }
    return services
      .filter((service) => service.active)
      .map((service) => ({
        value: service.id,
        label: `${service.name} · ${formatDZD(service.price)}`,
      }))
  }, [draft.scope, staff, services])

  const affected = useMemo(() => countAffectedBookings(draft, bookings), [draft, bookings])

  const dateInvalid = !draft.fromDate || !draft.toDate || draft.toDate < draft.fromDate
  const timeInvalid = !draft.allDay && (!draft.startTime || !draft.endTime || draft.endTime <= draft.startTime)
  const targetInvalid = !draft.targetId
  const valid = !dateInvalid && !timeInvalid && !targetInvalid

  const update = (patch: Partial<NewExceptionInput>) => setDraft((previous) => ({ ...previous, ...patch }))

  const changeScope = (scope: ExceptionScope) => {
    const firstTarget =
      scope === 'branch'
        ? 'setif'
        : scope === 'staff'
          ? (staff[0]?.id ?? '')
          : (services.find((service) => service.active)?.id ?? '')
    setDraft((previous) => ({
      ...previous,
      scope,
      targetId: firstTarget,
      branchId: (scope === 'branch' ? firstTarget : previous.branchId) as BranchId,
    }))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!valid || !canManage) return

    const member = draft.scope === 'staff' ? getStaff(staff, draft.targetId) : undefined
    const resolvedBranch: BranchId | 'all' =
      draft.scope === 'branch'
        ? (draft.targetId as BranchId)
        : draft.scope === 'staff'
          ? (member?.branchId ?? 'all')
          : 'all'

    const created = addException({
      ...draft,
      branchId: resolvedBranch,
      note: draft.note.trim(),
      allDay: draft.allDay,
    })
    if (!created) {
      toast.error(t('common.ownerPermission'))
      return
    }
    toast.success('Exception created', {
      description: `${t(`exception.${created.type}`)} · ${exceptionTargetLabel(created, staff, services)}`,
    })
    setDrawer(null)
  }

  return (
    <DrawerLayout
      eyebrow={t('common.exceptionEngine')}
      title={t('common.addException')}
      description="Temporary override — your recurring weekly schedule is never rewritten."
      onSubmit={submit}
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => setDrawer(null)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="action" disabled={!canManage}>
            {t('common.addException')}
          </Button>
        </>
      }
    >
      <FieldGroup className="gap-4">
        {!canManage ? (
          <Alert className="border-warning/40 bg-warning-soft text-on-warning-soft">
            <Warning size={16} aria-hidden="true" />
            <AlertTitle>{t('common.ownerPermission')}</AlertTitle>
            <AlertDescription className="text-on-warning-soft">
              Your role can view exceptions but cannot create them.
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="exc-type">Type</FieldLabel>
            <Select
              items={EXCEPTION_TYPES.map((type) => ({ value: type, label: t(`exception.${type}`) }))}
              value={draft.type}
              onValueChange={(value) => {
                if (value) update({ type: value as ExceptionType })
              }}
            >
              <SelectTrigger
                id="exc-type"
                className="h-9 w-full rounded-control border-outline bg-surface-secondary"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {EXCEPTION_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(`exception.${type}`)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="exc-scope">Scope</FieldLabel>
            <Select
              items={SCOPES.map((scope) => ({ value: scope, label: t(`scope.${scope}`) }))}
              value={draft.scope}
              onValueChange={(value) => {
                if (value) changeScope(value as ExceptionScope)
              }}
            >
              <SelectTrigger
                id="exc-scope"
                className="h-9 w-full rounded-control border-outline bg-surface-secondary"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {SCOPES.map((scope) => (
                    <SelectItem key={scope} value={scope}>
                      {t(`scope.${scope}`)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field data-invalid={submitted && targetInvalid ? true : undefined}>
          <FieldLabel htmlFor="exc-target">{t(`scope.${draft.scope}`)}</FieldLabel>
          <Select
            items={targets}
            value={draft.targetId}
            onValueChange={(value) => {
              if (!value) return
              update(
                draft.scope === 'branch'
                  ? { targetId: value, branchId: value as BranchId }
                  : { targetId: value }
              )
            }}
          >
            <SelectTrigger
              id="exc-target"
              className="h-9 w-full rounded-control border-outline bg-surface-secondary"
              aria-invalid={submitted && targetInvalid ? true : undefined}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {targets.map((target) => (
                  <SelectItem key={target.value} value={target.value}>
                    {target.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>Only this {draft.scope} is affected for the selected window.</FieldDescription>
          {submitted && targetInvalid ? <FieldError>Choose what this exception applies to.</FieldError> : null}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={submitted && dateInvalid ? true : undefined}>
            <FieldLabel htmlFor="exc-from">From</FieldLabel>
            <Input
              id="exc-from"
              type="date"
              value={draft.fromDate}
              onChange={(event) => update({ fromDate: event.target.value })}
              aria-invalid={submitted && dateInvalid ? true : undefined}
              className="h-9 rounded-control bg-surface-secondary"
            />
          </Field>
          <Field data-invalid={submitted && dateInvalid ? true : undefined}>
            <FieldLabel htmlFor="exc-to">To</FieldLabel>
            <Input
              id="exc-to"
              type="date"
              value={draft.toDate}
              min={draft.fromDate}
              onChange={(event) => update({ toDate: event.target.value })}
              aria-invalid={submitted && dateInvalid ? true : undefined}
              className="h-9 rounded-control bg-surface-secondary"
            />
          </Field>
        </div>
        {submitted && dateInvalid ? (
          <FieldError>The end date must be on or after the start date.</FieldError>
        ) : null}

        <Field
          orientation="horizontal"
          className="items-center justify-between rounded-control border border-outline-subtle bg-surface-secondary px-3 py-2.5"
        >
          <div className="flex flex-col gap-0.5">
            <FieldLabel htmlFor="exc-allday">All day</FieldLabel>
            <FieldDescription>Override the entire opening window.</FieldDescription>
          </div>
          <Switch
            id="exc-allday"
            checked={draft.allDay}
            onCheckedChange={(checked) => update({ allDay: checked === true })}
          />
        </Field>

        {!draft.allDay ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={submitted && timeInvalid ? true : undefined}>
              <FieldLabel htmlFor="exc-start">Start time</FieldLabel>
              <Input
                id="exc-start"
                type="time"
                value={draft.startTime}
                onChange={(event) => update({ startTime: event.target.value })}
                aria-invalid={submitted && timeInvalid ? true : undefined}
                className="h-9 rounded-control bg-surface-secondary"
              />
            </Field>
            <Field data-invalid={submitted && timeInvalid ? true : undefined}>
              <FieldLabel htmlFor="exc-end">End time</FieldLabel>
              <Input
                id="exc-end"
                type="time"
                value={draft.endTime}
                onChange={(event) => update({ endTime: event.target.value })}
                aria-invalid={submitted && timeInvalid ? true : undefined}
                className="h-9 rounded-control bg-surface-secondary"
              />
            </Field>
            {submitted && timeInvalid ? (
              <FieldError className="sm:col-span-2">The end time must be after the start time.</FieldError>
            ) : null}
          </div>
        ) : null}

        <Alert
          className={
            affected > 0
              ? 'border-warning/40 bg-warning-soft text-on-warning-soft'
              : 'border-outline-subtle bg-surface-secondary text-on-surface-secondary'
          }
        >
          {affected > 0 ? (
            <Warning size={16} aria-hidden="true" />
          ) : (
            <CheckCircle size={16} aria-hidden="true" />
          )}
          <AlertTitle>{affected > 0 ? 'Pre-save conflict check' : 'No conflicts'}</AlertTitle>
          <AlertDescription
            className={affected > 0 ? 'text-on-warning-soft' : 'text-on-surface-secondary'}
          >
            {affected > 0
              ? `${affected} existing ${affected === 1 ? 'booking falls' : 'bookings fall'} inside this window. Nothing is deleted — you will be prompted to reassign or rebook them.`
              : 'No live bookings overlap this window.'}
          </AlertDescription>
        </Alert>

        <Field>
          <FieldLabel htmlFor="exc-note">Internal note</FieldLabel>
          <Textarea
            id="exc-note"
            rows={3}
            value={draft.note}
            onChange={(event) => update({ note: event.target.value })}
            placeholder="Reason shown to managers and on the operations board…"
            className="rounded-control bg-surface-secondary"
          />
        </Field>
      </FieldGroup>
    </DrawerLayout>
  )
}

function BookingForm() {
  const t = useT()
  const setDrawer = useOs((state) => state.setDrawer)
  const addBooking = useOs((state) => state.addBooking)
  const role = useOs((state) => state.role)
  const staff = useOs((state) => state.staff)
  const services = useOs((state) => state.services)
  const bookings = useOs((state) => state.bookings)
  const exceptions = useOs((state) => state.exceptions)

  const initialBranch: BranchId = 'setif'
  const initialStaff = staff.find((member) => member.branchId === initialBranch)
  const initialService = services.find(
    (service) => service.active && service.branches.includes(initialBranch)
  )

  const [draft, setDraft] = useState<NewBookingInput>({
    customerName: '',
    serviceId: initialService?.id ?? '',
    staffId: initialStaff?.id ?? '',
    branchId: initialBranch,
    date: todayIso(),
    time: nextSlot(),
  })
  const [submitted, setSubmitted] = useState(false)

  const canManage = can(role, 'bookings.manage')

  const branchStaff = useMemo(
    () =>
      staff.filter(
        (member) =>
          member.branchId === draft.branchId &&
          !exceptions.some(
            (exception) =>
              exception.type === 'staff-absence' &&
              exception.scope === 'staff' &&
              exception.targetId === member.id &&
              draft.date >= exception.fromDate &&
              draft.date <= exception.toDate
          )
      ),
    [staff, exceptions, draft.branchId, draft.date]
  )

  const branchServices = useMemo(
    () =>
      services.filter(
        (service) => service.active && service.branches.includes(draft.branchId)
      ),
    [services, draft.branchId]
  )

  const branchClosed = exceptions.some(
    (exception) =>
      exception.type === 'closure' &&
      exception.scope === 'branch' &&
      exception.targetId === draft.branchId &&
      draft.date >= exception.fromDate &&
      draft.date <= exception.toDate
  )

  const conflict = bookings.find(
    (booking) =>
      booking.staffId === draft.staffId &&
      booking.date === draft.date &&
      booking.time === draft.time &&
      booking.status !== 'cancelled'
  )

  const service = getService(services, draft.serviceId)
  const selectedStaff = getStaff(staff, draft.staffId)

  const nameInvalid = draft.customerName.trim().length < 2
  const detailsInvalid = !draft.serviceId || !draft.staffId || !draft.date || !draft.time
  const blocked = branchClosed || Boolean(conflict) || !draft.staffId
  const valid = !nameInvalid && !detailsInvalid && !blocked

  const changeBranch = (branchId: BranchId) => {
    const nextStaff = staff.find(
      (member) => member.branchId === branchId
    )
    const nextService = services.find(
      (item) => item.active && item.branches.includes(branchId)
    )
    setDraft((previous) => ({
      ...previous,
      branchId,
      staffId: nextStaff?.id ?? '',
      serviceId: nextService?.id ?? '',
    }))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!valid || !canManage) return
    const created = addBooking({ ...draft, customerName: draft.customerName.trim() })
    if (!created) {
      toast.error(t('common.ownerPermission'))
      return
    }
    toast.success('Booking confirmed', {
      description: `${created.customerName} · ${serviceName(services, created.serviceId)} · ${branchName(created.branchId)} · ${created.time}`,
    })
    setDrawer(null)
  }

  return (
    <DrawerLayout
      eyebrow="Universal drawer"
      title={t('common.newBooking')}
      description="Create an appointment without leaving your workspace context."
      onSubmit={submit}
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => setDrawer(null)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="action" disabled={!canManage}>
            Confirm booking
          </Button>
        </>
      }
    >
      <FieldGroup className="gap-4">
        <Field data-invalid={submitted && nameInvalid ? true : undefined}>
          <FieldLabel htmlFor="book-customer">Customer name</FieldLabel>
          <Input
            id="book-customer"
            value={draft.customerName}
            onChange={(event) =>
              setDraft((previous) => ({ ...previous, customerName: event.target.value }))
            }
            placeholder="e.g. Riad Benhamou"
            aria-invalid={submitted && nameInvalid ? true : undefined}
            className="h-9 rounded-control bg-surface-secondary"
          />
          {submitted && nameInvalid ? <FieldError>Enter the customer’s full name.</FieldError> : null}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="book-branch">Branch</FieldLabel>
            <Select
              items={BRANCHES.map((branch) => ({ value: branch.id, label: branch.name }))}
              value={draft.branchId}
              onValueChange={(value) => {
                if (value) changeBranch(value as BranchId)
              }}
            >
              <SelectTrigger
                id="book-branch"
                className="h-9 w-full rounded-control border-outline bg-surface-secondary"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {BRANCHES.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="book-service">Service</FieldLabel>
            <Select
              items={branchServices.map((item) => ({
                value: item.id,
                label: `${item.name} · ${formatDZD(item.price)}`,
              }))}
              value={draft.serviceId}
              onValueChange={(value) => {
                if (value) setDraft((previous) => ({ ...previous, serviceId: value }))
              }}
            >
              <SelectTrigger
                id="book-service"
                className="h-9 w-full rounded-control border-outline bg-surface-secondary"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {branchServices.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} · {formatDZD(item.price)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="book-date">Date</FieldLabel>
            <Input
              id="book-date"
              type="date"
              value={draft.date}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, date: event.target.value }))
              }
              className="h-9 rounded-control bg-surface-secondary"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="book-time">Time (24h)</FieldLabel>
            <Input
              id="book-time"
              type="time"
              value={draft.time}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, time: event.target.value }))
              }
              className="h-9 rounded-control bg-surface-secondary"
            />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="book-staff">Specialist</FieldLabel>
          <Select
            items={branchStaff.map((member) => ({
              value: member.id,
              label: `${member.name} · ${member.title}`,
            }))}
            value={draft.staffId}
            onValueChange={(value) => {
              if (value) setDraft((previous) => ({ ...previous, staffId: value }))
            }}
          >
            <SelectTrigger
              id="book-staff"
              className="h-9 w-full rounded-control border-outline bg-surface-secondary"
              aria-invalid={submitted && !draft.staffId ? true : undefined}
            >
              <SelectValue placeholder="Choose a specialist" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {branchStaff.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name} · {member.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>
            Specialists hidden by an active absence exception are not listed for this date.
          </FieldDescription>
        </Field>

        {service ? (
          <div className="flex items-center justify-between gap-3 rounded-control border border-outline-subtle bg-surface-secondary px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate font-label text-label-lg text-on-surface">{service.name}</p>
              <p className="text-body-sm text-on-surface-secondary">
                {service.durationMin} min{selectedStaff ? ` · ${selectedStaff.name}` : ''}
              </p>
            </div>
            <span className="font-mono text-label-lg text-on-surface tabular-nums">
              {formatDZD(service.price)}
            </span>
          </div>
        ) : null}

        {branchClosed ? (
          <Alert className="border-warning/40 bg-warning-soft text-on-warning-soft">
            <Warning size={16} aria-hidden="true" />
            <AlertTitle>Branch closed</AlertTitle>
            <AlertDescription className="text-on-warning-soft">
              An active closure exception covers {branchName(draft.branchId)} on this date.
            </AlertDescription>
          </Alert>
        ) : null}

        {conflict ? (
          <Alert className="border-error/40 bg-error-soft text-on-error-soft">
            <Warning size={16} aria-hidden="true" />
            <AlertTitle>Slot already taken</AlertTitle>
            <AlertDescription className="text-on-error-soft">
              {conflict.customerName} already occupies {draft.time} with{' '}
              {staffName(staff, conflict.staffId)}. Pick another time or specialist.
            </AlertDescription>
          </Alert>
        ) : null}

        {!branchClosed && !conflict && draft.staffId ? (
          <Alert className="border-outline-subtle bg-surface-secondary text-on-surface-secondary">
            <CheckCircle size={16} aria-hidden="true" />
            <AlertTitle>Slot available</AlertTitle>
            <AlertDescription className="text-on-surface-secondary">
              No conflicting booking for this specialist at {draft.time}.
            </AlertDescription>
          </Alert>
        ) : null}
      </FieldGroup>
    </DrawerLayout>
  )
}

function ServiceForm({ serviceId }: { serviceId?: string }) {
  const t = useT()
  const setDrawer = useOs((state) => state.setDrawer)
  const addService = useOs((state) => state.addService)
  const updateService = useOs((state) => state.updateService)
  const role = useOs((state) => state.role)
  const services = useOs((state) => state.services)

  const existing = serviceId ? services.find((item) => item.id === serviceId) : undefined

  const [name, setName] = useState(existing?.name ?? '')
  const [category, setCategory] = useState(existing?.category ?? 'Cuts')
  const [duration, setDuration] = useState(String(existing?.durationMin ?? 45))
  const [price, setPrice] = useState(String(existing?.price ?? 2500))
  const [branches, setBranches] = useState<BranchId[]>(existing?.branches ?? ['setif', 'algiers'])
  const [submitted, setSubmitted] = useState(false)

  const canManage = can(role, 'catalogue.manage')

  const durationValue = Number(duration)
  const priceValue = Number(price)
  const nameInvalid = name.trim().length < 2
  const durationInvalid = !Number.isFinite(durationValue) || durationValue < 5 || durationValue > 600
  const priceInvalid = !Number.isFinite(priceValue) || priceValue < 0
  const branchesInvalid = branches.length === 0
  const valid = !nameInvalid && !durationInvalid && !priceInvalid && !branchesInvalid

  const toggleBranch = (branchId: BranchId, enabled: boolean) => {
    setBranches((previous) =>
      enabled
        ? previous.includes(branchId)
          ? previous
          : [...previous, branchId]
        : previous.filter((id) => id !== branchId)
    )
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!valid || !canManage) return
    const payload = {
      name: name.trim(),
      category,
      durationMin: Math.round(durationValue),
      price: Math.round(priceValue),
      branches,
    }
    if (existing) {
      updateService(existing.id, payload)
      toast.success('Service updated', { description: `${payload.name} · ${formatDZD(payload.price)}` })
    } else {
      const created = addService(payload)
      if (!created) {
        toast.error(t('common.ownerPermission'))
        return
      }
      toast.success('Service created', { description: `${created.name} · ${formatDZD(created.price)}` })
    }
    setDrawer(null)
  }

  return (
    <DrawerLayout
      eyebrow={t('nav.services')}
      title={existing ? `Edit ${existing.name}` : t('common.newService')}
      description="Durations and DZD pricing sync to every branch where the service is offered."
      onSubmit={submit}
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => setDrawer(null)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="action" disabled={!canManage}>
            {existing ? 'Save service' : 'Create service'}
          </Button>
        </>
      }
    >
      <FieldGroup className="gap-4">
        <Field data-invalid={submitted && nameInvalid ? true : undefined}>
          <FieldLabel htmlFor="svc-name">Service name</FieldLabel>
          <Input
            id="svc-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Beard Sculpt"
            aria-invalid={submitted && nameInvalid ? true : undefined}
            className="h-9 rounded-control bg-surface-secondary"
          />
          {submitted && nameInvalid ? <FieldError>Enter a service name.</FieldError> : null}
        </Field>

        <Field>
          <FieldLabel htmlFor="svc-category">Category</FieldLabel>
          <Select
            items={SERVICE_CATEGORIES.map((item) => ({ value: item, label: item }))}
            value={category}
            onValueChange={(value) => {
              if (value) setCategory(value)
            }}
          >
            <SelectTrigger
              id="svc-category"
              className="h-9 w-full rounded-control border-outline bg-surface-secondary"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {SERVICE_CATEGORIES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={submitted && durationInvalid ? true : undefined}>
            <FieldLabel htmlFor="svc-duration">Duration (minutes)</FieldLabel>
            <Input
              id="svc-duration"
              type="number"
              inputMode="numeric"
              min={5}
              max={600}
              step={5}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              aria-invalid={submitted && durationInvalid ? true : undefined}
              className="h-9 rounded-control bg-surface-secondary font-mono tabular-nums"
            />
            {submitted && durationInvalid ? (
              <FieldError>Duration must be between 5 and 600 minutes.</FieldError>
            ) : null}
          </Field>
          <Field data-invalid={submitted && priceInvalid ? true : undefined}>
            <FieldLabel htmlFor="svc-price">Price (DZD)</FieldLabel>
            <Input
              id="svc-price"
              type="number"
              inputMode="numeric"
              min={0}
              step={100}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              aria-invalid={submitted && priceInvalid ? true : undefined}
              className="h-9 rounded-control bg-surface-secondary font-mono tabular-nums"
            />
            {submitted && priceInvalid ? <FieldError>Price cannot be negative.</FieldError> : null}
          </Field>
        </div>

        <Field data-invalid={submitted && branchesInvalid ? true : undefined}>
          <FieldLabel>Branch availability</FieldLabel>
          <div className="flex flex-col gap-2">
            {BRANCHES.map((branch) => (
              <label
                key={branch.id}
                htmlFor={`svc-branch-${branch.id}`}
                className="flex items-center justify-between gap-3 rounded-control border border-outline-subtle bg-surface-secondary px-3 py-2.5"
              >
                <span className="flex flex-col">
                  <span className="font-label text-label-lg text-on-surface">{branch.name}</span>
                  <span className="text-body-sm text-on-surface-secondary">{branch.address}</span>
                </span>
                <Checkbox
                  id={`svc-branch-${branch.id}`}
                  checked={branches.includes(branch.id)}
                  onCheckedChange={(checked) => toggleBranch(branch.id, checked === true)}
                />
              </label>
            ))}
          </div>
          {submitted && branchesInvalid ? (
            <FieldError>Select at least one branch.</FieldError>
          ) : null}
        </Field>
      </FieldGroup>
    </DrawerLayout>
  )
}
