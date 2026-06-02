'use client'

import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PodStatus } from '@/lib/types'

export function Panel({
  title,
  subtitle,
  action,
  className,
  children,
}: {
  title?: string
  subtitle?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('glass-card glow-hover rounded-xl p-4 md:p-5', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-sm font-semibold text-foreground">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  accent = 'var(--primary)',
  delta,
  hint,
}: {
  label: string
  value: ReactNode
  unit?: string
  icon: LucideIcon
  accent?: string
  delta?: number
  hint?: string
}) {
  return (
    <div className="glass-card glow-hover rounded-xl p-4 md:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ backgroundColor: `color-mix(in srgb, ${accent} 18%, transparent)` }}
        >
          <Icon className="h-[18px] w-[18px]" style={{ color: accent }} />
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-2xl font-semibold tabular-nums text-foreground">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 text-xs">
        {typeof delta === 'number' && (
          <span
            className={cn(
              'flex items-center gap-0.5 font-medium',
              delta >= 0 ? 'text-success' : 'text-error',
            )}
          >
            {delta >= 0 ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {Math.abs(delta)}%
          </span>
        )}
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </div>
    </div>
  )
}

const STATUS_STYLES: Record<PodStatus, { dot: string; text: string; bg: string }> = {
  Running: { dot: 'bg-success', text: 'text-success', bg: 'bg-success/12' },
  Pending: { dot: 'bg-warning', text: 'text-warning', bg: 'bg-warning/12' },
  Failed: { dot: 'bg-error', text: 'text-error', bg: 'bg-error/12' },
  Succeeded: { dot: 'bg-info', text: 'text-info', bg: 'bg-info/12' },
  Unknown: { dot: 'bg-muted-foreground', text: 'text-muted-foreground', bg: 'bg-muted-foreground/12' },
}

export function StatusBadge({ status }: { status: PodStatus }) {
  const s = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        s.bg,
        s.text,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />
      {status}
    </span>
  )
}

export function ProgressBar({
  value,
  color = 'var(--primary)',
  className,
}: {
  value: number
  color?: string
  className?: string
}) {
  const tone =
    value >= 85 ? 'var(--error)' : value >= 70 ? 'var(--warning)' : color
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-secondary', className)}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, value)}%`, backgroundColor: tone }}
      />
    </div>
  )
}
