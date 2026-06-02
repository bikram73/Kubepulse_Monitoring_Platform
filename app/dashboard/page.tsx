'use client'

import Link from 'next/link'
import {
  AlertTriangle,
  Boxes,
  Cpu,
  Layers,
  MemoryStick,
  Server,
  XCircle,
} from 'lucide-react'
import { useKube } from '@/components/kube-provider'
import { Panel, ProgressBar, StatCard } from '@/components/common'
import { CpuMemoryChart } from '@/components/charts'
import { HealthScore } from '@/components/health-score'
import { healthStatus } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  return `${Math.floor(m / 60)}h ago`
}

const SEVERITY_TONE: Record<string, string> = {
  critical: 'var(--error)',
  warning: 'var(--warning)',
  info: 'var(--info)',
}

export default function DashboardPage() {
  const { nodes, pods, namespaces, alerts, series, healthScore, cpuUsage, memoryUsage, totalClusters } =
    useKube()

  const readyNodes = nodes.filter((n) => n.status === 'Ready').length
  const runningPods = pods.filter((p) => p.status === 'Running').length
  const failedPods = pods.filter((p) => p.status === 'Failed').length
  const activeAlerts = alerts.filter((a) => a.state === 'active')
  const status = healthStatus(healthScore)

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Clusters"
          value={totalClusters}
          icon={Layers}
          accent="var(--primary)"
          hint="connected"
        />
        <StatCard
          label="Active Nodes"
          value={`${readyNodes}/${nodes.length}`}
          icon={Server}
          accent="var(--info)"
          hint="ready"
        />
        <StatCard
          label="Running Pods"
          value={runningPods}
          icon={Boxes}
          accent="var(--success)"
          hint={`of ${pods.length}`}
        />
        <StatCard
          label="Failed Pods"
          value={failedPods}
          icon={XCircle}
          accent="var(--error)"
          hint="need attention"
        />
        <StatCard
          label="CPU Usage"
          value={cpuUsage}
          unit="%"
          icon={Cpu}
          accent="var(--chart-1)"
        />
        <StatCard
          label="Memory Usage"
          value={memoryUsage}
          unit="%"
          icon={MemoryStick}
          accent="var(--chart-2)"
        />
      </div>

      {/* Charts + health */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel
          title="Resource Utilization"
          subtitle="Cluster-wide CPU & memory · live"
          className="lg:col-span-2"
          action={
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-chart-1" /> CPU
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-chart-2" /> Memory
              </span>
            </div>
          }
        >
          <CpuMemoryChart data={series} />
        </Panel>

        <Panel title="Cluster Health Score" subtitle="Weighted by failures & alerts">
          <HealthScore score={healthScore} />
          <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Failed pods</span>
              <span className="font-medium text-foreground">{failedPods}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Node failures</span>
              <span className="font-medium text-foreground">
                {nodes.filter((n) => n.status === 'NotReady').length}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Active alerts</span>
              <span className="font-medium text-foreground">{activeAlerts.length}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Status</span>
              <span className="font-medium" style={{ color: status.color }}>
                {status.label}
              </span>
            </div>
          </div>
        </Panel>
      </div>

      {/* Nodes + alerts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Active Nodes" subtitle={`${nodes.length} nodes`} className="lg:col-span-2">
          <div className="-mx-1 overflow-x-auto term-scroll">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="px-1 pb-2 font-medium">Node</th>
                  <th className="px-1 pb-2 font-medium">Status</th>
                  <th className="px-1 pb-2 font-medium">CPU</th>
                  <th className="px-1 pb-2 font-medium">Memory</th>
                  <th className="px-1 pb-2 font-medium">Pods</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((n) => (
                  <tr key={n.id} className="border-t border-border">
                    <td className="px-1 py-2.5">
                      <p className="font-mono text-xs text-foreground">{n.name}</p>
                      <p className="text-[11px] text-muted-foreground">{n.role}</p>
                    </td>
                    <td className="px-1 py-2.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs',
                          n.status === 'Ready'
                            ? 'bg-success/12 text-success'
                            : 'bg-error/12 text-error',
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            n.status === 'Ready' ? 'bg-success' : 'bg-error',
                          )}
                        />
                        {n.status}
                      </span>
                    </td>
                    <td className="w-28 px-1 py-2.5">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={n.cpuUsage} />
                        <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">
                          {Math.round(n.cpuUsage)}%
                        </span>
                      </div>
                    </td>
                    <td className="w-28 px-1 py-2.5">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={n.memoryUsage} color="var(--chart-2)" />
                        <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">
                          {Math.round(n.memoryUsage)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-1 py-2.5 text-xs tabular-nums text-foreground">{n.pods}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Recent Alerts"
          subtitle={`${activeAlerts.length} active`}
          action={
            <Link href="/alerts" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          }
        >
          <ul className="space-y-3">
            {alerts.slice(0, 5).map((a) => (
              <li key={a.id} className="flex gap-3">
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${SEVERITY_TONE[a.severity]} 16%, transparent)`,
                  }}
                >
                  <AlertTriangle className="h-4 w-4" style={{ color: SEVERITY_TONE[a.severity] }} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                    {a.state === 'resolved' && (
                      <span className="rounded bg-success/12 px-1.5 py-0.5 text-[10px] text-success">
                        resolved
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{a.source}</p>
                  <p className="text-[11px] text-muted-foreground">{timeAgo(a.ts)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Namespace usage strip */}
      <Panel title="Namespace Resource Usage" subtitle="CPU & memory usage vs allocated limits">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {namespaces.map((ns) => (
            <div key={ns.name} className="rounded-lg border border-border bg-secondary/40 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs text-foreground">{ns.name}</span>
                <span className="text-[11px] text-muted-foreground">{ns.pods} pods</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-12 text-[11px] text-muted-foreground">CPU</span>
                  <ProgressBar value={ns.cpu} />
                  <span className="w-9 text-right text-[11px] tabular-nums text-muted-foreground">
                    {ns.cpu}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-12 text-[11px] text-muted-foreground">MEM</span>
                  <ProgressBar value={ns.memory} color="var(--chart-2)" />
                  <span className="w-9 text-right text-[11px] tabular-nums text-muted-foreground">
                    {ns.memory}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
