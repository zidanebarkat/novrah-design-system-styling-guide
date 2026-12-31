import { BRANCHES, REVENUE_SERIES, WIDGET_DEFAULT_SIZE } from './data'
import type {
  AvailabilityException,
  Booking,
  BookingStatus,
  BranchFilter,
  BranchId,
  NewExceptionInput,
  Range,
  Service,
  Staff,
  TrendPoint,
  WidgetSize,
} from './types'

export function branchName(id: BranchId | 'all' | string): string {
  if (id === 'all') return 'All Branches'
  return BRANCHES.find((branch) => branch.id === id)?.name ?? id
}

export function scopedBookings(bookings: Booking[], branch: BranchFilter): Booking[] {
  if (branch === 'all') return bookings
  return bookings.filter((booking) => booking.branchId === branch)
}

export function trendFor(branch: BranchFilter, range: Range): TrendPoint[] {
  const branches: BranchId[] = branch === 'all' ? ['setif', 'algiers'] : [branch]
  const series = REVENUE_SERIES[branches[0]][range]
  return series.map((point, index) => ({
    label: point.label,
    revenue: branches.reduce((total, id) => total + REVENUE_SERIES[id][range][index].revenue, 0),
    bookings: branches.reduce((total, id) => total + REVENUE_SERIES[id][range][index].bookings, 0),
  }))
}

export function totalRevenue(branch: BranchFilter, range: Range): number {
  return trendFor(branch, range).reduce((total, point) => total + point.revenue, 0)
}

export function totalBookings(branch: BranchFilter, range: Range): number {
  return trendFor(branch, range).reduce((total, point) => total + point.bookings, 0)
}

export function averageTicket(branch: BranchFilter, range: Range): number {
  const bookings = totalBookings(branch, range)
  if (bookings === 0) return 0
  return Math.round(totalRevenue(branch, range) / bookings)
}

export function branchShare(branch: BranchFilter, range: Range): { id: BranchId; name: string; revenue: number; share: number }[] {
  const ids: BranchId[] = branch === 'all' ? ['setif', 'algiers'] : [branch]
  const revenues = ids.map((id) => ({
    id,
    name: branchName(id),
    revenue: REVENUE_SERIES[id][range].reduce((total, point) => total + point.revenue, 0),
  }))
  const sum = revenues.reduce((total, item) => total + item.revenue, 0) || 1
  return revenues.map((item) => ({ ...item, share: Math.round((item.revenue / sum) * 1000) / 10 }))
}

export function scopedStaff(staff: Staff[], branch: BranchFilter): Staff[] {
  if (branch === 'all') return staff
  return staff.filter((member) => member.branchId === branch)
}

export function averageUtilization(staff: Staff[], branch: BranchFilter): number {
  const scoped = scopedStaff(staff, branch)
  if (scoped.length === 0) return 0
  return Math.round(scoped.reduce((total, member) => total + member.utilization, 0) / scoped.length)
}

export function getService(services: Service[], id: string): Service | undefined {
  return services.find((service) => service.id === id)
}

export function getStaff(staff: Staff[], id: string): Staff | undefined {
  return staff.find((member) => member.id === id)
}

export function serviceName(services: Service[], id: string): string {
  return getService(services, id)?.name ?? 'Service'
}

export function staffName(staff: Staff[], id: string): string {
  return getStaff(staff, id)?.name ?? 'Unassigned'
}

const LIFECYCLE: BookingStatus[] = ['pending', 'confirmed', 'checked-in', 'in-chair', 'completed']

export function nextBookingStatus(status: BookingStatus): BookingStatus | null {
  if (status === 'completed' || status === 'cancelled') return null
  const index = LIFECYCLE.indexOf(status)
  return LIFECYCLE[index + 1] ?? null
}

export const BOOKING_FLOW: Record<BookingStatus, string | null> = {
  pending: 'Confirm',
  confirmed: 'Check in',
  'checked-in': 'Seat',
  'in-chair': 'Complete',
  completed: null,
  cancelled: null,
}

/** Counts live bookings that fall inside an exception's scope and date window. */
export function countAffectedBookings(
  draft: Pick<NewExceptionInput, 'scope' | 'targetId' | 'branchId' | 'fromDate' | 'toDate'>,
  bookings: Booking[]
): number {
  if (!draft.fromDate || !draft.toDate) return 0
  return bookings.filter((booking) => {
    if (booking.status === 'completed' || booking.status === 'cancelled') return false
    if (booking.date < draft.fromDate || booking.date > draft.toDate) return false
    if (draft.branchId !== 'all' && booking.branchId !== draft.branchId) return false
    if (draft.scope === 'branch') return booking.branchId === draft.targetId
    if (draft.scope === 'staff') return booking.staffId === draft.targetId
    return booking.serviceId === draft.targetId
  }).length
}

export function exceptionTargetLabel(
  exception: Pick<AvailabilityException, 'scope' | 'targetId'>,
  staff: Staff[],
  services: Service[]
): string {
  if (exception.scope === 'branch') return branchName(exception.targetId)
  if (exception.scope === 'staff') return staffName(staff, exception.targetId)
  return serviceName(services, exception.targetId)
}

export function widgetSpanClass(size: WidgetSize, columns: 1 | 2 | 3): string {
  if (columns === 1) return 'col-span-12'
  if (columns === 2) {
    return size === 'L' ? 'col-span-12' : 'col-span-12 md:col-span-6'
  }
  if (size === 'L') return 'col-span-12'
  if (size === 'M') return 'col-span-12 md:col-span-6 xl:col-span-6'
  return 'col-span-12 md:col-span-6 xl:col-span-4'
}

export function defaultWidgetSizeFor(type: keyof typeof WIDGET_DEFAULT_SIZE): WidgetSize {
  return WIDGET_DEFAULT_SIZE[type]
}

export function pct(value: number): string {
  return `${value.toFixed(1)}%`
}
