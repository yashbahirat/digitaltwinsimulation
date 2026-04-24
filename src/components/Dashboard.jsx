import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Gauge from './Gauge'
import DigitalTwin from './DigitalTwin'
import DataFlow from './DataFlow'
import ModeControls from './ModeControls'
import AlertSystem from './AlertSystem'
import LogsPanel from './LogsPanel'
import RecommendationsPanel from './RecommendationsPanel'
import TrendCharts from './TrendCharts'
import MultiMachineTwinView from './MultiMachineTwinView'
import LineHealthHistoryPanel from './LineHealthHistoryPanel'
import { useDigitalTwinSimulation } from '../hooks/useDigitalTwinSimulation'

const formatRul = (secondsLeft) => {
  const sec = Math.max(0, Math.floor(secondsLeft))
  const hours = Math.floor(sec / 3600)
  const minutes = Math.floor((sec % 3600) / 60)
  const seconds = sec % 60

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

const playCriticalAlarm = () => {
  const AudioContextRef = window.AudioContext || window.webkitAudioContext
  if (!AudioContextRef) return

  const ctx = new AudioContextRef()
  const now = ctx.currentTime

  for (let i = 0; i < 3; i += 1) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'square'
    osc.frequency.value = 880 - i * 80

    gain.gain.setValueAtTime(0.0001, now + i * 0.26)
    gain.gain.exponentialRampToValueAtTime(0.24, now + i * 0.26 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.26 + 0.16)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now + i * 0.26)
    osc.stop(now + i * 0.26 + 0.17)
  }
}

export default function Dashboard() {
  const {
    mode,
    setMode,
    status,
    sensorIds,
    temperature,
    vibration,
    failureProbability,
    remainingUsefulLife,
    history,
    machines,
    lineHealthScore,
    lineHealthHistory,
    recommendations,
    logs,
  } = useDigitalTwinSimulation()

  const lastStatus = useRef(status)

  useEffect(() => {
    if (status === 'critical' && lastStatus.current !== 'critical') {
      playCriticalAlarm()
    }

    lastStatus.current = status
  }, [status])

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(45,212,191,0.18),transparent_38%),radial-gradient(circle_at_80%_20%,rgba(56,189,248,0.16),transparent_35%),radial-gradient(circle_at_50%_100%,rgba(244,114,182,0.12),transparent_35%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(2,6,23,0.7)_65%,rgba(2,6,23,0.95)_100%)]" />

      <main className="relative z-10 mx-auto max-w-[1450px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
        <motion.header
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="panel mb-6 flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/65">NEUROFACTORY AI</p>
            <h1 className="font-display text-3xl text-white md:text-4xl">
              Smart Factory Control Room
            </h1>
            <p className="text-sm uppercase tracking-[0.16em] text-slate-300/80">
              Industry 5.0 Digital Twin for Predictive Maintenance with IIoT
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-right text-sm sm:min-w-[330px]">
            <div className="rounded border border-cyan-800/45 bg-slate-950/80 px-3 py-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-300/70">Mode</p>
              <p className="font-display text-lg text-white">{mode.toUpperCase()}</p>
            </div>
            <div className="rounded border border-cyan-800/45 bg-slate-950/80 px-3 py-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-300/70">RUL Timer</p>
              <p className="font-display text-lg text-white">{formatRul(remainingUsefulLife)}</p>
            </div>
          </div>
        </motion.header>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.55 }}
          className="mb-5"
        >
          <AlertSystem status={status} failureProbability={failureProbability} />
        </motion.section>

        <section className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.55 }}
            className="grid gap-5"
          >
            <DataFlow status={status} />

            <div className="grid gap-5 md:grid-cols-2">
              <Gauge
                label="Temperature"
                unit="deg C"
                value={temperature}
                min={30}
                max={130}
                thresholds={{ warning: 78, critical: 92 }}
                sensorId={sensorIds.temperature}
              />
              <Gauge
                label="Vibration"
                unit="mm/s"
                value={vibration}
                min={0}
                max={3.2}
                thresholds={{ warning: 1.35, critical: 2.1 }}
                sensorId={sensorIds.vibration}
              />
            </div>

            <TrendCharts history={history} />

            <MultiMachineTwinView machines={machines} lineHealthScore={lineHealthScore} />

            <LineHealthHistoryPanel lineHealthHistory={lineHealthHistory} />

            <RecommendationsPanel recommendations={recommendations} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.55 }}
            className="grid gap-5"
          >
            <DigitalTwin
              status={status}
              mode={mode}
              failureProbability={failureProbability}
              remainingUsefulLife={remainingUsefulLife}
            />
            <ModeControls activeMode={mode} onModeChange={setMode} />
            <LogsPanel logs={logs} />
          </motion.div>
        </section>
      </main>
    </div>
  )
}
