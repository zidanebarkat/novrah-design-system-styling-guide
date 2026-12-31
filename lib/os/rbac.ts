import type { Capability, Role, WidgetType } from './types'

const CAPABILITIES: Record<Role, Record<Capability, boolean>> = {
  owner: {
    'business.configure': true,
    'employees.manage': true,
    'bookings.manage': true,
    'billing.manage': true,
    'catalogue.manage': true,
    'exceptions.manage': true,
  },
  manager: {
    'business.configure': true,
    'employees.manage': true,
    'bookings.manage': true,
    'billing.manage': false,
    'catalogue.manage': true,
    'exceptions.manage': true,
  },
  employee: {
    'business.configure': false,
    'employees.manage': false,
    'bookings.manage': true,
    'billing.manage': false,
    'catalogue.manage': false,
    'exceptions.manage': false,
  },
}

export function can(role: Role, capability: Capability): boolean {
  return CAPABILITIES[role][capability]
}

/** Capabilities that are only partially available to a role. */
export function isLimited(role: Role, capability: Capability): boolean {
  return role === 'manager' && capability === 'business.configure'
}

const OWNER_ONLY_WIDGETS: WidgetType[] = ['branches']
const EMPLOYEE_LOCKED_WIDGETS: WidgetType[] = ['branches', 'customers']

export function isWidgetLocked(type: WidgetType, role: Role): boolean {
  if (role === 'owner') return false
  if (OWNER_ONLY_WIDGETS.includes(type)) return true
  if (role === 'employee' && EMPLOYEE_LOCKED_WIDGETS.includes(type)) return true
  return false
}

export const ROLE_SCOPE_HINT: Record<Role, string> = {
  owner: 'Full access · every branch & module',
  manager: 'Branch scope · no billing access',
  employee: 'Assigned bookings only',
}

export const ROLE_CAPABILITY_MATRIX: {
  capability: string
  owner: 'yes' | 'limited' | 'no'
  manager: 'yes' | 'limited' | 'no'
  employee: 'yes' | 'limited' | 'no'
}[] = [
  { capability: 'Business configuration', owner: 'yes', manager: 'limited', employee: 'no' },
  { capability: 'Manage employees', owner: 'yes', manager: 'limited', employee: 'no' },
  { capability: 'Manage bookings', owner: 'yes', manager: 'yes', employee: 'limited' },
  { capability: 'Subscriptions & billing', owner: 'yes', manager: 'no', employee: 'no' },
  { capability: 'Catalogue & pricing', owner: 'yes', manager: 'yes', employee: 'no' },
  { capability: 'Availability exceptions', owner: 'yes', manager: 'yes', employee: 'no' },
  { capability: 'Financial margin reports', owner: 'yes', manager: 'no', employee: 'no' },
]
