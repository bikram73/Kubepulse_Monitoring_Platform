'use client'

import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'
import { healthStatus } from '@/lib/mock-data'

export function HealthScore({ score }: { score: number }) {
  const status = healthStatus(score)
  const data = [{ name: 'health', value: score, fill: status.color }]
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-44 w-44">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="72%"
            outerRadius="100%"
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar background={{ fill: 'var(--secondary)' }} dataKey="value" cornerRadius={12} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-semibold tabular-nums text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <span
        className="mt-3 rounded-full px-3 py-1 text-sm font-medium"
        style={{
          color: status.color,
          backgroundColor: `color-mix(in srgb, ${status.color} 16%, transparent)`,
        }}
      >
        {status.label}
      </span>
    </div>
  )
}
