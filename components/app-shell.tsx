'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Bell,
  Boxes,
  LayoutDashboard,
  LineChart,
  Pause,
  Play,
  ScrollText,
  Hexagon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { KubeProvider, useKube } from './kube-provider'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/pods', label: 'Pods', icon: Boxes },
  { href: '/analytics', label: 'Analytics', icon: LineChart },
  { href: '/logs', label: 'Logs', icon: ScrollText },
  { href: '/alerts', label: 'Alerts', icon: Bell },
]

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/')
}

function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="hidden md:flex md:w-60 lg:w-64 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-16 items-center gap-2.5 px-5 border-b border-sidebar-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          <Hexagon className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-foreground">KubePulse</p>
          <p className="text-[11px] text-muted-foreground">Cluster Observability</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/15 text-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground',
              )}
            >
              <item.icon
                className={cn('h-[18px] w-[18px]', active ? 'text-primary' : 'text-muted-foreground')}
              />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <ClusterFooter />
    </aside>
  )
}

function ClusterFooter() {
  const { clusterName, nodes } = useKube()
  const ready = nodes.filter((n) => n.status === 'Ready').length
  return (
    <div className="border-t border-sidebar-border p-4">
      <div className="rounded-lg bg-sidebar-accent p-3">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Active cluster</p>
        <p className="mt-0.5 truncate font-mono text-sm text-foreground">{clusterName}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {ready}/{nodes.length || '—'} nodes ready
        </p>
      </div>
    </div>
  )
}

function TopBar() {
  const pathname = usePathname()
  const { paused, setPaused, alerts } = useKube()
  const current = NAV.find((n) => isActive(pathname, n.href))
  const activeAlerts = alerts.filter((a) => a.state === 'active').length

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary md:hidden">
          <Hexagon className="h-4 w-4 text-primary-foreground" />
        </div>
        <h1 className="text-base font-semibold text-foreground md:text-lg">
          {current?.label ?? 'Dashboard'}
        </h1>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <span className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground sm:flex">
          <span
            className={cn(
              'live-dot h-2 w-2 rounded-full',
              paused ? 'bg-warning' : 'bg-success',
            )}
            style={{ animationPlayState: paused ? 'paused' : 'running' }}
          />
          {paused ? 'Paused' : 'Live'}
        </span>

        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
        </button>

        <Link
          href="/alerts"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:border-primary/50"
          aria-label={`${activeAlerts} active alerts`}
        >
          <Bell className="h-[18px] w-[18px]" />
          {activeAlerts > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-destructive-foreground">
              {activeAlerts}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

function MobileNav() {
  const pathname = usePathname()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-border bg-background/90 backdrop-blur-md md:hidden">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-1 flex-col items-center justify-center gap-1 py-2"
          >
            <item.icon
              className={cn('h-5 w-5', active ? 'text-primary' : 'text-muted-foreground')}
            />
            <span
              className={cn(
                'text-[10px]',
                active ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
            >
              {item.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLanding = pathname === '/'

  if (isLanding) {
    return <KubeProvider>{children}</KubeProvider>
  }

  return (
    <KubeProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="flex-1 px-4 py-5 pb-24 md:px-6 md:py-6 md:pb-6">{children}</main>
        </div>
        <MobileNav />
      </div>
    </KubeProvider>
  )
}
