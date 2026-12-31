import { AppShell } from '@/components/os/app-shell'

export default function OsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>
}
