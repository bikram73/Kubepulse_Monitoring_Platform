'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownToLine, Search, Terminal } from 'lucide-react'
import { useKube } from '@/components/kube-provider'
import { Panel } from '@/components/common'
import type { LogLevel } from '@/lib/types'
import { cn } from '@/lib/utils'

const LEVELS: (LogLevel | 'ALL')[] = ['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG']

const LEVEL_COLOR: Record<LogLevel, string> = {
  INFO: 'text-info',
  WARN: 'text-warning',
  ERROR: 'text-error',
  DEBUG: 'text-success',
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export default function LogsPage() {
  const { logs, namespaces, paused } = useKube()
  const [level, setLevel] = useState<LogLevel | 'ALL'>('ALL')
  const [namespace, setNamespace] = useState('All')
  const [query, setQuery] = useState('')
  const [autoScroll, setAutoScroll] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  const nsOptions = useMemo(
    () => ['All', ...Array.from(new Set(namespaces.map((n) => n.name))).sort()],
    [namespaces],
  )

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (level !== 'ALL' && l.level !== level) return false
      if (namespace !== 'All' && l.namespace !== namespace) return false
      if (query) {
        const q = query.toLowerCase()
        if (!l.message.toLowerCase().includes(q) && !l.pod.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [logs, level, namespace, query])

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [filtered, autoScroll])

  function download() {
    const text = filtered
      .map((l) => `${new Date(l.ts).toISOString()} [${l.level}] ${l.namespace}/${l.pod}: ${l.message}`)
      .join('\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kubepulse-logs-${Date.now()}.log`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <Panel
        title="Live Logs"
        subtitle={`${filtered.length} entries · ${paused ? 'paused' : 'streaming'}`}
        action={
          <button
            type="button"
            onClick={download}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            Download
          </button>
        }
      >
        {/* controls */}
        <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search logs…"
              className="w-full rounded-lg border border-border bg-secondary/50 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>
          <select
            value={namespace}
            onChange={(e) => setNamespace(e.target.value)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
          >
            {nsOptions.map((ns) => (
              <option key={ns} value={ns}>
                {ns === 'All' ? 'All namespaces' : ns}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--primary)]"
            />
            Auto-scroll
          </label>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLevel(l)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                level === l
                  ? 'border-primary/60 bg-primary/15 text-foreground'
                  : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground',
              )}
            >
              {l}
            </button>
          ))}
        </div>

        {/* terminal */}
        <div className="overflow-hidden rounded-lg border border-border bg-[#070b14]">
          <div className="flex items-center gap-2 border-b border-border bg-secondary/50 px-3 py-2">
            <Terminal className="h-3.5 w-3.5 text-accent" />
            <span className="font-mono text-xs text-muted-foreground">kubepulse · stern --all-namespaces</span>
            <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span
                className={cn('live-dot h-2 w-2 rounded-full', paused ? 'bg-warning' : 'bg-success')}
                style={{ animationPlayState: paused ? 'paused' : 'running' }}
              />
              {paused ? 'paused' : 'live'}
            </span>
          </div>
          <div
            ref={scrollRef}
            className="term-scroll h-[460px] overflow-y-auto p-3 font-mono text-xs leading-relaxed"
          >
            {filtered.map((l) => (
              <div key={l.id} className="flex gap-2 py-0.5 hover:bg-white/[0.03]">
                <span className="shrink-0 text-muted-foreground">{fmtTime(l.ts)}</span>
                <span className={cn('w-12 shrink-0 font-semibold', LEVEL_COLOR[l.level])}>
                  {l.level}
                </span>
                <span className="shrink-0 text-accent">{l.namespace}/{l.pod.slice(0, 22)}</span>
                <span
                  className={cn(
                    'min-w-0 break-words',
                    l.level === 'ERROR' ? 'text-error' : 'text-foreground/90',
                  )}
                >
                  {l.message}
                </span>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="py-10 text-center text-muted-foreground">No logs match your filters.</p>
            )}
          </div>
        </div>
      </Panel>
    </div>
  )
}
