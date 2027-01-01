import { todayIso } from './format'
import type {
  AuditEntry,
  AvailabilityException,
  Booking,
  Branch,
  BranchId,
  BusinessRule,
  Customer,
  NotificationItem,
  Preset,
  Range,
  Service,
  SetupData,
  Staff,
  TrendPoint,
  Widget,
  WidgetSize,
  WidgetType,
} from './types'

export const BRANCHES: Branch[] = [
  {
    id: 'setif',
    name: 'Sétif',
    city: 'Sétif',
    address: '12 Boulevard de l’ALN, Sétif 19000',
    phone: '+213 36 84 12 40',
  },
  {
    id: 'algiers',
    name: 'Algiers',
    city: 'Algiers',
    address: '08 Rue des Frères Benhafid, Hydra, Algiers 16035',
    phone: '+213 23 48 60 18',
  },
]

export const BUSINESS_WORLDS = [
  { id: 'barber', name: 'Barber', hex: '#C18A55' },
  { id: 'beauty', name: 'Beauty', hex: '#D77E9A' },
  { id: 'nails', name: 'Nails', hex: '#E77F72' },
  { id: 'wellness', name: 'Wellness', hex: '#83A88D' },
  { id: 'spa', name: 'Spa', hex: '#66B9B1' },
  { id: 'fitness', name: 'Fitness', hex: '#C6F334' },
  { id: 'medical', name: 'Medical', hex: '#249FAD' },
  { id: 'rental', name: 'Rental', hex: '#D6A34C' },
  { id: 'shopping', name: 'Shopping', hex: '#9371D8' },
]

export const STAFF: Staff[] = [
  { id: 'yacine', name: 'Yacine Belkacem', title: 'Master Barber', branchId: 'setif', utilization: 92, rating: 4.9, chair: 'Chair 01', color: '#C18A55' },
  { id: 'sofiane', name: 'Sofiane Merabet', title: 'Senior Barber', branchId: 'setif', utilization: 84, rating: 4.8, chair: 'Chair 02', color: '#6030B5' },
  { id: 'karim', name: 'Karim Haddad', title: 'Master Barber', branchId: 'algiers', utilization: 88, rating: 4.8, chair: 'Chair 01', color: '#249FAD' },
  { id: 'amine', name: 'Amine Cherif', title: 'Barber', branchId: 'algiers', utilization: 71, rating: 4.6, chair: 'Chair 02', color: '#9371D8' },
  { id: 'lina', name: 'Lina Bouzid', title: 'Colour Specialist', branchId: 'algiers', utilization: 64, rating: 4.9, chair: 'Studio 03', color: '#D77E9A' },
]

export const SERVICES: Service[] = [
  {
    id: 'sig-fade',
    name: 'Signature Fade',
    category: 'Cuts',
    durationMin: 45,
    price: 2500,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/signature-fade.svg',
    description: 'Precision fade with sharp lines and a clean finish. Our signature barber cut.',
  },
  {
    id: 'beard-sculpt',
    name: 'Beard Sculpt',
    category: 'Beard',
    durationMin: 30,
    price: 1500,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/beard-sculpt.svg',
    description: 'Beard shaping and sculpting for a sharp, defined look.',
  },
  {
    id: 'hot-towel',
    name: 'Hot Towel Shave',
    category: 'Beard',
    durationMin: 40,
    price: 2200,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/hot-towel-shave.svg',
    description: 'Luxurious hot towel shave with a straight razor for the smoothest finish.',
  },
  {
    id: 'haircut-style',
    name: 'Haircut & Style',
    category: 'Cuts',
    durationMin: 45,
    price: 2800,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/haircut-style.svg',
    description: 'Full haircut with styling. Wash, cut, and finish included.',
  },
  {
    id: 'skin-fade',
    name: 'Skin Fade + Beard',
    category: 'Cuts',
    durationMin: 60,
    price: 3500,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/skin-fade.svg',
    description: 'Premium skin fade paired with a full beard trim and line-up.',
  },
  {
    id: 'beard-trim',
    name: 'Beard Trim',
    category: 'Beard',
    durationMin: 20,
    price: 1000,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/beard-trim.svg',
    description: 'Quick beard trim and edge clean-up for a tidy look.',
  },
  {
    id: 'kids-cut',
    name: 'Kids Cut',
    category: 'Kids',
    durationMin: 30,
    price: 1600,
    branches: ['setif', 'algiers'],
    active: true,
    imageUrl: '/images/services/kids-cut.svg',
    description: 'Gentle haircut for children. Fun, fast, and fuss-free.',
  },
  {
    id: 'scalp-ritual',
    name: 'Scalp Ritual',
    category: 'Rituals',
    durationMin: 50,
    price: 3200,
    branches: ['setif'],
    active: true,
    imageUrl: '/images/services/scalp-ritual.svg',
    description: 'Deep scalp treatment with massage and nourishing oils.',
  },
  {
    id: 'hair-color',
    name: 'Hair Colouring',
    category: 'Colouring',
    durationMin: 90,
    price: 6500,
    branches: ['algiers'],
    active: true,
    imageUrl: '/images/services/hair-colouring.svg',
    description: 'Professional hair colour with full coverage and shine.',
  },
  {
    id: 'keratin',
    name: 'Keratin Treatment',
    category: 'Rituals',
    durationMin: 120,
    price: 12000,
    branches: ['algiers'],
    active: true,
    imageUrl: '/images/services/keratin-treatment.svg',
    description: 'Smoothing keratin treatment for frizz-free, silky hair.',
  },
  {
    id: 'bridal-styling',
    name: 'Bridal Styling',
    category: 'Rituals',
    durationMin: 150,
    price: 18000,
    branches: ['algiers'],
    active: false,
    imageUrl: '/images/services/bridal-styling.svg',
    description: 'Complete bridal hair styling for your special day.',
  },
]

export const CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Amine Bensalah', phone: '+213 550 12 44 87', tier: 'VIP', visits: 34, totalSpend: 96400, lastVisit: 'Today' },
  { id: 'c2', name: 'Youssef Hamdi', phone: '+213 661 08 71 25', tier: 'VIP', visits: 27, totalSpend: 78900, lastVisit: 'Today' },
  { id: 'c3', name: 'Sofia Benali', phone: '+213 770 31 56 09', tier: 'VIP', visits: 22, totalSpend: 64200, lastVisit: 'Yesterday' },
  { id: 'c4', name: 'Karim Tazi', phone: '+213 553 90 12 63', tier: 'Regular', visits: 18, totalSpend: 42300, lastVisit: '2 days ago' },
  { id: 'c5', name: 'Mehdi Larbi', phone: '+213 699 45 22 10', tier: 'Regular', visits: 9, totalSpend: 21600, lastVisit: 'Last week' },
  { id: 'c6', name: 'Nassim Aït', phone: '+213 558 77 03 91', tier: 'New', visits: 2, totalSpend: 4100, lastVisit: 'Today' },
]

const TODAY = todayIso()

export const BOOKINGS: Booking[] = [
  { id: 'b1', time: '09:00', customerName: 'Amine Bensalah', serviceId: 'sig-fade', staffId: 'yacine', branchId: 'setif', status: 'completed', price: 2500, date: TODAY },
  { id: 'b2', time: '09:45', customerName: 'Karim Tazi', serviceId: 'beard-sculpt', staffId: 'sofiane', branchId: 'setif', status: 'completed', price: 1500, date: TODAY },
  { id: 'b3', time: '10:30', customerName: 'Rachid Mansouri', serviceId: 'hot-towel', staffId: 'yacine', branchId: 'setif', status: 'completed', price: 2200, date: TODAY },
  { id: 'b4', time: '11:15', customerName: 'Walid Saadi', serviceId: 'haircut-style', staffId: 'sofiane', branchId: 'setif', status: 'completed', price: 2800, date: TODAY },
  { id: 'b5', time: '12:00', customerName: 'Nassim Aït', serviceId: 'kids-cut', staffId: 'yacine', branchId: 'setif', status: 'cancelled', price: 1600, date: TODAY },
  { id: 'b6', time: '13:30', customerName: 'Youssef Hamdi', serviceId: 'sig-fade', staffId: 'sofiane', branchId: 'setif', status: 'completed', price: 2500, date: TODAY },
  { id: 'b7', time: '14:15', customerName: 'Mehdi Larbi', serviceId: 'scalp-ritual', staffId: 'yacine', branchId: 'setif', status: 'in-chair', price: 3200, date: TODAY },
  { id: 'b8', time: '15:00', customerName: 'Ibrahim Kaci', serviceId: 'skin-fade', staffId: 'sofiane', branchId: 'setif', status: 'checked-in', price: 3500, date: TODAY },
  { id: 'b9', time: '15:45', customerName: 'Anis Djebbar', serviceId: 'haircut-style', staffId: 'yacine', branchId: 'setif', status: 'confirmed', price: 2800, date: TODAY },
  { id: 'b10', time: '16:30', customerName: 'Sami Rahmani', serviceId: 'beard-sculpt', staffId: 'sofiane', branchId: 'setif', status: 'confirmed', price: 1500, date: TODAY },
  { id: 'b11', time: '17:15', customerName: 'Bilal Zerrouki', serviceId: 'sig-fade', staffId: 'yacine', branchId: 'setif', status: 'confirmed', price: 2500, date: TODAY },
  { id: 'b12', time: '18:00', customerName: 'Adel Ferhat', serviceId: 'hot-towel', staffId: 'sofiane', branchId: 'setif', status: 'pending', price: 2200, date: TODAY },
  { id: 'b13', time: '09:30', customerName: 'Nabil Aouad', serviceId: 'sig-fade', staffId: 'karim', branchId: 'algiers', status: 'completed', price: 2500, date: TODAY },
  { id: 'b14', time: '10:15', customerName: 'Reda Belhadj', serviceId: 'beard-sculpt', staffId: 'karim', branchId: 'algiers', status: 'completed', price: 1500, date: TODAY },
  { id: 'b15', time: '11:00', customerName: 'Hichem Cherfaoui', serviceId: 'haircut-style', staffId: 'amine', branchId: 'algiers', status: 'in-chair', price: 2800, date: TODAY },
  { id: 'b16', time: '12:30', customerName: 'Farid El Ouafi', serviceId: 'hot-towel', staffId: 'karim', branchId: 'algiers', status: 'checked-in', price: 2200, date: TODAY },
  { id: 'b17', time: '14:00', customerName: 'Zakaria Guerroumi', serviceId: 'skin-fade', staffId: 'amine', branchId: 'algiers', status: 'checked-in', price: 3500, date: TODAY },
  { id: 'b18', time: '15:00', customerName: 'Mourad Hamdi', serviceId: 'sig-fade', staffId: 'karim', branchId: 'algiers', status: 'confirmed', price: 2500, date: TODAY },
  { id: 'b19', time: '16:00', customerName: 'Salim Idrissi', serviceId: 'kids-cut', staffId: 'amine', branchId: 'algiers', status: 'confirmed', price: 1600, date: TODAY },
  { id: 'b20', time: '17:00', customerName: 'Omar Jazairi', serviceId: 'hair-color', staffId: 'lina', branchId: 'algiers', status: 'confirmed', price: 6500, date: TODAY },
  { id: 'b21', time: '18:15', customerName: 'Tarek Khelifi', serviceId: 'beard-sculpt', staffId: 'amine', branchId: 'algiers', status: 'pending', price: 1500, date: TODAY },
]

export const EXCEPTIONS: AvailabilityException[] = [
  {
    id: 'e1',
    type: 'closure',
    scope: 'branch',
    targetId: 'setif',
    branchId: 'setif',
    fromDate: todayIso(3),
    toDate: todayIso(3),
    allDay: true,
    startTime: '09:00',
    endTime: '20:00',
    note: 'Annual electrical inspection — branch closed for the day.',
  },
  {
    id: 'e2',
    type: 'staff-absence',
    scope: 'staff',
    targetId: 'amine',
    branchId: 'algiers',
    fromDate: TODAY,
    toDate: todayIso(1),
    allDay: true,
    startTime: '09:00',
    endTime: '19:00',
    note: 'Medical leave — reassign remaining appointments.',
  },
  {
    id: 'e3',
    type: 'opening-hours',
    scope: 'branch',
    targetId: 'algiers',
    branchId: 'algiers',
    fromDate: TODAY,
    toDate: todayIso(4),
    allDay: false,
    startTime: '10:00',
    endTime: '23:00',
    note: 'Year-end late closing — extended evening hours.',
  },
  {
    id: 'e4',
    type: 'price-override',
    scope: 'service',
    targetId: 'sig-fade',
    branchId: 'all',
    fromDate: TODAY,
    toDate: todayIso(6),
    allDay: true,
    startTime: '09:00',
    endTime: '20:00',
    note: 'Signature Fade at 2,200 DZD — year-end preview offer.',
  },
]

export const RULES: BusinessRule[] = [
  {
    id: 'r1',
    name: 'Late cancellation fee',
    when: 'Customer cancels booking',
    condition: 'Notice < 4 hours',
    then: 'Apply 25% late-cancellation fee',
    active: true,
    hits: 42,
  },
  {
    id: 'r2',
    name: 'High-value deposit',
    when: 'Booking created',
    condition: 'Total > 5,000 DZD',
    then: 'Require 30% deposit before confirmation',
    active: true,
    hits: 18,
  },
  {
    id: 'r3',
    name: 'VIP walk-in fast-track',
    when: 'Walk-in arrives',
    condition: 'Client tier = VIP',
    then: 'Notify Branch Manager & hold next slot',
    active: true,
    hits: 6,
  },
  {
    id: 'r4',
    name: 'Loyalty discount',
    when: 'Price override requested',
    condition: 'Client tier = VIP',
    then: 'Allow 10% loyalty discount',
    active: false,
    hits: 11,
  },
]

export const AUDIT: AuditEntry[] = [
  { id: 'a1', actor: 'Amine Cherif · Owner', action: 'Activated workspace', target: 'NOVRAH Studio · 2 branches', time: '2 hours ago' },
  { id: 'a2', actor: 'Yacine Belkacem · Manager', action: 'Updated service', target: 'Signature Fade — 2,500 DZD', time: 'Yesterday 18:42' },
  { id: 'a3', actor: 'System', action: 'Applied rule ×3', target: 'Late cancellation fee', time: 'Yesterday 16:08' },
  { id: 'a4', actor: 'Amine Cherif · Owner', action: 'Invited employee', target: 'Lina Bouzid — Colour Specialist', time: '2 days ago' },
  { id: 'a5', actor: 'Karim Haddad · Manager', action: 'Created exception', target: 'Staff absence — Amine Cherif', time: '2 days ago' },
]

export const NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', title: 'Deposit received', body: 'Hair Colouring · 6,500 DZD · Algiers', time: '15:42', unread: true, tone: 'success' },
  { id: 'n2', title: 'Exception active', body: 'Staff absence — Amine Cherif until tomorrow', time: '14:10', unread: true, tone: 'warning' },
  { id: 'n3', title: 'Rule triggered ×4', body: 'Late cancellation fee applied today', time: '12:05', unread: true, tone: 'royal' },
]

export const RANGE_DELTA: Record<Range, number> = {
  today: 12.4,
  week: 8.1,
  month: 14.6,
}

export const REVENUE_SERIES: Record<BranchId, Record<Range, TrendPoint[]>> = {
  setif: {
    today: [
      { label: '09:00', revenue: 18500, bookings: 1 },
      { label: '11:00', revenue: 27400, bookings: 2 },
      { label: '13:00', revenue: 33200, bookings: 2 },
      { label: '15:00', revenue: 29800, bookings: 2 },
      { label: '17:00', revenue: 42600, bookings: 2 },
      { label: '19:00', revenue: 38400, bookings: 2 },
    ],
    week: [
      { label: 'Mon', revenue: 118000, bookings: 9 },
      { label: 'Tue', revenue: 132000, bookings: 11 },
      { label: 'Wed', revenue: 145000, bookings: 13 },
      { label: 'Thu', revenue: 168000, bookings: 15 },
      { label: 'Fri', revenue: 205000, bookings: 18 },
      { label: 'Sat', revenue: 264000, bookings: 23 },
      { label: 'Sun', revenue: 97000, bookings: 9 },
    ],
    month: [
      { label: 'Week 1', revenue: 980000, bookings: 76 },
      { label: 'Week 2', revenue: 1050000, bookings: 88 },
      { label: 'Week 3', revenue: 1129000, bookings: 98 },
      { label: 'Week 4', revenue: 1240000, bookings: 105 },
    ],
  },
  algiers: {
    today: [
      { label: '09:00', revenue: 12000, bookings: 1 },
      { label: '11:00', revenue: 19800, bookings: 1 },
      { label: '13:00', revenue: 24500, bookings: 2 },
      { label: '15:00', revenue: 20000, bookings: 2 },
      { label: '17:00', revenue: 31400, bookings: 2 },
      { label: '19:00', revenue: 27900, bookings: 1 },
    ],
    week: [
      { label: 'Mon', revenue: 92000, bookings: 7 },
      { label: 'Tue', revenue: 104000, bookings: 8 },
      { label: 'Wed', revenue: 111000, bookings: 9 },
      { label: 'Thu', revenue: 128000, bookings: 11 },
      { label: 'Fri', revenue: 156000, bookings: 14 },
      { label: 'Sat', revenue: 189000, bookings: 16 },
      { label: 'Sun', revenue: 74000, bookings: 6 },
    ],
    month: [
      { label: 'Week 1', revenue: 760000, bookings: 52 },
      { label: 'Week 2', revenue: 810000, bookings: 60 },
      { label: 'Week 3', revenue: 854000, bookings: 71 },
      { label: 'Week 4', revenue: 920000, bookings: 79 },
    ],
  },
}

export const SERVICE_REVENUE: Record<BranchId, { name: string; revenue: number }[]> = {
  setif: [
    { name: 'Signature Fade', revenue: 1024000 },
    { name: 'Haircut & Style', revenue: 812000 },
    { name: 'Skin Fade + Beard', revenue: 742000 },
    { name: 'Hot Towel Shave', revenue: 528000 },
    { name: 'Scalp Ritual', revenue: 463000 },
    { name: 'Beard Sculpt', revenue: 418000 },
    { name: 'Kids Cut', revenue: 252000 },
    { name: 'Beard Trim', revenue: 160000 },
  ],
  algiers: [
    { name: 'Hair Colouring', revenue: 1180000 },
    { name: 'Keratin Treatment', revenue: 1020000 },
    { name: 'Signature Fade', revenue: 356000 },
    { name: 'Haircut & Style', revenue: 268000 },
    { name: 'Skin Fade + Beard', revenue: 173000 },
    { name: 'Hot Towel Shave', revenue: 142000 },
    { name: 'Beard Sculpt', revenue: 105000 },
    { name: 'Bridal Styling', revenue: 100000 },
  ],
}

export const API_HEALTH = {
  status: 'Operational',
  latencyMs: 42,
  api: 'Flask REST · v2.4',
  database: 'PostgreSQL 16.3',
  uptime: '99.98%',
  region: 'eu-west-3 · Paris',
  lastDeploy: '2 days ago',
}

export const SUBSCRIPTION = {
  plan: 'Growth',
  price: '9,900 DZD / month',
  seatsUsed: 5,
  seatsTotal: 12,
  renews: '31 Jan 2026',
  status: 'Active',
}

export const WEEK_HOURS = [
  { day: 'Monday', closed: false, open: '09:00', close: '20:00' },
  { day: 'Tuesday', closed: false, open: '09:00', close: '20:00' },
  { day: 'Wednesday', closed: false, open: '09:00', close: '20:00' },
  { day: 'Thursday', closed: false, open: '09:00', close: '21:00' },
  { day: 'Friday', closed: false, open: '14:00', close: '21:00' },
  { day: 'Saturday', closed: false, open: '09:00', close: '22:00' },
  { day: 'Sunday', closed: false, open: '10:00', close: '18:00' },
]

export const SETUP_DEFAULT: SetupData = {
  name: 'NOVRAH Studio',
  category: 'barber',
  structure: 'multi',
  city: 'Sétif',
  address: '12 Boulevard de l’ALN, Sétif 19000',
  timezone: 'Africa/Algiers (GMT+1)',
  currency: 'DZD — Algerian Dinar',
  ruleCancellationFee: true,
  ruleDeposit: true,
  ruleWalkIns: true,
  ruleOnlineBooking: false,
}

export const WIDGET_ORDER: WidgetType[] = [
  'revenue',
  'bookings',
  'upcoming',
  'utilization',
  'branches',
  'customers',
]

export const WIDGET_DEFAULT_SIZE: Record<WidgetType, WidgetSize> = {
  revenue: 'M',
  bookings: 'M',
  upcoming: 'L',
  utilization: 'M',
  branches: 'M',
  customers: 'L',
}

const PRESET_VISIBILITY: Record<Exclude<Preset, 'custom'>, WidgetType[]> = {
  owner: ['revenue', 'bookings', 'upcoming', 'utilization', 'branches', 'customers'],
  ops: ['bookings', 'upcoming', 'utilization'],
  minimal: ['bookings'],
}

export function buildWidgets(preset: Exclude<Preset, 'custom'> = 'owner'): Widget[] {
  const visible = PRESET_VISIBILITY[preset]
  return WIDGET_ORDER.map((type) => ({
    id: `w-${type}`,
    type,
    size: WIDGET_DEFAULT_SIZE[type],
    visible: visible.includes(type),
  }))
}
