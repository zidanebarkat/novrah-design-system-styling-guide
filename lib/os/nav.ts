import type { Icon } from '@phosphor-icons/react'
import {
  CalendarCheck,
  ChartLineUp,
  RocketLaunch,
  ShieldCheck,
  SlidersHorizontal,
  SquaresFour,
  Stack,
  UsersThree,
} from '@phosphor-icons/react'

export interface AreaDef {
  id: string
  num: string
  path: string
  labelKey: string
  domainKey: string
  titleKey: string
  descKey: string
  icon: Icon
}

export const AREAS: AreaDef[] = [
  {
    id: 'overview',
    num: '01',
    path: '/overview',
    labelKey: 'nav.overview',
    domainKey: 'area.overview.domain',
    titleKey: 'area.overview.title',
    descKey: 'area.overview.desc',
    icon: SquaresFour,
  },
  {
    id: 'setup',
    num: '02',
    path: '/setup',
    labelKey: 'nav.setup',
    domainKey: 'area.setup.domain',
    titleKey: 'area.setup.title',
    descKey: 'area.setup.desc',
    icon: RocketLaunch,
  },
  {
    id: 'configuration',
    num: '03',
    path: '/configuration',
    labelKey: 'nav.configuration',
    domainKey: 'area.configuration.domain',
    titleKey: 'area.configuration.title',
    descKey: 'area.configuration.desc',
    icon: SlidersHorizontal,
  },
  {
    id: 'services',
    num: '04',
    path: '/services',
    labelKey: 'nav.services',
    domainKey: 'area.services.domain',
    titleKey: 'area.services.title',
    descKey: 'area.services.desc',
    icon: Stack,
  },
  {
    id: 'people',
    num: '05',
    path: '/people',
    labelKey: 'nav.people',
    domainKey: 'area.people.domain',
    titleKey: 'area.people.title',
    descKey: 'area.people.desc',
    icon: UsersThree,
  },
  {
    id: 'operations',
    num: '06',
    path: '/operations',
    labelKey: 'nav.operations',
    domainKey: 'area.operations.domain',
    titleKey: 'area.operations.title',
    descKey: 'area.operations.desc',
    icon: CalendarCheck,
  },
  {
    id: 'analytics',
    num: '07',
    path: '/analytics',
    labelKey: 'nav.analytics',
    domainKey: 'area.analytics.domain',
    titleKey: 'area.analytics.title',
    descKey: 'area.analytics.desc',
    icon: ChartLineUp,
  },
  {
    id: 'system',
    num: '08',
    path: '/system',
    labelKey: 'nav.system',
    domainKey: 'area.system.domain',
    titleKey: 'area.system.title',
    descKey: 'area.system.desc',
    icon: ShieldCheck,
  },
]

export function areaByPath(pathname: string): AreaDef | undefined {
  return AREAS.find((area) => pathname === area.path || pathname.startsWith(`${area.path}/`))
}
