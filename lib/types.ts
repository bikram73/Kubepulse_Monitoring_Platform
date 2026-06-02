export type PodStatus = 'Running' | 'Pending' | 'Failed' | 'Succeeded' | 'Unknown'
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'
export type AlertSeverity = 'critical' | 'warning' | 'info'
export type AlertState = 'active' | 'resolved'

export interface Pod {
  id: string
  name: string
  namespace: string
  node: string
  status: PodStatus
  restarts: number
  cpu: number // millicores
  memory: number // MiB
  age: string
  ready: string // e.g. "1/1"
  crashLoop: boolean
}

export interface Node {
  id: string
  name: string
  status: 'Ready' | 'NotReady'
  role: string
  cpuUsage: number // percent
  memoryUsage: number // percent
  diskUsage: number // percent
  pods: number
  kubeVersion: string
}

export interface NamespaceInsight {
  name: string
  pods: number
  cpu: number // percent of limit
  memory: number // percent of limit
  cpuLimit: number // millicores
  memLimit: number // MiB
}

export interface LogEntry {
  id: string
  ts: number
  level: LogLevel
  namespace: string
  pod: string
  message: string
}

export interface Alert {
  id: string
  severity: AlertSeverity
  state: AlertState
  title: string
  description: string
  source: string
  ts: number
}

export interface MetricPoint {
  t: string
  cpu: number
  memory: number
  network: number
}

export interface ClusterState {
  clusterName: string
  totalClusters: number
  nodes: Node[]
  pods: Pod[]
  namespaces: NamespaceInsight[]
  logs: LogEntry[]
  alerts: Alert[]
  series: MetricPoint[]
  healthScore: number
  cpuUsage: number
  memoryUsage: number
  networkIn: number
  networkOut: number
}
