import type {
  Alert,
  LogEntry,
  LogLevel,
  MetricPoint,
  NamespaceInsight,
  Node,
  Pod,
  PodStatus,
} from './types'

const NAMESPACES = ['default', 'kube-system', 'monitoring', 'production', 'staging', 'ingress-nginx']

const APPS = [
  'api-gateway',
  'auth-service',
  'payments-worker',
  'web-frontend',
  'redis-cache',
  'postgres',
  'kafka-broker',
  'nginx-ingress',
  'prometheus',
  'grafana',
  'loki',
  'cert-manager',
  'metrics-server',
  'coredns',
  'fluent-bit',
  'order-service',
]

const KUBE_VERSION = 'v1.30.2'
const INITIAL_TS = Date.UTC(2026, 5, 2, 12, 0, 0)

export function createSeededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 4294967296
  }
}

export function rand(min: number, max: number, rng: () => number = Math.random) {
  return rng() * (max - min) + min
}

export function randInt(min: number, max: number, rng: () => number = Math.random) {
  return Math.floor(rand(min, max + 1, rng))
}

export function pick<T>(arr: T[], rng: () => number = Math.random): T {
  return arr[randInt(0, arr.length - 1, rng)]
}

export function uid(rng: () => number = Math.random) {
  return rng().toString(36).slice(2, 10)
}

const podHashes = (rng: () => number) => `${uid(rng).slice(0, 5)}-${uid(rng).slice(0, 5)}`

export function makeNodes(rng: () => number = Math.random): Node[] {
  const roles = ['control-plane', 'worker', 'worker', 'worker', 'worker']
  return Array.from({ length: 5 }).map((_, i) => ({
    id: `node-${i}`,
    name: `ip-10-0-${randInt(1, 250, rng)}-${randInt(1, 250, rng)}`,
    status: i === 4 && rng() > 0.7 ? 'NotReady' : 'Ready',
    role: roles[i],
    cpuUsage: rand(18, 78, rng),
    memoryUsage: rand(28, 82, rng),
    diskUsage: rand(20, 68, rng),
    pods: randInt(8, 26, rng),
    kubeVersion: KUBE_VERSION,
  }))
}

export function makePods(nodes: Node[], count = 42, rng: () => number = Math.random): Pod[] {
  return Array.from({ length: count }).map(() => {
    const app = pick(APPS, rng)
    const roll = rng()
    let status: PodStatus = 'Running'
    let crashLoop = false
    let restarts = randInt(0, 3, rng)

    if (roll > 0.94) {
      status = 'Failed'
      crashLoop = true
      restarts = randInt(5, 24, rng)
    } else if (roll > 0.88) {
      status = 'Pending'
    } else if (roll > 0.86) {
      status = 'Unknown'
    } else if (roll > 0.84) {
      status = 'Succeeded'
    }

    return {
      id: uid(rng),
      name: `${app}-${podHashes(rng)}`,
      namespace: pick(NAMESPACES, rng),
      node: pick(nodes, rng).name,
      status,
      restarts,
      cpu: Math.round(rand(10, 480, rng)),
      memory: Math.round(rand(32, 1024, rng)),
      age: `${randInt(1, 30, rng)}d`,
      ready: status === 'Running' ? '1/1' : '0/1',
      crashLoop,
    }
  })
}

export function makeNamespaces(pods: Pod[], rng: () => number = Math.random): NamespaceInsight[] {
  return NAMESPACES.map((name) => {
    const nsPods = pods.filter((p) => p.namespace === name)
    const cpuLimit = randInt(2000, 8000, rng)
    const memLimit = randInt(4096, 16384, rng)
    const usedCpu = nsPods.reduce((s, p) => s + p.cpu, 0)
    const usedMem = nsPods.reduce((s, p) => s + p.memory, 0)
    return {
      name,
      pods: nsPods.length,
      cpu: Math.min(100, Math.round((usedCpu / cpuLimit) * 100)),
      memory: Math.min(100, Math.round((usedMem / memLimit) * 100)),
      cpuLimit,
      memLimit,
    }
  })
}

const LOG_TEMPLATES: Record<LogLevel, string[]> = {
  INFO: [
    'Successfully assigned pod to node',
    'Started container successfully',
    'Readiness probe succeeded',
    'Scaled replica set to {n} replicas',
    'Established connection to upstream',
    'Reconcile loop completed in {n}ms',
  ],
  DEBUG: [
    'Cache hit ratio at {n}%',
    'Heartbeat received from controller',
    'GC pause {n}ms',
    'Flushing metrics batch of {n} samples',
    'Lease renewed for leader election',
  ],
  WARN: [
    'Liveness probe delayed, retrying',
    'Memory usage at {n}% of limit',
    'Slow query detected ({n}ms)',
    'Rate limit threshold approaching',
    'Disk pressure detected on node',
  ],
  ERROR: [
    'CrashLoopBackOff: container failed to start',
    'Failed to pull image: connection timeout',
    'OOMKilled: container exceeded memory limit',
    'Readiness probe failed with status 503',
    'Connection refused to database backend',
    'Failed to mount volume: timeout expired',
  ],
}

export function makeLog(
  pods: Pod[],
  forceLevel?: LogLevel,
  rng: () => number = Math.random,
  timestamp = Date.now(),
): LogEntry {
  const roll = rng()
  const level: LogLevel =
    forceLevel ?? (roll > 0.9 ? 'ERROR' : roll > 0.75 ? 'WARN' : roll > 0.45 ? 'DEBUG' : 'INFO')
  const pod = pick(pods, rng)
  const tmpl = pick(LOG_TEMPLATES[level], rng)
  const message = tmpl.replace('{n}', String(randInt(2, 980, rng)))

  return {
    id: uid(rng),
    ts: timestamp,
    level,
    namespace: pod.namespace,
    pod: pod.name,
    message,
  }
}

export function makeInitialLogs(pods: Pod[], count = 60, rng: () => number = Math.random): LogEntry[] {
  return Array.from({ length: count })
    .map((_, i) =>
      makeLog(pods, undefined, rng, INITIAL_TS - (count - i) * randInt(400, 1600, rng)),
    )
    .sort((a, b) => a.ts - b.ts)
}

export function makeSeries(points = 30, rng: () => number = Math.random): MetricPoint[] {
  let cpu = rand(35, 55, rng)
  let mem = rand(45, 65, rng)
  let net = rand(40, 120, rng)

  return Array.from({ length: points }).map((_, i) => {
    cpu = clamp(cpu + rand(-6, 6, rng), 12, 95)
    mem = clamp(mem + rand(-4, 5, rng), 20, 95)
    net = clamp(net + rand(-22, 24, rng), 8, 320)
    const t = new Date(INITIAL_TS - (points - i) * 2000)
    return {
      t: t.toISOString().slice(11, 19),
      cpu: Math.round(cpu),
      memory: Math.round(mem),
      network: Math.round(net),
    }
  })
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export function nextSeriesPoint(prev: MetricPoint): MetricPoint {
  return {
    t: new Date().toISOString().slice(11, 19),
    cpu: Math.round(clamp(prev.cpu + rand(-7, 7), 12, 96)),
    memory: Math.round(clamp(prev.memory + rand(-5, 6), 20, 96)),
    network: Math.round(clamp(prev.network + rand(-26, 28), 6, 340)),
  }
}

export function makeAlerts(rng: () => number = Math.random): Alert[] {
  const seed: Omit<Alert, 'id' | 'ts'>[] = [
    {
      severity: 'critical',
      state: 'active',
      title: 'Pod CrashLoopBackOff',
      description: 'payments-worker restarting repeatedly in production namespace.',
      source: 'production/payments-worker',
    },
    {
      severity: 'critical',
      state: 'active',
      title: 'Node NotReady',
      description: 'Worker node stopped reporting heartbeats for 90s.',
      source: 'node/ip-10-0-44-12',
    },
    {
      severity: 'warning',
      state: 'active',
      title: 'High Memory Usage',
      description: 'Memory utilization above 85% on monitoring namespace.',
      source: 'monitoring/prometheus',
    },
    {
      severity: 'warning',
      state: 'active',
      title: 'CPU Throttling',
      description: 'api-gateway CPU usage sustained above 80% for 5m.',
      source: 'production/api-gateway',
    },
    {
      severity: 'info',
      state: 'resolved',
      title: 'Deployment Scaled',
      description: 'web-frontend scaled from 3 to 5 replicas.',
      source: 'production/web-frontend',
    },
    {
      severity: 'warning',
      state: 'resolved',
      title: 'Disk Pressure Cleared',
      description: 'Disk usage dropped below threshold after log rotation.',
      source: 'node/ip-10-0-12-88',
    },
  ]

  return seed.map((a, i) => ({ ...a, id: uid(rng), ts: INITIAL_TS - i * randInt(120000, 900000, rng) }))
}

export function computeHealth(pods: Pod[], nodes: Node[], alerts: Alert[]) {
  const failedPods = pods.filter((p) => p.status === 'Failed').length
  const highCpuAlerts = alerts.filter(
    (a) => a.state === 'active' && a.title.toLowerCase().includes('cpu'),
  ).length
  const memorySpikes = alerts.filter(
    (a) => a.state === 'active' && a.title.toLowerCase().includes('memory'),
  ).length
  const nodeFailures = nodes.filter((n) => n.status === 'NotReady').length
  const penalty = failedPods * 3 + highCpuAlerts * 5 + memorySpikes * 5 + nodeFailures * 8
  return clamp(Math.round(100 - penalty), 0, 100)
}

export function healthStatus(score: number) {
  if (score >= 90) return { label: 'Excellent', color: 'var(--success)' }
  if (score >= 75) return { label: 'Stable', color: 'var(--info)' }
  if (score >= 50) return { label: 'Warning', color: 'var(--warning)' }
  return { label: 'Critical', color: 'var(--error)' }
}
