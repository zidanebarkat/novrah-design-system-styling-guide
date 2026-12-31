'use client'

import dynamic from 'next/dynamic'
import { CalendarCheck, Lock, TrendUp } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { AnimatedTooltip } from '@/components/ui/animated-tooltip'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Progress } from '@/components/ui/progress'
import { REVENUE_SERIES, RANGE_DELTA } from '@/lib/os/data'
import { avatarDataUri, formatDZD, formatNumber } from '@/lib/os/format'
import {
  BOOKING_FLOW,
  averageUtilization,
  branchName,
  branchShare,
  scopedBookings,
  scopedStaff,
  serviceName,
  staffName,
  totalBookings,
  totalRevenue,
  trendFor,
} from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { Booking, CustomerTier, WidgetType } from '@/lib/os/types'
import { BOOKING_TONE, StatusPill } from './status-pill'
import { NumberTicker } from './number-ticker'

const UPCOMING_STATUSES: Booking['status'][] = ['pending', 'confirmed', 'checked-in']

// Recharts is a large client library, so each chart ships in its own deferred chunk.
const sparkFallback = () => (
  <div className="h-[132px] w-full rounded-control bg-surface-tertiary/60" aria-hidden="true" />
)
const RevenueSparkChart = dynamic(() => import('./charts').then((mod) => mod.RevenueSparkChart), {
  ssr: false,
  loading: sparkFallback,
})
const BookingsSparkChart = dynamic(() => import('./charts').then((mod) => mod.BookingsSparkChart), {
  ssr: false,
  loading: sparkFallback,
})

export function LockedWidgetBody() {
  const t = useT()
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-outline bg-surface/60 p-6 text-center">
      <span className="grid size-11 place-items-center rounded-full border border-outline-subtle bg-surface-tertiary text-on-surface-secondary">
        <Lock size={18} weight="duotone" aria-hidden="true" />
      </span>
      <p className="font-label text-label-lg text-on-surface">{t('common.ownerPermission')}</p>
      <p className="max-w-xs text-body-sm text-on-surface-secondary">
        This widget is gated by backend role permissions. Switch the role to Owner to preview it.
      </p>
    </div>
  )
}

export function WidgetBody({ type }: { type: WidgetType }) {
  if (type === 'revenue') return <RevenueWidget />
  if (type === 'bookings') return <BookingsWidget />
  if (type === 'upcoming') return <UpcomingWidget />
  if (type === 'utilization') return <UtilizationWidget />
  if (type === 'branches') return <BranchesWidget />
  return <CustomersWidget />
}

function RevenueWidget() {
  const branch = useOs((state) => state.branch)
  const range = useOs((state) => state.range)
  const series = trendFor(branch, range)
  const total = totalRevenue(branch, range)
  const delta = RANGE_DELTA[range]
  const data = series.map((point) => ({ label: point.label, revenue: point.revenue }))

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="font-mono text-display leading-none tracking-tight text-on-surface">
          <NumberTicker value={total} suffix=" DZD" />
        </p>
        <StatusPill
          tone="success"
          label={
            <span className="flex items-center gap-1">
              <TrendUp size={12} weight="bold" aria-hidden="true" />+{delta.toFixed(1)}%
            </span>
          }
        />
      </div>
      <RevenueSparkChart data={data} />
      <p className="text-body-sm text-on-surface-secondary">
        {formatDZD(total)} across {branch === 'all' ? 'both branches' : branchName(branch)} · vs previous period
      </p>
    </div>
  )
}

function BookingsWidget() {
  const branch = useOs((state) => state.branch)
  const range = useOs((state) => state.range)
  const bookings = useOs((state) => state.bookings)
  const total = totalBookings(branch, range)
  const data = trendFor(branch, range).map((point) => ({
    label: point.label,
    bookings: point.bookings,
  }))
  const today = scopedBookings(bookings, branch)
  const inQueue = today.filter((booking) =>
    ['pending', 'confirmed', 'checked-in', 'in-chair'].includes(booking.status)
  ).length
  const completed = today.filter((booking) => booking.status === 'completed').length

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="font-mono text-display leading-none tracking-tight text-on-surface">
          <NumberTicker value={total} />
        </p>
        <span className="text-body-sm text-on-surface-secondary">
          {bookings.length > 0 ? `${formatNumber(total)} appointments` : ''}
        </span>
      </div>
      <BookingsSparkChart data={data} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-on-surface-secondary">
        <span>
          In queue now: <span className="font-mono text-on-surface tabular-nums">{inQueue}</span>
        </span>
        <span>
          Completed today: <span className="font-mono text-on-surface tabular-nums">{completed}</span>
        </span>
      </div>
    </div>
  )
}

function UpcomingWidget() {
  const t = useT()
  const branch = useOs((state) => state.branch)
  const bookings = useOs((state) => state.bookings)
  const services = useOs((state) => state.services)
  const staff = useOs((state) => state.staff)
  const advanceBooking = useOs((state) => state.advanceBooking)
  const role = useOs((state) => state.role)

  const upcoming = scopedBookings(bookings, branch)
    .filter((booking) => UPCOMING_STATUSES.includes(booking.status))
    .sort(
      (a, b) =>
        a.time.localeCompare(b.time) ||
        a.branchId.localeCompare(b.branchId) ||
        a.id.localeCompare(b.id)
    )
    .slice(0, 5)

  const team = scopedStaff(staff, branch).map((member, index) => ({
    id: index + 1,
    name: member.name,
    designation: `${member.title} · ${member.chair}`,
    image: avatarDataUri(member.name, member.color),
  }))

  const onAdvance = (booking: Booking) => {
    const next = advanceBooking(booking.id)
    if (!next) return
    toast.success(`${booking.customerName} → ${t(`status.${next}`)}`, {
      description: `${serviceName(services, booking.serviceId)} · ${branchName(booking.branchId)} · ${booking.time}`,
    })
  }

  if (upcoming.length === 0) {
    return (
      <Empty className="flex-1 border border-dashed border-outline-subtle p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarCheck aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Nothing else today</EmptyTitle>
          <EmptyDescription>Every appointment for this scope has been wrapped up.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body-sm text-on-surface-secondary">
          Next {upcoming.length} appointments ·{' '}
          {branch === 'all' ? 'all branches' : branchName(branch)}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-label-sm text-on-surface-secondary">Team on shift</span>
          <AnimatedTooltip items={team} />
        </div>
      </div>
      <ul className="flex flex-col divide-y divide-outline-subtle">
        {upcoming.map((booking) => {
          const flowLabel = BOOKING_FLOW[booking.status]
          const member = staff.find((item) => item.id === booking.staffId)
          return (
            <li
              key={booking.id}
              className="flex flex-wrap items-center gap-3 rounded-xl px-2 py-3 transition-colors first:-mx-2 first:pt-1 last:-mx-2 last:pb-1 hover:bg-surface-tertiary/50"
            >
              <span className="inline-flex h-8 w-[52px] shrink-0 items-center justify-center rounded-lg border border-outline-subtle bg-surface-tertiary/60 font-mono text-[12px] text-on-surface tabular-nums">
                {booking.time}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarDataUri(booking.customerName)}
                alt=""
                className="size-9 shrink-0 rounded-full ring-2 ring-surface-secondary"
              />
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-label text-label-lg text-on-surface">
                  {booking.customerName}
                </p>
                <p className="truncate text-body-sm text-on-surface-secondary">
                  {serviceName(services, booking.serviceId)} · {staffName(staff, booking.staffId)} ·{' '}
                  {formatDZD(booking.price)}
                </p>
              </div>
              <StatusPill
                tone={BOOKING_TONE[booking.status]}
                label={t(`status.${booking.status}`)}
              />
              {flowLabel && role !== 'employee' ? (
                <Button variant="outline" size="xs" onClick={() => onAdvance(booking)}>
                  {flowLabel}
                </Button>
              ) : null}
              <span className="sr-only">
                {member ? `${member.name}, ${booking.status}` : booking.status}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function UtilizationWidget() {
  const branch = useOs((state) => state.branch)
  const staff = useOs((state) => state.staff)
  const scoped = [...scopedStaff(staff, branch)].sort((a, b) => b.utilization - a.utilization)
  const average = averageUtilization(staff, branch)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-end justify-between gap-2">
        <p className="font-mono text-display leading-none tracking-tight text-on-surface">
          <NumberTicker value={average} suffix="%" />
        </p>
        <span className="text-body-sm text-on-surface-secondary">average utilisation</span>
      </div>
      <ul className="flex flex-1 flex-col gap-3.5">
        {scoped.map((member) => (
          <li key={member.id} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarDataUri(member.name, member.color)}
                alt=""
                className="size-9 shrink-0 rounded-full ring-2 ring-surface-tertiary"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-label text-label-lg text-on-surface">{member.name}</p>
                <p className="truncate text-body-sm text-on-surface-secondary">
                  {member.title} · {member.chair}
                </p>
              </div>
              <span className="font-mono text-label-lg text-on-surface tabular-nums">
                {member.utilization}%
              </span>
            </div>
            <Progress
              value={member.utilization}
              className="gap-0"
              aria-label={`${member.name} utilisation`}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

function BranchesWidget() {
  const branch = useOs((state) => state.branch)
  const range = useOs((state) => state.range)
  const share = branchShare(branch, range)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-body-sm text-on-surface-secondary">
        Revenue contribution · {share.length === 1 ? 'single-branch scope' : 'shared between branches'}
      </p>
      <ul className="flex flex-1 flex-col gap-4">
        {share.map((item) => {
          const bookings = REVENUE_SERIES[item.id][range].reduce(
            (sum, point) => sum + point.bookings,
            0
          )
          return (
            <li key={item.id} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-label text-label-lg text-on-surface">{item.name}</span>
                <span className="font-mono text-label-lg text-on-surface tabular-nums">
                  {formatDZD(item.revenue)}
                </span>
              </div>
              <Progress value={item.share} className="gap-0" aria-label={`${item.name} revenue share`} />
              <div className="flex items-center justify-between text-body-sm text-on-surface-secondary">
                <span>{formatNumber(bookings)} bookings</span>
                <span className="font-mono tabular-nums">{item.share.toFixed(1)}%</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const TIERS: CustomerTier[] = ['VIP', 'Regular', 'New']

function tierTone(tier: CustomerTier) {
  if (tier === 'VIP') return 'royal' as const
  if (tier === 'Regular') return 'neutral' as const
  return 'success' as const
}

function CustomersWidget() {
  const customers = useOs((state) => state.customers)
  const returning = customers.filter((customer) => customer.visits > 1).length
  const rate = customers.length > 0 ? Math.round((returning / customers.length) * 100) : 0
  const top = [...customers].sort((a, b) => b.totalSpend - a.totalSpend).slice(0, 3)

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-display leading-none tracking-tight text-on-surface">
          <NumberTicker value={rate} suffix="%" />
        </p>
        <p className="font-label text-label-lg text-on-surface">Returning customers</p>
        <p className="text-body-sm text-on-surface-secondary">
          {returning} of {customers.length} customers booked more than once.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <p className="font-label text-label-lg text-on-surface">Loyalty mix</p>
        <ul className="flex flex-col gap-3">
          {TIERS.map((tier) => {
            const count = customers.filter((customer) => customer.tier === tier).length
            return (
              <li key={tier} className="flex items-center gap-3">
                <StatusPill tone={tierTone(tier)} label={tier} className="w-16 justify-center" />
                <Progress
                  value={customers.length ? (count / customers.length) * 100 : 0}
                  className="flex-1 gap-0"
                  aria-label={`${tier} customers`}
                />
                <span className="w-5 text-end font-mono text-label-lg text-on-surface tabular-nums">
                  {count}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <p className="font-label text-label-lg text-on-surface">Top accounts</p>
        <ul className="flex flex-col gap-3">
          {top.map((customer) => (
            <li key={customer.id} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarDataUri(customer.name)}
                alt=""
                className="size-8 shrink-0 rounded-full"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-label text-label-lg text-on-surface">{customer.name}</p>
                <p className="text-body-sm text-on-surface-secondary">
                  {customer.visits} visits · {customer.tier}
                </p>
              </div>
              <span className="font-mono text-label-sm text-on-surface tabular-nums">
                {formatDZD(customer.totalSpend)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
