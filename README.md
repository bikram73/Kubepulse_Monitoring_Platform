
# 🌐 KubePulse Monitoring Platform

KubePulse is a modern Kubernetes observability dashboard built with Next.js, React, and TypeScript. It gives you a real-time view of cluster health, nodes, pods, logs, alerts, and resource usage from a single interface.

The current app runs as a fully interactive **client-side simulation** of a Kubernetes monitoring platform. The dashboard, pods, analytics, logs, and alerts pages all update live with generated cluster data so you can explore the UI without connecting to a real cluster backend.

## ✨ What It Does

- 📊 **Dashboard** - Shows cluster health, active nodes, pod counts, resource usage, and recent alerts.
- 🧩 **Pods** - Displays a searchable inventory of pods with status, namespace, node, CPU, memory, and restart information.
- 📈 **Analytics** - Visualizes CPU, memory, network, heatmaps, namespace comparisons, and node pressure.
- 📝 **Logs** - Streams live Kubernetes-style logs with filters for namespace, severity, and search.
- 🚨 **Alerts** - Surfaces active and resolved alerts with severity, timestamps, and descriptions.
- 🧠 **Health scoring** - Computes an overall cluster health score from pod failures, node readiness, and active alerts.

## 🛠️ Tech Stack

- ⚡ Next.js 16
- ⚛️ React 19
- 🟦 TypeScript
- 🎨 Tailwind CSS
- 📉 Recharts
- 🧰 Lucide React icons
- 🧪 ESLint 9

## 📁 Project Structure

```text
Kube_Pulse_Monitoring_Platform/
├── app/
│   ├── page.tsx              # Landing page
│   ├── dashboard/page.tsx    # Main observability dashboard
│   ├── pods/page.tsx         # Pod inventory and filtering
│   ├── analytics/page.tsx    # Charts and utilization analytics
│   ├── logs/page.tsx         # Live log stream viewer
│   └── alerts/page.tsx       # Alert center
├── components/
│   ├── kube-provider.tsx     # Simulated cluster data provider
│   ├── charts.tsx            # Reusable chart components
│   ├── common.tsx            # Shared panels and stats
│   ├── health-score.tsx      # Health score visualization
│   ├── app-shell.tsx         # App layout shell
│   └── ui/                   # Reusable UI primitives
├── hooks/                    # Shared React hooks
├── lib/
│   ├── mock-data.ts          # Generated pods, nodes, logs, alerts, and metrics
│   ├── types.ts              # Shared TypeScript types
│   └── utils.ts              # Utility helpers
├── styles/                   # Global styling
├── package.json              # Scripts and dependencies
└── README.md                 # Project documentation
```

## 🚀 Getting Started

### 1) Install dependencies

```bash
npm install
```

### 2) Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3) Open the dashboard

Visit [http://localhost:3000/dashboard](http://localhost:3000/dashboard) to see the main monitoring view.

## 📦 Available Scripts

- ▶️ `npm run dev` - Start the development server.
- 🏗️ `npm run build` - Create a production build.
- ▶️ `npm run start` - Start the production server.
- 🔍 `npm run lint` - Run ESLint across the codebase.

## 🧪 How the Data Works

KubePulse currently uses a generated data layer in `components/kube-provider.tsx` and `lib/mock-data.ts`.

- Nodes, pods, alerts, logs, and time-series metrics are created in the browser.
- Values update on intervals to mimic a live cluster.
- This means the app behaves like a real monitoring UI, but it does not require a Kubernetes backend to render.

## 🔧 Configuration Notes

- `app/` contains the route-based UI for the whole platform.
- `components/kube-provider.tsx` is the central state provider for simulated cluster data.
- `lib/mock-data.ts` controls the health score, alerts, logs, and metric generation.
- `next.config.mjs` disables build-time TypeScript blocking and keeps image optimization unbundled for this UI-first demo.

## ✅ Quick Verification

After setup, these are the main checks:

```bash
npm run build
npm run lint
```

## 📝 Notes

- This project was bootstrapped from v0 and customized into a Kubernetes monitoring dashboard.
- The UI is intentionally live-looking and interactive, even though the data source is simulated.
- If you want to connect a real cluster later, the provider layer is the best place to replace the mock data with API calls.
