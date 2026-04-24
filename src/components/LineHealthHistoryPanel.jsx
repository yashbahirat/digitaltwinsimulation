import { motion } from 'framer-motion'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const formatTime = (timestamp) =>
  new Date(timestamp).toLocaleTimeString('en-US', {
    hour12: false,
    minute: '2-digit',
    second: '2-digit',
  })

const buildPath = (points, width, height) => {
  if (!points.length) return ''

  return points
    .map((point, index) => {
      const x = (index / Math.max(points.length - 1, 1)) * width
      const ratio = clamp(point.value / 100, 0, 1)
      const y = height - ratio * height
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')
}

export default function LineHealthHistoryPanel({ lineHealthHistory }) {
  const width = 720
  const height = 130
  const path = buildPath(lineHealthHistory, width, height)

  const latest = lineHealthHistory.at(-1)?.value ?? 0
  const min = Math.min(...lineHealthHistory.map((entry) => entry.value))
  const max = Math.max(...lineHealthHistory.map((entry) => entry.value))

  const recent = [...lineHealthHistory].slice(-10).reverse()

  return (
    <div className="panel p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">Line Health History</p>
          <h3 className="font-display text-xl text-white">5-Minute Score Sparkline</h3>
        </div>

        <div className="grid grid-cols-3 gap-2 text-right text-xs">
          <div className="rounded border border-cyan-700/40 bg-slate-950/80 px-3 py-2">
            <p className="uppercase tracking-[0.2em] text-cyan-300/70">Latest</p>
            <p className="font-display text-lg text-white">{Math.round(latest)}</p>
          </div>
          <div className="rounded border border-cyan-700/40 bg-slate-950/80 px-3 py-2">
            <p className="uppercase tracking-[0.2em] text-cyan-300/70">Min</p>
            <p className="font-display text-lg text-white">{Math.round(min)}</p>
          </div>
          <div className="rounded border border-cyan-700/40 bg-slate-950/80 px-3 py-2">
            <p className="uppercase tracking-[0.2em] text-cyan-300/70">Max</p>
            <p className="font-display text-lg text-white">{Math.round(max)}</p>
          </div>
        </div>
      </div>

      <div className="rounded border border-cyan-900/45 bg-slate-950/70 p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-[130px] w-full">
          <defs>
            <linearGradient id="line-health-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.2, 0.4, 0.6, 0.8].map((line) => (
            <line
              key={line}
              x1="0"
              x2={width}
              y1={line * height}
              y2={line * height}
              stroke="rgba(103,232,249,0.18)"
              strokeWidth="1"
            />
          ))}

          <path d={`${path} L ${width} ${height} L 0 ${height} Z`} fill="url(#line-health-grad)" />

          <motion.path
            d={path}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </svg>
      </div>

      <div className="mt-3 max-h-40 space-y-2 overflow-auto pr-1 text-xs">
        {recent.map((entry) => (
          <div
            key={entry.t}
            className="flex items-center justify-between rounded border border-cyan-900/45 bg-slate-950/70 px-3 py-2 text-slate-200"
          >
            <p className="uppercase tracking-[0.2em] text-cyan-300/75">{formatTime(entry.t)}</p>
            <p className="font-display text-sm text-white">Score {Math.round(entry.value)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
