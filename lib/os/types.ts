export type Role = 'owner' | 'manager' | 'employee'
export type Lang = 'en' | 'fr' | 'ar'
export type Theme = 'dark' | 'light'
export type Density = 'comfortable' | 'compact'
export type Range = 'today' | 'week' | 'month'
export type BranchId = 'setif' | 'algiers'
export type BranchFilter = 'all' | BranchId

export type WidgetSize = 'S' | 'M' | 'L'
export type WidgetType =
  | 'revenue'
  | 'bookings'
  | 'upcoming'
  | 'utilization'
  | 'branches'
  | 'customers'
export type Preset = 'owner' | 'ops' | 'minimal' | 'custom'
export type Columns = 1 | 2 | 3

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked-in'
  | 'in-chair'
  | 'completed'
  | 'cancelled'

export type ExceptionType =
  | 'closure'
  | 'opening-hours'
  | 'staff-absence'
  | 'booking-block'
  | 'price-override'
export type ExceptionScope = 'branch' | 'staff' | 'service'

export type CustomerTier = 'VIP' | 'Regular' | 'New'

export type Capability =
  | 'business.configure'
  | 'employees.manage'
  | 'bookings.manage'
  | 'billing.manage'
  | 'catalogue.manage'
  | 'exceptions.manage'

export interface Branch {
  id: BranchId
  name: string
  city: string
  address: string
  phone: string
}

export interface Service {
  id: string
  name: string
  category: string
  durationMin: number
  price: number
  branches: BranchId[]
  active: boolean
  imageUrl?: string
  description?: string
}

export interface Staff {
  id: string
  name: string
  title: string
  branchId: BranchId
  utilization: number
  rating: number
  chair: string
  color: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  tier: CustomerTier
  visits: number
  totalSpend: number
  lastVisit: string
}

export interface Booking {
  id: string
  time: string
  customerName: string
  serviceId: string
  staffId: string
  branchId: BranchId
  status: BookingStatus
  price: number
  date: string
}

export interface AvailabilityException {
  id: string
  type: ExceptionType
  scope: ExceptionScope
  targetId: string
  branchId: BranchId | 'all'
  fromDate: string
  toDate: string
  allDay: boolean
  startTime: string
  endTime: string
  note: string
}

export interface Widget {
  id: string
  type: WidgetType
  size: WidgetSize
  visible: boolean
}

export interface BusinessRule {
  id: string
  name: string
  when: string
  condition: string
  then: string
  active: boolean
  hits: number
}

export interface AuditEntry {
  id: string
  actor: string
  action: string
  target: string
  time: string
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  unread: boolean
  tone: 'success' | 'warning' | 'royal'
}

export interface TrendPoint {
  label: string
  revenue: number
  bookings: number
}

export interface SetupData {
  name: string
  category: string
  structure: 'single' | 'multi'
  city: string
  address: string
  timezone: string
  currency: string
  ruleCancellationFee: boolean
  ruleDeposit: boolean
  ruleWalkIns: boolean
  ruleOnlineBooking: boolean
}

export type DrawerState =
  | { kind: 'exception' }
  | { kind: 'booking' }
  | { kind: 'service'; serviceId?: string }
  | null

export interface NewBookingInput {
  customerName: string
  serviceId: string
  staffId: string
  branchId: BranchId
  date: string
  time: string
}

export interface NewExceptionInput {
  type: ExceptionType
  scope: ExceptionScope
  targetId: string
  branchId: BranchId | 'all'
  fromDate: string
  toDate: string
  allDay: boolean
  startTime: string
  endTime: string
  note: string
}
