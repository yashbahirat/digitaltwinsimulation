const MODES = [
  {
    key: 'normal',
    title: 'Normal Mode',
    description: 'Stable production profile with healthy thermal envelope.',
  },
  {
    key: 'stress',
    title: 'Stress Mode',
    description: 'Higher throughput load for accelerated wear simulation.',
  },
  {
    key: 'failure',
    title: 'Failure Mode',
    description: 'Extreme anomaly profile for fault response drills.',
  },
]

export default function ModeControls({ activeMode, onModeChange }) {
  return (
    <div className="panel p-5">
      <div className="mb-4">
        <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">Simulation Controls</p>
        <h3 className="font-display text-xl text-white">Operator Command Console</h3>
      </div>

      <div className="grid gap-3">
        {MODES.map((mode) => {
          const isActive = mode.key === activeMode
          return (
            <button
              key={mode.key}
              type="button"
              onClick={() => onModeChange(mode.key)}
              className={`rounded border px-4 py-3 text-left transition-all duration-300 ${
                isActive
                  ? 'border-cyan-300 bg-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.25)]'
                  : 'border-cyan-900/50 bg-slate-950/70 hover:border-cyan-500/65 hover:bg-cyan-500/10'
              }`}
            >
              <p className="font-display text-lg text-white">{mode.title}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/70">{mode.description}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}
