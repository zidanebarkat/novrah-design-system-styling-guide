'use client'

import { useCallback } from 'react'
import { create } from 'zustand'
import {
  AUDIT,
  BOOKINGS,
  BUSINESS_WORLDS,
  CUSTOMERS,
  EXCEPTIONS,
  NOTIFICATIONS,
  RULES,
  SERVICES,
  SETUP_DEFAULT,
  STAFF,
  WIDGET_DEFAULT_SIZE,
  WIDGET_ORDER,
  buildWidgets,
} from './data'
import { translate } from './i18n'
import { can, isWidgetLocked } from './rbac'
import { getService, nextBookingStatus } from './selectors'
import type {
  AuditEntry,
  AvailabilityException,
  Booking,
  BookingStatus,
  BranchFilter,
  BusinessRule,
  Columns,
  Customer,
  Density,
  DrawerState,
  Lang,
  NewBookingInput,
  NewExceptionInput,
  NotificationItem,
  Preset,
  Range,
  Role,
  Service,
  SetupData,
  Staff,
  Theme,
  Widget,
  WidgetSize,
  WidgetType,
} from './types'

export const PREFS_KEY = 'novrah-prefs'

export interface PersistedPrefs {
  theme: Theme
  density: Density
  lang: Lang
  role: Role
  branch: BranchFilter
  range: Range
  widgets: Widget[]
  columns: Columns
  preset: Preset
  worldId: string
  activated: boolean
}

interface NewRuleInput {
  name: string
  when: string
  condition: string
  then: string
}

interface NewServiceInput {
  name: string
  category: string
  durationMin: number
  price: number
  branches: ('setif' | 'algiers')[]
}

export interface OsStore {
  lang: Lang
  theme: Theme
  density: Density
  role: Role
  branch: BranchFilter
  range: Range
  worldId: string

  widgets: Widget[]
  columns: Columns
  preset: Preset
  editMode: boolean

  bookings: Booking[]
  exceptions: AvailabilityException[]
  services: Service[]
  staff: Staff[]
  customers: Customer[]
  rules: BusinessRule[]
  audit: AuditEntry[]
  notifications: NotificationItem[]

  setupStep: number
  setup: SetupData
  activated: boolean

  drawer: DrawerState
  commandOpen: boolean
  mobileNavOpen: boolean
  prefsReady: boolean

  setLang: (lang: Lang) => void
  setTheme: (theme: Theme) => void
  setDensity: (density: Density) => void
  setRole: (role: Role) => void
  setBranch: (branch: BranchFilter) => void
  setRange: (range: Range) => void
  setWorldId: (worldId: string) => void

  setEditMode: (editMode: boolean) => void
  applyPreset: (preset: Exclude<Preset, 'custom'>) => void
  setColumns: (columns: Columns) => void
  moveWidget: (id: string, direction: -1 | 1) => void
  resizeWidget: (id: string, size: WidgetSize) => void
  toggleWidgetVisibility: (id: string) => void
  resetLayout: () => void

  addBooking: (input: NewBookingInput) => Booking | null
  advanceBooking: (id: string) => BookingStatus | null
  cancelBooking: (id: string) => boolean

  addException: (input: NewExceptionInput) => AvailabilityException | null
  removeException: (id: string) => void

  addService: (input: NewServiceInput) => Service | null
  updateService: (id: string, patch: Partial<Omit<Service, 'id'>>) => void
  setServicesActive: (ids: string[], active: boolean) => void
  assignServicesBranch: (ids: string[], branchId: 'setif' | 'algiers', enabled: boolean) => void
  importServices: (rows: NewServiceInput[]) => number

  addStaff: (input: { name: string; title: string; branchId: 'setif' | 'algiers' }) => Staff | null

  addRule: (input: NewRuleInput) => BusinessRule | null
  toggleRule: (id: string) => void
  removeRule: (id: string) => void

  setSetupStep: (step: number) => void
  updateSetup: (patch: Partial<SetupData>) => void
  activateWorkspace: () => void
  restartSetup: () => void

  setDrawer: (drawer: DrawerState) => void
  setCommandOpen: (open: boolean) => void
  setMobileNavOpen: (open: boolean) => void
  markNotificationsRead: () => void

  applyPrefs: (prefs: Partial<PersistedPrefs>) => void
  setPrefsReady: (ready: boolean) => void
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function sanitizeWidgets(input: unknown): Widget[] | null {
  if (!Array.isArray(input)) return null
  const seen = new Set<WidgetType>()
  const result: Widget[] = []
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Partial<Widget>
    if (!item.type || !WIDGET_ORDER.includes(item.type) || seen.has(item.type)) continue
    seen.add(item.type)
    result.push({
      id: `w-${item.type}`,
      type: item.type,
      size: item.size === 'S' || item.size === 'M' || item.size === 'L' ? item.size : WIDGET_DEFAULT_SIZE[item.type],
      visible: item.visible !== false,
    })
  }
  for (const type of WIDGET_ORDER) {
    if (!seen.has(type)) {
      result.push({ id: `w-${type}`, type, size: WIDGET_DEFAULT_SIZE[type], visible: false })
    }
  }
  return result
}

export function readPrefs(): Partial<PersistedPrefs> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    return raw ? (JSON.parse(raw) as Partial<PersistedPrefs>) : null
  } catch {
    return null
  }
}

export function writePrefs(prefs: PersistedPrefs): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // Storage can be unavailable in private browsing or sandboxed iframes.
  }
}

export function selectPrefs(state: OsStore): PersistedPrefs {
  return {
    theme: state.theme,
    density: state.density,
    lang: state.lang,
    role: state.role,
    branch: state.branch,
    range: state.range,
    widgets: state.widgets,
    columns: state.columns,
    preset: state.preset,
    worldId: state.worldId,
    activated: state.activated,
  }
}

export const useOs = create<OsStore>((set, get) => ({
  lang: 'en',
  theme: 'dark',
  density: 'comfortable',
  role: 'owner',
  branch: 'all',
  range: 'today',
  worldId: 'barber',

  widgets: buildWidgets('owner'),
  columns: 3,
  preset: 'owner',
  editMode: false,

  bookings: BOOKINGS,
  exceptions: EXCEPTIONS,
  services: SERVICES,
  staff: STAFF,
  customers: CUSTOMERS,
  rules: RULES,
  audit: AUDIT,
  notifications: NOTIFICATIONS,

  setupStep: 0,
  setup: SETUP_DEFAULT,
  activated: false,

  drawer: null,
  commandOpen: false,
  mobileNavOpen: false,
  prefsReady: false,

  setLang: (lang) => set({ lang }),
  setTheme: (theme) => set({ theme }),
  setDensity: (density) => set({ density }),
  setRole: (role) => set({ role }),
  setBranch: (branch) => set({ branch }),
  setRange: (range) => set({ range }),
  setWorldId: (worldId) => set({ worldId }),

  setEditMode: (editMode) => set({ editMode }),

  applyPreset: (preset) =>
    set({
      widgets: buildWidgets(preset),
      preset,
    }),

  setColumns: (columns) => set({ columns }),

  moveWidget: (id, direction) =>
    set((state) => {
      const visibleIndices = state.widgets
        .map((widget, index) => (widget.visible ? index : -1))
        .filter((index) => index >= 0)
      const position = visibleIndices.findIndex((index) => state.widgets[index].id === id)
      const target = position + direction
      if (position < 0 || target < 0 || target >= visibleIndices.length) return {}
      const widgets = [...state.widgets]
      const a = visibleIndices[position]
      const b = visibleIndices[target]
      ;[widgets[a], widgets[b]] = [widgets[b], widgets[a]]
      return { widgets, preset: 'custom' as Preset }
    }),

  resizeWidget: (id, size) =>
    set((state) => ({
      widgets: state.widgets.map((widget) => (widget.id === id ? { ...widget, size } : widget)),
      preset: 'custom' as Preset,
    })),

  toggleWidgetVisibility: (id) =>
    set((state) => {
      const widget = state.widgets.find((item) => item.id === id)
      if (!widget || isWidgetLocked(widget.type, state.role)) return {}
      return {
        widgets: state.widgets.map((item) =>
          item.id === id ? { ...item, visible: !item.visible } : item
        ),
        preset: 'custom' as Preset,
      }
    }),

  resetLayout: () =>
    set({
      widgets: buildWidgets('owner'),
      columns: 3,
      preset: 'owner',
      editMode: false,
    }),

  addBooking: (input) => {
    const state = get()
    if (!can(state.role, 'bookings.manage')) return null
    const service = getService(state.services, input.serviceId)
    const booking: Booking = {
      id: `b-${Date.now()}`,
      time: input.time,
      customerName: input.customerName,
      serviceId: input.serviceId,
      staffId: input.staffId,
      branchId: input.branchId,
      status: 'confirmed',
      price: service?.price ?? 0,
      date: input.date,
    }
    set({
      bookings: [...state.bookings, booking].sort(
        (a, b) =>
          a.branchId.localeCompare(b.branchId) ||
          a.time.localeCompare(b.time) ||
          a.id.localeCompare(b.id)
      ),
    })
    return booking
  },

  advanceBooking: (id) => {
    const state = get()
    if (!can(state.role, 'bookings.manage')) return null
    const booking = state.bookings.find((item) => item.id === id)
    if (!booking) return null
    const next = nextBookingStatus(booking.status)
    if (!next) return null
    set({
      bookings: state.bookings.map((item) => (item.id === id ? { ...item, status: next } : item)),
    })
    return next
  },

  cancelBooking: (id) => {
    const state = get()
    if (!can(state.role, 'bookings.manage')) return false
    set({
      bookings: state.bookings.map((item) =>
        item.id === id ? { ...item, status: 'cancelled' as BookingStatus } : item
      ),
    })
    return true
  },

  addException: (input) => {
    const state = get()
    if (!can(state.role, 'exceptions.manage')) return null
    const exception: AvailabilityException = { ...input, id: `e-${Date.now()}` }
    const entry: AuditEntry = {
      id: `a-${Date.now()}`,
      actor: 'Amine Cherif · Owner',
      action: 'Created exception',
      target: `${input.type} · ${input.targetId}`,
      time: 'Just now',
    }
    set({ exceptions: [exception, ...state.exceptions], audit: [entry, ...state.audit] })
    return exception
  },

  removeException: (id) => {
    if (!can(get().role, 'exceptions.manage')) return
    set((state) => ({ exceptions: state.exceptions.filter((item) => item.id !== id) }))
  },

  addService: (input) => {
    const state = get()
    if (!can(state.role, 'catalogue.manage')) return null
    const service: Service = {
      ...input,
      id: `${slugify(input.name) || 'service'}-${Math.floor(Math.random() * 900 + 100)}`,
      active: true,
    }
    set({ services: [...state.services, service] })
    return service
  },

  updateService: (id, patch) => {
    if (!can(get().role, 'catalogue.manage')) return
    set((state) => ({
      services: state.services.map((service) => (service.id === id ? { ...service, ...patch } : service)),
    }))
  },

  setServicesActive: (ids, active) => {
    if (!can(get().role, 'catalogue.manage')) return
    const idSet = new Set(ids)
    set((state) => ({
      services: state.services.map((service) => (idSet.has(service.id) ? { ...service, active } : service)),
    }))
  },

  assignServicesBranch: (ids, branchId, enabled) => {
    if (!can(get().role, 'catalogue.manage')) return
    const idSet = new Set(ids)
    set((state) => ({
      services: state.services.map((service) => {
        if (!idSet.has(service.id)) return service
        const has = service.branches.includes(branchId)
        if (enabled && !has) return { ...service, branches: [...service.branches, branchId] }
        if (!enabled && has && service.branches.length > 1) {
          return { ...service, branches: service.branches.filter((id) => id !== branchId) }
        }
        return service
      }),
    }))
  },

  importServices: (rows) => {
    if (!can(get().role, 'catalogue.manage')) return 0
    const created = rows.map<Service>((row) => ({
      ...row,
      id: `${slugify(row.name) || 'service'}-${Math.floor(Math.random() * 900 + 100)}`,
      active: true,
    }))
    if (created.length > 0) set((state) => ({ services: [...state.services, ...created] }))
    return created.length
  },

  addStaff: (input) => {
    const state = get()
    if (!can(state.role, 'employees.manage')) return null
    const member: Staff = {
      id: `s-${Date.now()}`,
      name: input.name,
      title: input.title,
      branchId: input.branchId,
      utilization: 0,
      rating: 5,
      chair: 'Chair 03',
      color: '#9371D8',
    }
    set({ staff: [...state.staff, member] })
    return member
  },

  addRule: (input) => {
    const rule: BusinessRule = {
      ...input,
      id: `r-${Date.now()}`,
      active: true,
      hits: 0,
    }
    set((state) => ({ rules: [...state.rules, rule] }))
    return rule
  },

  toggleRule: (id) =>
    set((state) => ({
      rules: state.rules.map((rule) => (rule.id === id ? { ...rule, active: !rule.active } : rule)),
    })),

  removeRule: (id) =>
    set((state) => ({ rules: state.rules.filter((rule) => rule.id !== id) })),

  setSetupStep: (step) => set({ setupStep: Math.max(0, Math.min(4, step)) }),

  updateSetup: (patch) => set((state) => ({ setup: { ...state.setup, ...patch } })),

  activateWorkspace: () => {
    const state = get()
    const world = BUSINESS_WORLDS.find((item) => item.id === state.setup.category)
    const entry: AuditEntry = {
      id: `a-${Date.now()}`,
      actor: 'Amine Cherif · Owner',
      action: 'Activated workspace',
      target: `${state.setup.name} · ${state.setup.structure === 'multi' ? '2 branches' : 'single branch'}`,
      time: 'Just now',
    }
    set({
      activated: true,
      setupStep: 4,
      worldId: world?.id ?? state.worldId,
      audit: [entry, ...state.audit],
    })
  },

  restartSetup: () => set({ activated: false, setupStep: 0, setup: SETUP_DEFAULT }),

  setDrawer: (drawer) => set({ drawer }),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  markNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, unread: false })),
    })),

  applyPrefs: (prefs) =>
    set((state) => {
      const widgets = sanitizeWidgets(prefs.widgets) ?? state.widgets
      return {
        theme: prefs.theme === 'light' || prefs.theme === 'dark' ? prefs.theme : state.theme,
        density: prefs.density === 'compact' || prefs.density === 'comfortable' ? prefs.density : state.density,
        lang: prefs.lang === 'en' || prefs.lang === 'fr' || prefs.lang === 'ar' ? prefs.lang : state.lang,
        role: prefs.role === 'owner' || prefs.role === 'manager' || prefs.role === 'employee' ? prefs.role : state.role,
        branch:
          prefs.branch === 'all' || prefs.branch === 'setif' || prefs.branch === 'algiers' ? prefs.branch : state.branch,
        range: prefs.range === 'today' || prefs.range === 'week' || prefs.range === 'month' ? prefs.range : state.range,
        widgets,
        columns: prefs.columns === 1 || prefs.columns === 2 || prefs.columns === 3 ? prefs.columns : state.columns,
        preset:
          prefs.preset === 'owner' || prefs.preset === 'ops' || prefs.preset === 'minimal' || prefs.preset === 'custom'
            ? prefs.preset
            : state.preset,
        worldId:
          typeof prefs.worldId === 'string' && BUSINESS_WORLDS.some((item) => item.id === prefs.worldId)
            ? prefs.worldId
            : state.worldId,
        activated: typeof prefs.activated === 'boolean' ? prefs.activated : state.activated,
      }
    }),

  setPrefsReady: (prefsReady) => set({ prefsReady }),
}))

export function useT() {
  const lang = useOs((state) => state.lang)
  return useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  )
}

export function useWorldHex(): string {
  const worldId = useOs((state) => state.worldId)
  return BUSINESS_WORLDS.find((item) => item.id === worldId)?.hex ?? '#C18A55'
}
