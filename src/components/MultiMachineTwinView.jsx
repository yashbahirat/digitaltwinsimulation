import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const statusStyle = {
  healthy: 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100',
  warning: 'border-amber-500/50 bg-amber-500/10 text-amber-100',
  critical: 'border-red-500/50 bg-red-500/10 text-red-100',
}

const statusDot = {
  healthy: 'bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.85)]',
  warning: 'bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.8)]',
  critical: 'bg-red-300 shadow-[0_0_12px_rgba(248,113,113,0.85)]',
}

const statusMessages = {
  healthy: 'Subsystem performing within expected tolerance range.',
  warning: 'Performance drift detected. Watch maintenance queue.',
  critical: 'Immediate intervention required to prevent outage.',
}

export default function MultiMachineTwinView({ machines, lineHealthScore }) {
  const [selectedMachineId, setSelectedMachineId] = useState(null)

  const lineStatus =
    lineHealthScore < 40 ? 'critical' : lineHealthScore < 70 ? 'warning' : 'healthy'

  const selectedMachine = useMemo(
    () => machines.find((machine) => machine.id === selectedMachineId) ?? null,
    [machines, selectedMachineId],
  )

  return (
    <div className="panel p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">Multi-Machine Twin</p>
          <h3 className="font-display text-xl text-white">Production Line A Health Grid</h3>
        </div>

        <div className={`rounded border px-3 py-2 text-right ${statusStyle[lineStatus]}`}>
          <p className="text-[11px] uppercase tracking-[0.18em]">Line Health Score</p>
          <p className="font-display text-2xl">{lineHealthScore}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {machines.map((machine) => (
          <button
            key={machine.id}
            type="button"
            onClick={() => setSelectedMachineId(machine.id)}
            className={`rounded border p-3 text-left ${statusStyle[machine.status]} transition-all duration-300 hover:scale-[1.01]`}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-base">{machine.name}</p>
              <span className="text-xs uppercase tracking-[0.2em]">{machine.id}</span>
            </div>

            <div className="mb-3 flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${statusDot[machine.status]}`} />
              <p className="text-xs uppercase tracking-[0.16em]">{machine.status}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded border border-current/35 bg-slate-950/35 px-2 py-1">
                <p className="opacity-75">Temp</p>
                <p className="font-semibold">{machine.temperature.toFixed(1)} deg C</p>
              </div>
              <div className="rounded border border-current/35 bg-slate-950/35 px-2 py-1">
                <p className="opacity-75">Vib</p>
                <p className="font-semibold">{machine.vibration.toFixed(2)} mm/s</p>
              </div>
              <div className="rounded border border-current/35 bg-slate-950/35 px-2 py-1">
                <p className="opacity-75">Score</p>
                <p className="font-semibold">{machine.healthScore}</p>
              </div>
            </div>

            <p className="mt-2 text-[11px] uppercase tracking-[0.18em] opacity-80">
              Click for twin detail
            </p>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {selectedMachine ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.98, opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className={`w-full max-w-2xl rounded-xl border p-5 shadow-[0_24px_80px_rgba(2,6,23,0.7)] ${statusStyle[selectedMachine.status]} backdrop-blur`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] opacity-75">Dedicated Twin Detail</p>
                  <h4 className="font-display text-2xl">{selectedMachine.name}</h4>
                  <p className="text-sm opacity-90">{selectedMachine.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMachineId(null)}
                  className="rounded border border-current/40 px-3 py-1 text-xs uppercase tracking-[0.18em] hover:bg-slate-950/25"
                >
                  Close
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded border border-current/40 bg-slate-950/35 p-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] opacity-75">Health Score</p>
                  <p className="font-display text-3xl">{selectedMachine.healthScore}</p>
                </div>
                <div className="rounded border border-current/40 bg-slate-950/35 p-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] opacity-75">Temperature</p>
                  <p className="font-display text-3xl">{selectedMachine.temperature.toFixed(1)}</p>
                  <p className="text-xs opacity-80">deg C</p>
                </div>
                <div className="rounded border border-current/40 bg-slate-950/35 p-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] opacity-75">Vibration</p>
                  <p className="font-display text-3xl">{selectedMachine.vibration.toFixed(2)}</p>
                  <p className="text-xs opacity-80">mm/s</p>
                </div>
              </div>

              <div className="mt-4 rounded border border-current/35 bg-slate-950/30 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.2em] opacity-75">Twin Health Envelope</p>
                  <p className="text-xs uppercase tracking-[0.2em]">{selectedMachine.status}</p>
                </div>
                <div className="h-3 overflow-hidden rounded bg-slate-950/45">
                  <motion.div
                    className="h-full bg-current/70"
                    initial={{ width: 0 }}
                    animate={{ width: `${selectedMachine.healthScore}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  />
                </div>
                <p className="mt-2 text-sm opacity-90">{statusMessages[selectedMachine.status]}</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
