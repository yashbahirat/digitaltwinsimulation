const tone = {
  healthy: {
    badge: 'SYSTEM NOMINAL',
    classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100',
    message: 'All monitored subsystems remain within safety envelope.',
  },
  warning: {
    badge: 'ANOMALY WARNING',
    classes: 'border-amber-400/60 bg-amber-500/15 text-amber-100',
    message: 'Predictive drift detected. Maintenance scheduling recommended.',
  },
  critical: {
    badge: 'CRITICAL ALERT',
    classes: 'border-red-400/70 bg-red-500/20 text-red-100 animate-pulse',
    message: 'Imminent failure risk. Execute emergency mitigation protocol now.',
  },
}

export default function AlertSystem({ status, failureProbability }) {
  const currentTone = tone[status]

  return (
    <div className={`panel p-5 ${currentTone.classes}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl">{currentTone.badge}</h3>
        <span className="rounded border border-current/40 px-2 py-1 text-xs font-semibold uppercase tracking-[0.16em]">
          Risk {Math.round(failureProbability)}%
        </span>
      </div>
      <p className="mt-2 text-sm text-current/90">{currentTone.message}</p>
    </div>
  )
}
