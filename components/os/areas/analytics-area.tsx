'use client'

import dynamic from 'next/dynamic'
import { useMemo } from 'react'
import { Lock } from '@phosphor-icons/react'
import { Progress } from '@/components/ui/progress'
import { RANGE_DELTA, SERVICE_REVENUE } from '@/lib/os/data'
import { avatarDataUri, formatDZD, formatNumber } from '@/lib/os/format'
import { can } from '@/lib/os/rbac'
import {
  averageTicket,
  averageUtilization,
  branchName,
  branchShare,
  scopedStaff,
  totalBookings,
  totalRevenue,
  trendFor,
} from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { BranchId, Range } from '@/lib/os/types'
import { NumberTicker } from '../number-ticker'
import { PageHeader } from '../page-header'
import { Panel } from '../panel'
import { Segmented } from '../segmented'
import { StatCard } from '../stat-card'
import { StatusPill } from '../status-pill'

const MARGIN_RATE = 38.4

const RevenueTrendChart = dynamic(() => import('../charts').then((mod) => mod.RevenueTrendChart), {
  ssr: false,
  loading: () => (
    <div
      className="h-[280px] w-full rounded-control bg-surface-tertiary/60"
      aria-hidden="true"
    />
  ),
})
const ServiceBarChart = dynamic(() => import('../charts').then((mod) => mod.ServiceBarChart), {
  ssr: false,
  loading: () => (
    <div
      className="h-[300px] w-full rounded-control bg-surface-tertiary/60"
      aria-hidden="true"
    />
  ),
})

export function AnalyticsArea() {
  const t = useT()
  const role = useOs((state) => state.role)
  const branch = useOs((state) => state.branch)
  const range = useOs((state) => state.range)
  const setRange = useOs((state) => state.setRange)
  const staff = useOs((state) => state.staff)

  const canFinance = can(role, 'billing.manage')

  const revenue = totalRevenue(branch, range)
  const bookings = totalBookings(branch, range)
  const ticket = averageTicket(branch, range)
  const utilisation = averageUtilization(staff, branch)
  const delta = RANGE_DELTA[range]
  const share = branchShare(branch, range)
  const scoped = [...scopedStaff(staff, branch)].sort((a, b) => b.utilization - a.utilization)
  const series = trendFor(branch, range)

  const days = range === 'today' ? 1 : range === 'week' ? 7 : 28
  const velocity = Math.round((bookings / days) * 10) / 10
  const capacity = Math.max(10, scoped.length * 6)
  const peak = series.reduce(
    (best, point) => (point.bookings > best.bookings ? point : best),
    series[0] ?? { label: '—', revenue: 0, bookings: 0 }
  )
  const headroom = Math.max(0, Math.round(((capacity - velocity) / capacity) * 100))

  const attribution = useMemo(() => {
    const ids: BranchId[] = branch === 'all' ? ['setif', 'algiers'] : [branch]
    const merged = new Map<string, number>()
    for (const id of ids) {
      for (const item of SERVICE_REVENUE[id]) {
        merged.set(item.name, (merged.get(item.name) ?? 0) + item.revenue)
      }
    }
    const monthTotal = totalRevenue(branch, 'month') || 1
    const factor = totalRevenue(branch, range) / monthTotal
    return [...merged.entries()]
      .map(([name, amount]) => ({ name, revenue: Math.round(amount * factor) }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)
  }, [branch, range])

  const topLevers = attribution.slice(0, 3).map((item) => item.name)

  const rangeOptions: { value: Range; label: string }[] = [
    { value: 'today', label: t('common.today') },
    { value: 'week', label: t('common.week') },
    { value: 'month', label: t('common.month') },
  ]

  return (
    <>
      <PageHeader
        area="analytics"
        actions={
          <Segmented
            ariaLabel={t('common.range')}
            value={range}
            onChange={(value) => setRange(value as Range)}
            options={rangeOptions}
          />
        }
      />

      <section className="surface-panel rounded-sheet p-6 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:p-8">
        <div className="flex flex-col gap-2.5">
          <p className="font-mono text-eyebrow text-on-surface-secondary uppercase">
            <span className="text-gold">Signal</span>
            <span aria-hidden="true" className="mx-2 text-outline-strong">/</span>
            {branch === 'all' ? t('common.allBranches') : branchName(branch)}
          </p>
          <p className="font-display text-headline-md text-balance text-on-surface">
            The strongest lever this period is{' '}
            <span className="text-novrah-blue">{topLevers[0] ?? 'Signature Fade'}</span>
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 lg:mt-0">
          <StatusPill tone="success" label={`+${delta.toFixed(1)}% vs previous`} />
          <StatusPill tone="neutral" label={`${formatNumber(bookings)} bookings`} />
        </div>
      </section>

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={<NumberTicker value={revenue} suffix=" DZD" />}
          hint={`${t(`common.${range}`)} · both channels`}
        />
        <StatCard
          label="Average ticket"
          value={<NumberTicker value={ticket} suffix=" DZD" />}
          hint="revenue ÷ bookings"
        />
        <StatCard
          label="Bookings"
          value={<NumberTicker value={bookings} />}
          hint="confirmed demand"
        />
        <StatCard
          label="Avg utilisation"
          value={<NumberTicker value={utilisation} suffix="%" />}
          hint={`across ${scoped.length} specialists`}
        />
      </section>

      <div className="grid grid-cols-12 gap-5">
        <Panel
          title="Operating speed"
          description="Booking velocity against specialist chair capacity"
          className="relative col-span-12 overflow-hidden xl:col-span-5"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full max-w-[232px] flex-col gap-3">
              <span className="font-mono text-[40px] leading-none font-medium tracking-tight text-on-surface tabular-nums">
                {velocity.toFixed(1)}
              </span>
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-on-surface">bookings / day</span>
                <Progress
                  value={Math.min(100, (velocity / capacity) * 100)}
                  className="gap-0"
                  aria-label="Booking velocity against chair capacity"
                />
                <span className="text-body-sm text-on-surface-secondary">
                  {capacity} chair slots available per day
                </span>
              </div>
            </div>
            <dl className="flex w-full flex-col gap-4 sm:w-auto sm:min-w-[180px]">
              <div>
                <dt className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                  Peak {range === 'today' ? 'slot' : range === 'week' ? 'day' : 'week'}
                </dt>
                <dd className="mt-0.5 font-mono text-headline-md text-on-surface tabular-nums">
                  {peak.bookings}
                  <span className="ms-2 font-sans text-body-sm text-on-surface-secondary">
                    {peak.label}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                  Capacity headroom
                </dt>
                <dd className="mt-0.5 font-mono text-headline-md text-on-surface tabular-nums">
                  {headroom}%
                </dd>
              </div>
              <div>
                <dt className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                  Average ticket
                </dt>
                <dd className="mt-0.5 font-mono text-label-lg text-on-surface tabular-nums">
                  {formatDZD(ticket)}
                </dd>
              </div>
            </dl>
          </div>
        </Panel>

        <Panel
          title="Revenue trend"
          description={`${formatDZD(revenue)} · ${t(`common.${range}`)}`}
          className="col-span-12 xl:col-span-7"
        >
          <RevenueTrendChart
            data={series.map((point) => ({ label: point.label, revenue: point.revenue }))}
          />
        </Panel>

        <Panel
          title="Branch share"
          description="Revenue contribution by branch"
          className="col-span-12 xl:col-span-4"
        >
          <ul className="flex flex-col gap-5">
            {share.map((item) => (
              <li key={item.id} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-label text-label-lg text-on-surface">{item.name}</span>
                  <span className="font-mono text-label-lg text-on-surface tabular-nums">
                    {formatDZD(item.revenue)}
                  </span>
                </div>
                <Progress
                  value={item.share}
                  className="gap-0"
                  aria-label={`${item.name} revenue share`}
                />
                <span className="text-body-sm text-on-surface-secondary">
                  {item.share.toFixed(1)}% of scoped revenue
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-2 border-t border-outline-subtle pt-4">
            <div className="flex items-center justify-between text-body-sm text-on-surface-secondary">
              <span>Bookings</span>
              <span className="font-mono text-on-surface tabular-nums">{formatNumber(bookings)}</span>
            </div>
            <div className="flex items-center justify-between text-body-sm text-on-surface-secondary">
              <span>Avg ticket</span>
              <span className="font-mono text-on-surface tabular-nums">{formatDZD(ticket)}</span>
            </div>
          </div>
        </Panel>

        <Panel
          title="Revenue by service"
          description="Top 8 services, attributed to the selected scope"
          className="col-span-12 xl:col-span-8"
        >
          <ServiceBarChart data={attribution} />
        </Panel>

        <Panel
          title="Specialist utilisation"
          description="Booked time vs. available hours"
          className="col-span-12 xl:col-span-5"
        >
          <ul className="flex flex-col gap-4">
            {scoped.map((member) => (
              <li key={member.id} className="flex flex-col gap-1.5">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarDataUri(member.name, member.color)}
                    alt=""
                    className="size-8 shrink-0 rounded-full"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-label text-label-lg text-on-surface">
                      {member.name}
                    </p>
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
        </Panel>

        <Panel
          title="Financial control"
          description="Margin health after chair costs, commissions and product usage"
          className="col-span-12 xl:col-span-7"
        >
        {canFinance ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5 rounded-2xl border border-outline-subtle bg-surface p-4">
              <span className="font-mono text-[10.5px] tracking-[0.14em] text-on-surface-tertiary uppercase">
                Gross margin
              </span>
              <span className="font-mono text-headline-md text-on-surface tabular-nums">
                {MARGIN_RATE.toFixed(1)}%
              </span>
              <Progress value={MARGIN_RATE} className="mt-1 gap-0" aria-label="Gross margin" />
            </div>
            <div className="flex flex-col gap-1.5 rounded-2xl border border-outline-subtle bg-surface p-4">
              <span className="font-mono text-[10.5px] tracking-[0.14em] text-on-surface-tertiary uppercase">
                Cost ratio
              </span>
              <span className="font-mono text-headline-md text-on-surface tabular-nums">
                {(100 - MARGIN_RATE).toFixed(1)}%
              </span>
              <span className="text-body-sm text-on-surface-secondary">
                chair rent · supplies · commission
              </span>
            </div>
            <div className="flex flex-col gap-1.5 rounded-2xl border border-outline-subtle bg-surface p-4">
              <span className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                Outstanding deposits
              </span>
              <span className="font-mono text-headline-md text-on-surface tabular-nums">
                {formatDZD(Math.round(revenue * 0.03))}
              </span>
              <span className="text-body-sm text-on-surface-secondary">
                held by high-value bookings
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-outline bg-surface p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-tertiary text-on-surface-secondary">
              <Lock size={18} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-label-lg text-on-surface">
                {t('common.ownerPermission')}
              </p>
              <p className="text-body-sm text-on-surface-secondary">
                Financial margin is restricted to the Owner role. The numbers stay read-only on the
                server for everyone else.
              </p>
            </div>
          </div>
        )}
        </Panel>
      </div>
    </>
  )
}
