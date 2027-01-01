'use client'

import { useMemo, useState } from 'react'
import { CalendarBlank, Clock, Plus, Trash, X } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { avatarDataUri, formatDateRange, formatDZD, formatNumber } from '@/lib/os/format'
import { can } from '@/lib/os/rbac'
import {
  BOOKING_FLOW,
  branchName,
  countAffectedBookings,
  exceptionTargetLabel,
  scopedBookings,
  serviceName,
  staffName,
} from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { AvailabilityException, Booking, ExceptionType } from '@/lib/os/types'
import { PageHeader } from '../page-header'
import { Panel } from '../panel'
import { StatCard } from '../stat-card'
import { BOOKING_TONE, StatusPill, type StatusTone } from '../status-pill'

type Filter = 'all' | 'queue' | 'completed' | 'cancelled'

const QUEUE_STATUSES: Booking['status'][] = ['pending', 'confirmed', 'checked-in', 'in-chair']

const EXCEPTION_TONE: Record<ExceptionType, StatusTone> = {
  closure: 'error',
  'opening-hours': 'success',
  'staff-absence': 'warning',
  'booking-block': 'warning',
  'price-override': 'royal',
}

export function OperationsArea() {
  const t = useT()
  const lang = useOs((state) => state.lang)
  const role = useOs((state) => state.role)
  const branch = useOs((state) => state.branch)
  const bookings = useOs((state) => state.bookings)
  const services = useOs((state) => state.services)
  const staff = useOs((state) => state.staff)
  const exceptions = useOs((state) => state.exceptions)
  const advanceBooking = useOs((state) => state.advanceBooking)
  const cancelBooking = useOs((state) => state.cancelBooking)
  const setDrawer = useOs((state) => state.setDrawer)
  const removeException = useOs((state) => state.removeException)

  const [filter, setFilter] = useState<Filter>('all')

  const canBook = can(role, 'bookings.manage')
  const canException = can(role, 'exceptions.manage')

  const scoped = useMemo(
    () =>
      scopedBookings(bookings, branch).sort(
        (a, b) =>
          a.branchId.localeCompare(b.branchId) ||
          a.time.localeCompare(b.time) ||
          a.id.localeCompare(b.id)
      ),
    [bookings, branch]
  )

  const queue = scoped.filter((booking) => QUEUE_STATUSES.includes(booking.status))
  const completed = scoped.filter((booking) => booking.status === 'completed')
  const cancelled = scoped.filter((booking) => booking.status === 'cancelled')
  const inChair = scoped.filter((booking) => booking.status === 'in-chair')
  const collected = completed.reduce((total, booking) => total + booking.price, 0)

  const rows =
    filter === 'all'
      ? scoped
      : filter === 'queue'
        ? queue
        : filter === 'completed'
          ? completed
          : cancelled

  const onAdvance = (booking: Booking) => {
    const next = advanceBooking(booking.id)
    if (!next) return
    toast.success(`${booking.customerName} → ${t(`status.${next}`)}`, {
      description: `${serviceName(services, booking.serviceId)} · ${staffName(staff, booking.staffId)} · ${booking.time}`,
    })
  }

  const onCancel = (booking: Booking) => {
    if (!cancelBooking(booking.id)) return
    toast.warning('Booking cancelled', {
      description: `${booking.customerName} · rule “Late cancellation fee” evaluated for notice < 4 h.`,
    })
  }

  const onRemoveException = (exception: AvailabilityException) => {
    removeException(exception.id)
    toast.success('Exception ended', {
      description: `${t(`exception.${exception.type}`)} · ${exceptionTargetLabel(exception, staff, services)}`,
    })
  }

  const stats = [
    { label: 'Live queue', value: formatNumber(queue.length), hint: 'pending → in chair' },
    { label: 'In chair now', value: formatNumber(inChair.length), hint: 'in service' },
    { label: 'Completed today', value: formatNumber(completed.length), hint: 'checked out' },
    { label: 'Collected today', value: formatDZD(collected), hint: 'completed only' },
  ]

  return (
    <>
      <PageHeader
        area="operations"
        actions={
          <>
            <Button
              variant="action"
              disabled={!canException}
              title={canException ? undefined : t('common.ownerPermission')}
              onClick={() => setDrawer({ kind: 'exception' })}
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              {t('common.addException')}
            </Button>
            <Button
              variant="action"
              disabled={!canBook}
              title={canBook ? undefined : t('common.ownerPermission')}
              onClick={() => setDrawer({ kind: 'booking' })}
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              {t('common.newBooking')}
            </Button>
          </>
        }
      />

      <section aria-label="Today at a glance" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} hint={stat.hint} />
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel
          title="Live bookings & queue"
          description={`${branch === 'all' ? t('common.allBranches') : branchName(branch)} · today’s schedule`}
          action={
            <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
              <TabsList variant="line">
                <TabsTrigger value="all">All {scoped.length}</TabsTrigger>
                <TabsTrigger value="queue">Queue {queue.length}</TabsTrigger>
                <TabsTrigger value="completed">Completed {completed.length}</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled {cancelled.length}</TabsTrigger>
              </TabsList>
            </Tabs>
          }
          className="min-w-0"
        >
          <div className="-mx-5 overflow-hidden px-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="ps-5 text-label-sm tracking-wide text-on-surface-secondary uppercase">
                    Time
                  </TableHead>
                  <TableHead className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                    Customer
                  </TableHead>
                  <TableHead className="hidden text-label-sm tracking-wide text-on-surface-secondary uppercase 2xl:table-cell">
                    Service
                  </TableHead>
                  <TableHead className="hidden text-label-sm tracking-wide text-on-surface-secondary uppercase md:table-cell">
                    Specialist
                  </TableHead>
                  <TableHead className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                    Status
                  </TableHead>
                  <TableHead className="pe-5 text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((booking) => {
                  const flow = BOOKING_FLOW[booking.status]
                  const isLive = QUEUE_STATUSES.includes(booking.status)
                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="ps-5 font-mono text-label-lg text-on-surface tabular-nums">
                        {booking.time}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={avatarDataUri(booking.customerName)}
                            alt=""
                            className="size-8 shrink-0 rounded-full"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-label text-label-lg text-on-surface">
                              {booking.customerName}
                            </p>
                            <p className="truncate text-body-sm text-on-surface-secondary">
                              {branchName(booking.branchId)} · {formatDZD(booking.price)}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden 2xl:table-cell">
                        <p className="text-body-md text-on-surface">
                          {serviceName(services, booking.serviceId)}
                        </p>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <p className="text-body-sm text-on-surface-secondary">
                          {staffName(staff, booking.staffId)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <StatusPill
                          tone={BOOKING_TONE[booking.status]}
                          label={t(`status.${booking.status}`)}
                        />
                      </TableCell>
                      <TableCell className="pe-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {flow && isLive && canBook ? (
                            <Button variant="outline" size="xs" onClick={() => onAdvance(booking)}>
                              {flow}
                            </Button>
                          ) : null}
                          {isLive && canBook ? (
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label={`Cancel booking for ${booking.customerName}`}
                              onClick={() => onCancel(booking)}
                            >
                              <X size={14} aria-hidden="true" />
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Panel>

        <Panel
          title={t('common.exceptionEngine')}
          description="Non-destructive overrides — weekly hours stay intact."
          action={<StatusPill tone="warning" label={t('common.activeCount', { count: exceptions.length })} />}
        >
          <ul className="flex flex-col gap-3">
            {exceptions.map((exception) => {
              const affected = countAffectedBookings(exception, bookings)
              return (
                <li
                  key={exception.id}
                  className="flex flex-col gap-2.5 rounded-2xl border border-outline-subtle bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <StatusPill
                        tone={EXCEPTION_TONE[exception.type]}
                        label={t(`exception.${exception.type}`)}
                      />
                      <p className="truncate font-label text-label-lg text-on-surface">
                        {exceptionTargetLabel(exception, staff, services)}
                      </p>
                    </div>
                    <Button
                      variant="rose"
                      size="icon-sm"
                      aria-label={`End exception: ${t(`exception.${exception.type}`)}`}
                      disabled={!canException}
                      title={canException ? undefined : t('common.ownerPermission')}
                      onClick={() => onRemoveException(exception)}
                    >
                      <Trash size={16} aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-on-surface-secondary">
                    <span className="flex items-center gap-1.5">
                      <CalendarBlank size={14} aria-hidden="true" />
                      {formatDateRange(exception.fromDate, exception.toDate, lang)}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono tabular-nums">
                      <Clock size={14} aria-hidden="true" />
                      {exception.allDay
                        ? 'All day'
                        : `${exception.startTime} – ${exception.endTime}`}
                    </span>
                  </div>
                  {exception.note ? (
                    <p className="text-body-sm text-on-surface-secondary">{exception.note}</p>
                  ) : null}
                  {affected > 0 ? (
                    <StatusPill
                      tone="warning"
                      label={`${affected} live ${affected === 1 ? 'booking' : 'bookings'} affected`}
                      className="w-fit"
                    />
                  ) : null}
                </li>
              )
            })}
          </ul>
          <Button
            variant="action"
            className="w-full"
            disabled={!canException}
            title={canException ? undefined : t('common.ownerPermission')}
            onClick={() => setDrawer({ kind: 'exception' })}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t('common.addException')}
          </Button>
        </Panel>
      </div>
    </>
  )
}
