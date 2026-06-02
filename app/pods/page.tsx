'use client'

import { useMemo, useState } from 'react'
import { RefreshCw, RotateCcw, Search } from 'lucide-react'
import { useKube } from '@/components/kube-provider'
import { Panel, StatusBadge } from '@/components/common'
import type { PodStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const STATUS_FILTERS: (PodStatus | 'All')[] = [
  'All',
  'Running',
  'Pending',
  'Failed',
  'Succeeded',
  'Unknown',
]

export default function PodsPage() {
  const { pods } = useKube()
  const [query, setQuery] = useState('')
  const [namespace, setNamespace] = useState('All')
  const [status, setStatus] = useState<PodStatus | 'All'>('All')

  const namespaces = useMemo(
    () => ['All', ...Array.from(new Set(pods.map((p) => p.namespace))).sort()],
    [pods],
  )

  const filtered = useMemo(() => {
    return pods.filter((p) => {
      if (namespace !== 'All' && p.namespace !== namespace) return false
      if (status !== 'All' && p.status !== status) return false
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [pods, namespace, status, query])

  const counts = useMemo(() => {
    return {
      Running: pods.filter((p) => p.status === 'Running').length,
      Pending: pods.filter((p) => p.status === 'Pending').length,
      Failed: pods.filter((p) => p.status === 'Failed').length,
      crashLoop: pods.filter((p) => p.crashLoop).length,
    }
  }, [pods])

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* quick counts */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Running', value: counts.Running, tone: 'var(--success)' },
          { label: 'Pending', value: counts.Pending, tone: 'var(--warning)' },
          { label: 'Failed', value: counts.Failed, tone: 'var(--error)' },
          { label: 'CrashLoopBackOff', value: counts.crashLoop, tone: 'var(--error)' },
        ].map((c) => (
          <div key={c.label} className="glass-card rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: c.tone }}>
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <Panel
        title="Pod Inventory"
        subtitle={`${filtered.length} of ${pods.length} pods`}
        action={
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <RefreshCw className="live-dot h-3.5 w-3.5 text-success" />
            auto-refresh
          </span>
        }
      >
        {/* controls */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pods by name…"
              className="w-full rounded-lg border border-border bg-secondary/50 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>
          <select
            value={namespace}
            onChange={(e) => setNamespace(e.target.value)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
          >
            {namespaces.map((ns) => (
              <option key={ns} value={ns}>
                {ns === 'All' ? 'All namespaces' : ns}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                status === s
                  ? 'border-primary/60 bg-primary/15 text-foreground'
                  : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground',
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {/* table */}
        <div className="-mx-1 overflow-x-auto term-scroll">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-2 pb-2 font-medium">Pod</th>
                <th className="px-2 pb-2 font-medium">Namespace</th>
                <th className="px-2 pb-2 font-medium">Status</th>
                <th className="px-2 pb-2 font-medium">Ready</th>
                <th className="px-2 pb-2 font-medium">Restarts</th>
                <th className="px-2 pb-2 font-medium">CPU</th>
                <th className="px-2 pb-2 font-medium">Memory</th>
                <th className="px-2 pb-2 font-medium">Node</th>
                <th className="px-2 pb-2 font-medium">Age</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-border hover:bg-secondary/30">
                  <td className="px-2 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-foreground">{p.name}</span>
                      {p.crashLoop && (
                        <span className="rounded bg-error/15 px-1.5 py-0.5 text-[10px] font-medium text-error">
                          CrashLoop
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-2 py-2.5 font-mono text-xs text-muted-foreground">
                    {p.namespace}
                  </td>
                  <td className="px-2 py-2.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-2 py-2.5 font-mono text-xs text-foreground">{p.ready}</td>
                  <td className="px-2 py-2.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 font-mono text-xs',
                        p.restarts > 4 ? 'text-error' : 'text-muted-foreground',
                      )}
                    >
                      {p.restarts > 4 && <RotateCcw className="h-3 w-3" />}
                      {p.restarts}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 font-mono text-xs text-foreground">{p.cpu}m</td>
                  <td className="px-2 py-2.5 font-mono text-xs text-foreground">{p.memory}Mi</td>
                  <td className="px-2 py-2.5 font-mono text-xs text-muted-foreground">{p.node}</td>
                  <td className="px-2 py-2.5 font-mono text-xs text-muted-foreground">{p.age}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-muted-foreground">
                    No pods match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
