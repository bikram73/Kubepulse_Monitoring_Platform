'use client'

import Link from 'next/link'
import {
  ArrowRight,
  Bell,
  Boxes,
  Cpu,
  Gauge,
  Hexagon,
  LayoutDashboard,
  LineChart,
  ScrollText,
  Server,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { useKube } from '@/components/kube-provider'

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: 'Live Dashboard',
    desc: 'A real-time overview of clusters, nodes, pods and resource utilization that refreshes every few seconds.',
  },
  {
    icon: Boxes,
    title: 'Pod Monitoring',
    desc: 'Inspect every workload with searchable, filterable tables covering status, restarts, namespace and node placement.',
  },
  {
    icon: LineChart,
    title: 'Analytics',
    desc: 'CPU, memory and network trends visualized over time so capacity and performance issues surface early.',
  },
  {
    icon: ScrollText,
    title: 'Log Streaming',
    desc: 'A terminal-style live log viewer with level filters, namespace scoping, search and auto-scroll.',
  },
  {
    icon: Bell,
    title: 'Alert Center',
    desc: 'Severity-ranked active and resolved alerts so on-call engineers always know what needs attention first.',
  },
  {
    icon: Gauge,
    title: 'Health Scoring',
    desc: 'A weighted cluster health score that factors in failed pods, node failures and active alerts at a glance.',
  },
]

const STACK = ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Lucide Icons']

export default function HomePage() {
  const { nodes, pods, alerts, totalClusters, healthScore } = useKube()
  const readyNodes = nodes.filter((n) => n.status === 'Ready').length
  const runningPods = pods.filter((p) => p.status === 'Running').length
  const activeAlerts = alerts.filter((a) => a.state === 'active').length

  const stats = [
    { label: 'Clusters', value: totalClusters, icon: Server },
    { label: 'Nodes Ready', value: `${readyNodes}/${nodes.length}`, icon: Cpu },
    { label: 'Running Pods', value: runningPods, icon: Boxes },
    { label: 'Health Score', value: `${healthScore}%`, icon: Gauge },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Hexagon className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold">KubePulse</p>
              <p className="text-[11px] text-muted-foreground">Cluster Observability</p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 md:px-6">
        {/* Hero */}
        <section className="flex flex-col items-center py-16 text-center md:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <span className="live-dot h-2 w-2 rounded-full bg-success" />
            Real-time Kubernetes monitoring
          </span>
          <h1 className="mt-6 max-w-3xl text-balance text-4xl font-bold leading-tight md:text-6xl">
            Observe your clusters with{' '}
            <span className="text-primary">KubePulse</span>
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            KubePulse is a modern observability platform for Kubernetes. Track cluster health,
            pods, nodes, resource usage, logs and alerts from a single fast, responsive dashboard.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Launch Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/50"
            >
              View Analytics
            </Link>
          </div>
        </section>

        {/* Live stats */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums">{s.value}</p>
            </div>
          ))}
        </section>

        {/* Features */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-2xl font-bold md:text-3xl">
              Everything you need to monitor Kubernetes
            </h2>
            <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
              Purpose-built panels for the metrics that matter, designed for fast triage and
              clear visibility across your entire fleet.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15">
                  <f.icon className="h-5 w-5 text-primary" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Highlights + stack */}
        <section className="grid gap-5 pb-16 lg:grid-cols-3 md:pb-24">
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold">Why KubePulse</h3>
            <ul className="mt-4 space-y-4">
              <li className="flex gap-3">
                <Zap className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium">Real-time by default</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Metrics, logs and alerts stream live and can be paused at any time for
                    focused inspection.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium">Health at a glance</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    A weighted health score and severity-ranked alerts surface problems before
                    they escalate.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <LineChart className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium">Responsive & fast</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    A fully responsive interface that works from large operations displays down
                    to a phone on call.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold">Built with</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A modern, type-safe web stack focused on performance and developer experience.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {STACK.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs text-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-lg bg-secondary/40 p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Active alerts</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{activeAlerts}</p>
              <Link
                href="/alerts"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Go to Alert Center
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row md:px-6">
          <div className="flex items-center gap-2">
            <Hexagon className="h-4 w-4 text-primary" />
            <span>KubePulse — Kubernetes Monitoring Platform</span>
          </div>
          <Link href="/dashboard" className="font-medium text-primary hover:underline">
            Open Dashboard
          </Link>
        </div>
      </footer>
    </div>
  )
}
