'use client'

import { usePathname } from 'next/navigation'
import { FloatingDock } from '@/components/ui/floating-dock'
import { AREAS } from '@/lib/os/nav'
import { useT } from '@/lib/os/store'

export function FloatingDockNav() {
  const t = useT()
  const pathname = usePathname()

  const items = AREAS.map((area) => {
    const Icon = area.icon
    const active = pathname === area.path || pathname.startsWith(`${area.path}/`)
    return {
      title: t(area.labelKey),
      href: area.path,
      active,
      icon: <Icon size={19} weight={active ? 'fill' : 'regular'} aria-hidden="true" />,
    }
  })

  return (
    <FloatingDock
      items={items}
      desktopClassName="fixed bottom-4 left-1/2 z-40 -translate-x-1/2"
      mobileClassName="fixed right-4 bottom-4 z-40"
    />
  )
}
