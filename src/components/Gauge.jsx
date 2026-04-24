import { motion } from 'framer-motion'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function Gauge({
  label,
  unit,
  value,
  min,
  max,
  thresholds,
  sensorId,
}) {
  const ratio = clamp((value - min) / (max - min), 0, 1)
  const rotation = -120 + ratio * 240

  const statusColor =
    value >= thresholds.critical ? '#ff5f65' : value >= thresholds.warning ? '#f7cc46' : '#3bf6a1'

  return (
    <div className="panel industrial-grid p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">SCADA Gauge</p>
          <h3 className="font-display text-xl text-white">{label}</h3>
        </div>
        <span className="rounded border border-cyan-400/40 bg-cyan-500/10 px-2 py-1 text-xs font-semibold text-cyan-100">
          {sensorId}
        </span>
      </div>

      <div className="relative mx-auto h-52 w-52">
        <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id={`track-${sensorId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2d4a58" />
              <stop offset="100%" stopColor="#1b2f3a" />
            </linearGradient>
            <linearGradient id={`fill-${sensorId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#35f5d4" />
              <stop offset="65%" stopColor="#f0d45d" />
              <stop offset="100%" stopColor="#ff6d6d" />
            </linearGradient>
          </defs>

          <path
            d="M30 160 A80 80 0 0 1 190 160"
            fill="none"
            stroke={`url(#track-${sensorId})`}
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.8"
          />

          <path
            d="M30 160 A80 80 0 0 1 190 160"
            fill="none"
            stroke={`url(#fill-${sensorId})`}
            strokeWidth="12"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - ratio}
            style={{ transition: 'stroke-dashoffset 0.7s ease' }}
          />

          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const angle = (-120 + tick * 240) * (Math.PI / 180)
            const x1 = 110 + Math.cos(angle) * 70
            const y1 = 160 + Math.sin(angle) * 70
            const x2 = 110 + Math.cos(angle) * 84
            const y2 = 160 + Math.sin(angle) * 84
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#93c5fd"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
            )
          })}
        </svg>

        <motion.div
          className="absolute left-1/2 top-[76%] h-[74px] w-[3px] origin-bottom rounded-full shadow-[0_0_14px_rgba(59,246,161,0.75)]"
          style={{ backgroundColor: statusColor }}
          animate={{ rotate: rotation }}
          transition={{ type: 'spring', stiffness: 60, damping: 14 }}
        />
        <div className="absolute left-1/2 top-[77%] h-4 w-4 -translate-x-1/2 rounded-full border border-slate-300/50 bg-slate-100 shadow-[0_0_16px_rgba(148,163,184,0.5)]" />

        <div className="absolute bottom-7 left-1/2 w-full -translate-x-1/2 text-center">
          <div className="text-4xl font-bold text-white">{value.toFixed(2)}</div>
          <div className="text-xs uppercase tracking-[0.24em] text-cyan-200/70">{unit}</div>
        </div>
      </div>
    </div>
  )
}
