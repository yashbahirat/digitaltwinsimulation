import { motion } from 'framer-motion'

const statusStyles = {
  healthy: {
    glow: 'shadow-[0_0_45px_rgba(59,246,161,0.45)]',
    ring: 'border-emerald-300/70',
    core: 'from-emerald-300 via-teal-300 to-cyan-200',
    status: 'HEALTHY',
  },
  warning: {
    glow: 'shadow-[0_0_45px_rgba(250,204,21,0.45)]',
    ring: 'border-amber-300/70',
    core: 'from-amber-300 via-yellow-300 to-orange-300',
    status: 'WARNING',
  },
  critical: {
    glow: 'shadow-[0_0_55px_rgba(248,113,113,0.5)]',
    ring: 'border-red-300/80',
    core: 'from-red-300 via-rose-300 to-orange-300',
    status: 'CRITICAL',
  },
}

export default function DigitalTwin({ status, mode, failureProbability, remainingUsefulLife }) {
  const style = statusStyles[status]

  return (
    <div className="panel industrial-grid p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">Digital Twin Core</p>
          <h3 className="font-display text-xl text-white">Rotor Assembly Model</h3>
        </div>
        <span className={`rounded border px-2 py-1 text-xs font-semibold ${style.ring} bg-slate-950/70 text-slate-100`}>
          {style.status}
        </span>
      </div>

      <div className="relative flex h-[290px] items-center justify-center overflow-hidden rounded-lg border border-cyan-900/60 bg-slate-950/70">
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              'radial-gradient(circle at 20% 20%, rgba(34,211,238,0.35), transparent 55%)',
              'radial-gradient(circle at 80% 50%, rgba(56,189,248,0.3), transparent 58%)',
              'radial-gradient(circle at 30% 80%, rgba(45,212,191,0.28), transparent 60%)',
            ],
          }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.div
          className={`relative h-44 w-44 rounded-full border-2 ${style.ring} ${style.glow}`}
          animate={{ rotate: 360 }}
          transition={{ duration: mode === 'failure' ? 1.2 : mode === 'stress' ? 2.8 : 5.2, repeat: Infinity, ease: 'linear' }}
        >
          <div className={`absolute inset-5 rounded-full bg-gradient-to-br ${style.core} opacity-80`} />
          <motion.div
            className="absolute inset-[-10px] rounded-full border border-cyan-200/25"
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>

        <motion.div
          className="absolute h-64 w-64 rounded-full border border-cyan-400/20"
          animate={{ rotate: -360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded border border-cyan-800/45 bg-slate-950/80 p-3">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/70">Failure Probability</p>
          <p className="font-display text-2xl text-white">{Math.round(failureProbability)}%</p>
        </div>
        <div className="rounded border border-cyan-800/45 bg-slate-950/80 p-3">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/70">Remaining Useful Life</p>
          <p className="font-display text-2xl text-white">{Math.max(0, Math.floor(remainingUsefulLife))}s</p>
        </div>
      </div>
    </div>
  )
}
