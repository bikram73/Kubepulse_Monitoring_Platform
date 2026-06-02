'use client'

import { useMemo, useState } from 'react'
import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { useKube } from '@/components/kube-provider'
import { Panel } from '@/components/common'
import type { Alert, AlertSeverity } from '@/lib/types'
import { cn } from '@/lib/utils'

const SEVERITY: Record<
  AlertSeverity,
  { color: string; icon: typeof AlertTriangle; label: string }
> = {
  critical: { color: 'var(--error)', icon: AlertOctagon, label: 'Critical' },
  warning: { color: 'var(--warning)', icon: AlertTriangle, label: 'Warning' },
  info: { color: 'var(--info)', icon: Info, label: 'Info' },
}

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function AlertRow({ alert }: { alert: Alert }) {
  const meta = SEVERITY[alert.severity]
  const Icon = meta.icon
  return (
    <li className="glass-card glow-hover flex gap-3 rounded-xl p-4">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: `color-mix(in srgb, ${meta.color} 16%, transparent)` }}
      >
        <Icon className="h-5 w-5" style={{ color: meta.color }} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-foreground">{alert.title}</p>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide"
            style={{
              color: meta.color,
              backgroundColor: `color-mix(in srgb, ${meta.color} 14%, transparent)`,
            }}
          >
            {meta.label}
          </span>
          {alert.state === 'resolved' && (
            <span className="flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[10px] font-medium text-success">
              <CheckCircle2 className="h-3 w-3" /> Resolved
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{alert.description}</p>
        <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="font-mono text-accent">{alert.source}</span>
          <span>·</span>
          <span>{timeAgo(alert.ts)}</span>
        </div>
      </div>
    </li>
  )
}

export default function AlertsPage() {
  const { alerts } = useKube()
  const [tab, setTab] = useState<'active' | 'resolved'>('active')

  const counts = useMemo(() => {
    const active = alerts.filter((a) => a.state === 'active')
    return {
      active: active.length,
      resolved: alerts.filter((a) => a.state === 'resolved').length,
      critical: active.filter((a) => a.severity === 'critical').length,
      warning: active.filter((a) => a.severity === 'warning').length,
    }
  }, [alerts])

  const shown = useMemo(
    () => alerts.filter((a) => a.state === tab).sort((a, b) => b.ts - a.ts),
    [alerts, tab],
  )

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active', value: counts.active, tone: 'var(--primary)' },
          { label: 'Critical', value: counts.critical, tone: 'var(--error)' },
          { label: 'Warning', value: counts.warning, tone: 'var(--warning)' },
          { label: 'Resolved', value: counts.resolved, tone: 'var(--success)' },
        ].map((c) => (
          <div key={c.label} className="glass-card rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: c.tone }}>
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <Panel title="Alert Center" subtitle="Cluster events & incident timeline">
        <div className="mb-4 inline-flex rounded-lg border border-border bg-secondary/40 p-1">
          {(['active', 'resolved'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                'rounded-md px-4 py-1.5 text-sm font-medium capitalize transition-colors',
                tab === t ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t} ({t === 'active' ? counts.active : counts.resolved})
            </button>
          ))}
        </div>

        <ul className="space-y-3">
          {shown.map((a) => (
            <AlertRow key={a.id} alert={a} />
          ))}
          {shown.length === 0 && (
            <li className="py-12 text-center text-sm text-muted-foreground">
              No {tab} alerts. Your cluster looks healthy.
            </li>
          )}
        </ul>
      </Panel>
    </div>
  )
}
