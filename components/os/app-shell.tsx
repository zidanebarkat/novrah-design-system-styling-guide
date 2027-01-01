'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'motion/react'
import { useTheme } from 'next-themes'
import { DesktopSidebar, MobileSidebar, Sidebar } from '@/components/ui/sidebar'
import { BUSINESS_WORLDS } from '@/lib/os/data'
import { readPrefs, selectPrefs, useOs, writePrefs } from '@/lib/os/store'
import { FloatingDockNav } from './floating-dock-nav'
import { MobileTabBar } from './mobile-tab-bar'
import { SidebarContent } from './sidebar'
import { Topbar } from './topbar'

// Overlays, the dock and toasts are interaction-driven, so they load after the first paint.
const CommandPalette = dynamic(() => import('./command-palette').then((mod) => mod.CommandPalette), {
  ssr: false,
})
const UniversalDrawer = dynamic(() => import('./drawers').then((mod) => mod.UniversalDrawer), {
  ssr: false,
})
const Toaster = dynamic(() => import('@/components/ui/sonner').then((mod) => mod.Toaster), {
  ssr: false,
})

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const [navOpen, setNavOpen] = useState(false)

  const lang = useOs((state) => state.lang)
  const theme = useOs((state) => state.theme)
  const density = useOs((state) => state.density)
  const worldId = useOs((state) => state.worldId)
  const role = useOs((state) => state.role)
  const branch = useOs((state) => state.branch)
  const range = useOs((state) => state.range)
  const widgets = useOs((state) => state.widgets)
  const columns = useOs((state) => state.columns)
  const preset = useOs((state) => state.preset)
  const activated = useOs((state) => state.activated)
  const prefsReady = useOs((state) => state.prefsReady)
  const drawer = useOs((state) => state.drawer)
  const commandOpen = useOs((state) => state.commandOpen)

  const applyPrefs = useOs((state) => state.applyPrefs)
  const setPrefsReady = useOs((state) => state.setPrefsReady)
  const setCommandOpen = useOs((state) => state.setCommandOpen)
  const mobileNavOpen = useOs((state) => state.mobileNavOpen)
  const setMobileNavOpen = useOs((state) => state.setMobileNavOpen)

  useEffect(() => {
    const stored = readPrefs()
    if (stored) applyPrefs(stored)
    setPrefsReady(true)
  }, [applyPrefs, setPrefsReady])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('density-compact', density === 'compact')
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    const world = BUSINESS_WORLDS.find((item) => item.id === worldId)?.hex ?? '#C18A55'
    root.style.setProperty('--world', world)
  }, [density, lang, worldId])

  // next-themes owns the <html> class (no flash on load); the OS store mirrors the user's choice.
  const { setTheme: setNextTheme } = useTheme()

  useEffect(() => {
    if (prefsReady) setNextTheme(theme)
  }, [prefsReady, theme, setNextTheme])

  useEffect(() => {
    if (!prefsReady) return
    writePrefs(selectPrefs(useOs.getState()))
  }, [prefsReady, theme, density, lang, role, branch, range, widgets, columns, preset, worldId, activated])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(!useOs.getState().commandOpen)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setCommandOpen])

  return (
    <div className="relative flex min-h-screen bg-surface text-on-surface">
      <a
        href="#novrah-main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-button focus:bg-royal-violet focus:px-4 focus:py-2 focus:text-label-lg focus:text-white-pure"
      >
        Skip to content
      </a>

      <Sidebar open={navOpen} setOpen={setNavOpen} animate>
        <DesktopSidebar>
          <SidebarContent />
        </DesktopSidebar>
        <MobileSidebar
          open={mobileNavOpen}
          setOpen={setMobileNavOpen}
          title="Navigation"
          description="Platform areas, Exception Engine shortcut and workspace role switcher."
        >
          <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
        </MobileSidebar>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main
          id="novrah-main"
          className="flex-1 px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] md:px-6 md:pt-7 md:pb-28 lg:px-9 lg:pt-8"
        >
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex w-full max-w-[1420px] flex-col gap-6"
          >
            {children}
          </motion.div>
        </main>
      </div>

      <FloatingDockNav />
      <MobileTabBar />
      {commandOpen ? <CommandPalette /> : null}
      {drawer ? <UniversalDrawer /> : null}
      <Toaster theme={theme} position="top-right" offset={{ top: 76, right: 20 }} mobileOffset={{ top: 72 }} />
    </div>
  )
}
