'use client'

import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useKube } from '@/components/kube-provider'
import { Panel, ProgressBar } from '@/components/common'
import { CpuMemoryChart, NetworkChart, SingleAreaChart } from '@/components/charts'

function heatColor(v: number) {
  if (v >= 85) return 'var(--error)'
  if (v >= 70) return 'var(--warning)'
  if (v >= 45) return 'var(--chart-1)'
  if (v >= 20) return 'var(--chart-2)'
  return 'var(--success)'
}

function NamespaceBarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="mb-1 font-mono text-[11px] text-foreground">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-muted-foreground">
          <span className="capitalize">{p.name}</span>
          <span className="ml-auto font-medium text-foreground">{p.value}%</span>
        </p>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const { series, namespaces, nodes, pods } = useKube()

  // Heatmap: pods grouped into a grid colored by CPU intensity (% of 520m cap).
  const heatPods = useMemo(() => pods.slice(0, 48).map((p) => ({
    name: p.name,
    ns: p.namespace,
    intensity: Math.round((p.cpu / 520) * 100),
  })), [pods])

  const nsBars = namespaces.map((n) => ({ name: n.name, cpu: n.cpu, memory: n.memory }))

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="CPU & Memory Trend" subtitle="Live cluster utilization">
          <CpuMemoryChart data={series} />
        </Panel>
        <Panel title="Network Traffic" subtitle="Ingress + egress throughput">
          <NetworkChart data={series} />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="CPU Usage History" subtitle="Last interval window">
          <SingleAreaChart data={series} dataKey="cpu" name="CPU" color="var(--chart-1)" />
        </Panel>
        <Panel title="Memory Usage History" subtitle="Last interval window">
          <SingleAreaChart data={series} dataKey="memory" name="Memory" color="var(--chart-2)" />
        </Panel>
      </div>

      <Panel title="Namespace Comparison" subtitle="CPU vs memory usage by namespace">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={nsBars} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="var(--muted-foreground)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={50}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              unit="%"
              width={42}
            />
            <Tooltip content={<NamespaceBarTooltip />} cursor={{ fill: 'var(--secondary)' }} />
            <Bar dataKey="cpu" name="CPU" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="memory" name="Memory" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Pod Resource Heatmap" subtitle="CPU intensity per pod" className="lg:col-span-2">
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12">
            {heatPods.map((h, i) => (
              <div
                key={i}
                title={`${h.ns}/${h.name} · ${h.intensity}%`}
                className="aspect-square rounded-[4px] transition-transform hover:scale-110"
                style={{
                  backgroundColor: heatColor(h.intensity),
                  opacity: 0.35 + (h.intensity / 100) * 0.65,
                }}
              />
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 text-[11px] text-muted-foreground">
            <span>Low</span>
            <div className="flex gap-1">
              {['var(--success)', 'var(--chart-2)', 'var(--chart-1)', 'var(--warning)', 'var(--error)'].map(
                (c) => (
                  <span key={c} className="h-3 w-6 rounded-[3px]" style={{ backgroundColor: c }} />
                ),
              )}
            </div>
            <span>High</span>
          </div>
        </Panel>

        <Panel title="Node Pressure" subtitle="Disk & memory pressure">
          <ul className="space-y-3">
            {nodes.map((n) => (
              <li key={n.id}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-mono text-xs text-foreground">{n.name}</span>
                  <span className="text-[11px] text-muted-foreground">disk {Math.round(n.diskUsage)}%</span>
                </div>
                <ProgressBar value={n.diskUsage} color="var(--chart-4)" />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
