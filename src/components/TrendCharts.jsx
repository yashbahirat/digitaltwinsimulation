import { motion } from 'framer-motion'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const buildPath = (points, min, max, width, height) => {
  if (!points.length) return ''

  return points
    .map((point, index) => {
      const x = (index / Math.max(points.length - 1, 1)) * width
      const ratio = clamp((point.value - min) / (max - min), 0, 1)
      const y = height - ratio * height
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')
}

function MiniChart({ title, points, min, max, unit, color }) {
  const width = 520
  const height = 140
  const path = buildPath(points, min, max, width, height)
  const latest = points.at(-1)?.value ?? 0

  return (
    <div className="rounded border border-cyan-900/45 bg-slate-950/70 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-display text-base text-white">{title}</p>
        <p className="text-sm text-slate-200">
          {latest.toFixed(2)} {unit}
        </p>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-[140px] w-full">
        <defs>
          <linearGradient id={`${title}-grad`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.2, 0.4, 0.6, 0.8].map((line) => (
          <line
            key={line}
            x1="0"
            x2={width}
            y1={line * height}
            y2={line * height}
            stroke="rgba(103,232,249,0.16)"
            strokeWidth="1"
          />
        ))}

        <path
          d={`${path} L ${width} ${height} L 0 ${height} Z`}
          fill={`url(#${title}-grad)`}
          opacity="0.8"
        />

        <motion.path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </svg>

      <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-cyan-300/70">Last 60 seconds</p>
    </div>
  )
}

export default function TrendCharts({ history }) {
  return (
    <div className="panel p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">Historical Trends</p>
          <h3 className="font-display text-xl text-white">Live Sensor Analytics</h3>
        </div>
        <span className="rounded border border-cyan-700/40 bg-cyan-500/10 px-2 py-1 text-xs text-cyan-100">
          Window: 60s
        </span>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <MiniChart
          title="Temperature"
          points={history.temperature}
          min={35}
          max={130}
          unit="deg C"
          color="#34d399"
        />
        <MiniChart
          title="Vibration"
          points={history.vibration}
          min={0}
          max={3.2}
          unit="mm/s"
          color="#fbbf24"
        />
      </div>
    </div>
  )
}
