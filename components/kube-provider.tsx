'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Alert, ClusterState, LogEntry, MetricPoint, Node, Pod } from '@/lib/types'
import {
  createSeededRandom,
  clamp,
  computeHealth,
  makeAlerts,
  makeInitialLogs,
  makeLog,
  makeNamespaces,
  makeNodes,
  makePods,
  makeSeries,
  nextSeriesPoint,
  rand,
  randInt,
} from '@/lib/mock-data'

interface KubeContextValue extends ClusterState {
  paused: boolean
  setPaused: (v: boolean) => void
}

const KubeContext = createContext<KubeContextValue | null>(null)

const MAX_LOGS = 400
const INITIAL_SEED = 42891

export function KubeProvider({ children }: { children: ReactNode }) {
  const [nodes, setNodes] = useState<Node[]>(() => makeNodes(createSeededRandom(INITIAL_SEED)))
  const [pods, setPods] = useState<Pod[]>(() =>
    makePods(nodes, 42, createSeededRandom(INITIAL_SEED + 1)),
  )
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    makeInitialLogs(pods, 60, createSeededRandom(INITIAL_SEED + 2)),
  )
  const [alerts, setAlerts] = useState<Alert[]>(() =>
    makeAlerts(createSeededRandom(INITIAL_SEED + 3)),
  )
  const [series, setSeries] = useState<MetricPoint[]>(() =>
    makeSeries(30, createSeededRandom(INITIAL_SEED + 4)),
  )
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  // Tick metrics + node usage every 2s.
  useEffect(() => {
    const id = setInterval(() => {
      if (pausedRef.current) return
      setSeries((prev) => {
        if (prev.length === 0) return prev
        const next = [...prev.slice(1), nextSeriesPoint(prev[prev.length - 1])]
        return next
      })
      setNodes((prev) =>
        prev.map((node) => ({
          ...node,
          cpuUsage: clamp(node.cpuUsage + rand(-5, 5), 8, 97),
          memoryUsage: clamp(node.memoryUsage + rand(-4, 4), 15, 96),
          diskUsage: clamp(node.diskUsage + rand(-1, 1.5), 12, 92),
        })),
      )
    }, 2000)
    return () => clearInterval(id)
  }, [])

  // Stream logs every ~1.2s.
  useEffect(() => {
    const id = setInterval(() => {
      if (pausedRef.current || pods.length === 0) return
      const batch = randInt(1, 3)
      setLogs((prev) => {
        const additions = Array.from({ length: batch }).map(() => makeLog(pods))
        const next = [...prev, ...additions]
        return next.length > MAX_LOGS ? next.slice(next.length - MAX_LOGS) : next
      })
    }, 1200)
    return () => clearInterval(id)
  }, [pods])

  // Occasionally mutate pod CPU/memory + restart counts every 3s.
  useEffect(() => {
    const id = setInterval(() => {
      if (pausedRef.current) return
      setPods((prev) =>
        prev.map((pod) => {
          const bumpRestart = pod.crashLoop && Math.random() > 0.6
          return {
            ...pod,
            cpu: Math.round(clamp(pod.cpu + rand(-30, 30), 4, 520)),
            memory: Math.round(clamp(pod.memory + rand(-40, 40), 16, 1100)),
            restarts: bumpRestart ? pod.restarts + 1 : pod.restarts,
          }
        }),
      )
    }, 3000)
    return () => clearInterval(id)
  }, [])

  const namespaces = useMemo(() => makeNamespaces(pods), [pods])
  const healthScore = useMemo(() => computeHealth(pods, nodes, alerts), [pods, nodes, alerts])

  const cpuUsage = series.length ? series[series.length - 1].cpu : 0
  const memoryUsage = series.length ? series[series.length - 1].memory : 0
  const networkTotal = series.length ? series[series.length - 1].network : 0

  const value: KubeContextValue = {
    clusterName: 'prod-us-east-1',
    totalClusters: 3,
    nodes,
    pods,
    namespaces,
    logs,
    alerts,
    series,
    healthScore,
    cpuUsage,
    memoryUsage,
    networkIn: Math.round(networkTotal * 0.62),
    networkOut: Math.round(networkTotal * 0.38),
    paused,
    setPaused,
  }

  return <KubeContext.Provider value={value}>{children}</KubeContext.Provider>
}

export function useKube() {
  const ctx = useContext(KubeContext)
  if (!ctx) throw new Error('useKube must be used within KubeProvider')
  return ctx
}
