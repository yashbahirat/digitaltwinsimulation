import { useEffect, useMemo, useRef, useState } from 'react'

const SIM_MODES = {
  normal: {
    label: 'Normal Mode',
    tempBase: 62,
    vibBase: 0.95,
    tempVariance: 3.5,
    vibVariance: 0.08,
    trend: -0.015,
  },
  stress: {
    label: 'Stress Mode',
    tempBase: 79,
    vibBase: 1.45,
    tempVariance: 6.8,
    vibVariance: 0.21,
    trend: 0.03,
  },
  failure: {
    label: 'Failure Mode',
    tempBase: 98,
    vibBase: 2.22,
    tempVariance: 9.4,
    vibVariance: 0.37,
    trend: 0.06,
  },
}

const SENSOR_IDS = {
  temperature: 'TMP-A17',
  vibration: 'VIB-B08',
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const randomRange = (min, max) => min + Math.random() * (max - min)

const randomPick = (items) => items[Math.floor(Math.random() * items.length)]

const MAX_HISTORY = 60
const LINE_HEALTH_WINDOW_MS = 5 * 60 * 1000

const MACHINE_TEMPLATES = [
  { id: 'MX-101', name: 'Press Cell A', tempOffset: -4, vibOffset: -0.16, sensitivity: 0.92 },
  { id: 'MX-204', name: 'Milling Cell B', tempOffset: 1.5, vibOffset: 0.08, sensitivity: 1.04 },
  { id: 'MX-319', name: 'Welding Cell C', tempOffset: 3.2, vibOffset: 0.15, sensitivity: 1.12 },
  { id: 'MX-406', name: 'Robot Cell D', tempOffset: -1.8, vibOffset: -0.05, sensitivity: 0.97 },
]

const createTimestamp = () =>
  new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

const getHealthStatus = (temperature, vibration) => {
  if (temperature >= 92 || vibration >= 2.1) return 'critical'
  if (temperature >= 78 || vibration >= 1.35) return 'warning'
  return 'healthy'
}

const buildMachineSnapshot = (temperature, vibration, failureProbability, mode) => {
  const machines = MACHINE_TEMPLATES.map((machine) => {
    const machineTemp = clamp(temperature + machine.tempOffset + randomRange(-2.2, 2.2), 35, 130)
    const machineVibration = clamp(vibration + machine.vibOffset + randomRange(-0.12, 0.12), 0.2, 3.2)

    const localRisk = clamp(
      failureProbability * machine.sensitivity +
        (machineTemp - 72) * 0.9 +
        (machineVibration - 1.1) * 28 +
        (mode === 'failure' ? 12 : 0),
      0,
      100,
    )

    const healthScore = clamp(Math.round(100 - localRisk), 0, 100)

    let status = 'healthy'
    if (healthScore < 40) status = 'critical'
    else if (healthScore < 70) status = 'warning'

    return {
      id: machine.id,
      name: machine.name,
      healthScore,
      status,
      temperature: machineTemp,
      vibration: machineVibration,
    }
  })

  const lineHealthScore = Math.round(
    machines.reduce((sum, machine) => sum + machine.healthScore, 0) / machines.length,
  )

  return { machines, lineHealthScore }
}

const getRecommendations = (status, failureProbability, mode, temperature, vibration) => {
  const actions = []

  if (status === 'critical') {
    actions.push('Initiate immediate controlled shutdown of spindle line.')
    actions.push('Dispatch maintenance crew with thermal camera and balancing kit.')
  } else if (status === 'warning') {
    actions.push('Schedule inspection in next maintenance window (under 2 hours).')
    actions.push('Increase telemetry sampling from 1Hz to 4Hz for anomaly confirmation.')
  } else {
    actions.push('Continue autonomous operation and keep condition monitoring active.')
  }

  if (failureProbability > 75) {
    actions.push('Pre-order bearing cartridge and lubrication module proactively.')
  }

  if (temperature > 86) {
    actions.push('Reduce motor duty cycle by 8% and boost coolant flow rate.')
  }

  if (vibration > 1.7) {
    actions.push('Run alignment diagnostics and inspect coupler backlash tolerance.')
  }

  if (mode === 'failure') {
    actions.push('Switch production to parallel line and isolate affected cell.')
  }

  return actions.slice(0, 4)
}

const createInitialData = () => {
  const machineState = buildMachineSnapshot(62, 0.92, 8, 'normal')
  const now = Date.now()

  return {
    mode: 'normal',
    temperature: 62,
    vibration: 0.92,
    failureProbability: 8,
    remainingUsefulLife: 14400,
    status: 'healthy',
    sensorIds: SENSOR_IDS,
    history: {
      temperature: Array.from({ length: MAX_HISTORY }, (_, index) => ({
        t: index,
        value: 62,
      })),
      vibration: Array.from({ length: MAX_HISTORY }, (_, index) => ({
        t: index,
        value: 0.92,
      })),
    },
    machines: machineState.machines,
    lineHealthScore: machineState.lineHealthScore,
    lineHealthHistory: Array.from({ length: 120 }, (_, index) => ({
      t: now - (119 - index) * 2500,
      value: machineState.lineHealthScore,
    })),
    logs: [
      {
        id: 1,
        level: 'info',
        timestamp: createTimestamp(),
        message: 'Digital twin boot sequence complete.',
      },
      {
        id: 2,
        level: 'info',
        timestamp: createTimestamp(),
        message: 'IIoT stream connected to edge orchestrator.',
      },
    ],
  }
}

export function useDigitalTwinSimulation() {
  const [data, setData] = useState(createInitialData)
  const idRef = useRef(3)

  const pushLog = (logs, level, message) => {
    const next = {
      id: idRef.current,
      level,
      timestamp: createTimestamp(),
      message,
    }
    idRef.current += 1
    return [next, ...logs].slice(0, 40)
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setData((current) => {
        const now = Date.now()
        const modeConfig = SIM_MODES[current.mode]

        const nextTemperature = clamp(
          current.temperature +
            randomRange(-modeConfig.tempVariance, modeConfig.tempVariance) +
            modeConfig.trend,
          42,
          126,
        )

        const nextVibration = clamp(
          current.vibration +
            randomRange(-modeConfig.vibVariance, modeConfig.vibVariance) +
            modeConfig.trend * 0.1,
          0.35,
          3.15,
        )

        const tempRisk = clamp((nextTemperature - 55) / 60, 0, 1)
        const vibRisk = clamp((nextVibration - 0.7) / 2.4, 0, 1)
        const modeBias = current.mode === 'normal' ? 0 : current.mode === 'stress' ? 0.12 : 0.28
        const rawFailure = tempRisk * 52 + vibRisk * 48 + modeBias * 100 + randomRange(-4.5, 4.5)
        const nextFailureProbability = clamp(rawFailure, 1, 99)

        const riskDrain =
          0.5 +
          nextFailureProbability * 0.065 +
          (current.mode === 'stress' ? 0.8 : 0) +
          (current.mode === 'failure' ? 2.2 : 0)

        const recoveryBonus = current.mode === 'normal' && nextFailureProbability < 22 ? 0.75 : 0

        const nextRul = clamp(
          current.remainingUsefulLife - riskDrain + recoveryBonus,
          0,
          14400,
        )

        const nextStatus = getHealthStatus(nextTemperature, nextVibration)
        const nextMachineState = buildMachineSnapshot(
          nextTemperature,
          nextVibration,
          nextFailureProbability,
          current.mode,
        )
        let nextLogs = current.logs

        const nextHistory = {
          temperature: [
            ...current.history.temperature.slice(-MAX_HISTORY + 1),
            { t: now, value: nextTemperature },
          ],
          vibration: [
            ...current.history.vibration.slice(-MAX_HISTORY + 1),
            { t: now, value: nextVibration },
          ],
        }

        const nextLineHealthHistory = [
          ...current.lineHealthHistory,
          { t: now, value: nextMachineState.lineHealthScore },
        ].filter((entry) => now - entry.t <= LINE_HEALTH_WINDOW_MS)

        nextLogs = pushLog(nextLogs, 'info', 'Sensor data updated from edge gateway.')

        if (nextStatus === 'warning' && current.status === 'healthy') {
          nextLogs = pushLog(nextLogs, 'warning', 'Anomaly detected: thermal-vibration drift rising.')
        }

        if (nextStatus === 'critical' && current.status !== 'critical') {
          nextLogs = pushLog(nextLogs, 'critical', 'Failure predicted: immediate intervention required.')
        }

        if (Math.random() > 0.9) {
          const randomEvent = randomPick([
            'AI model recalibrated using latest edge batch.',
            'SCADA polling cycle synchronized successfully.',
            'Twin state vector updated for rotor subsystem.',
          ])
          nextLogs = pushLog(nextLogs, 'info', randomEvent)
        }

        return {
          ...current,
          temperature: nextTemperature,
          vibration: nextVibration,
          failureProbability: nextFailureProbability,
          remainingUsefulLife: nextRul,
          status: nextStatus,
          history: nextHistory,
          machines: nextMachineState.machines,
          lineHealthScore: nextMachineState.lineHealthScore,
          lineHealthHistory: nextLineHealthHistory,
          logs: nextLogs,
        }
      })
    }, 900)

    return () => window.clearInterval(timer)
  }, [])

  const setMode = (mode) => {
    if (!SIM_MODES[mode]) return

    setData((current) => {
      const modeLabel = SIM_MODES[mode].label
      const level = mode === 'failure' ? 'critical' : mode === 'stress' ? 'warning' : 'info'
      const logs = pushLog(current.logs, level, `${modeLabel} engaged by operator command.`)

      return {
        ...current,
        mode,
        logs,
      }
    })
  }

  const recommendations = useMemo(
    () =>
      getRecommendations(
        data.status,
        data.failureProbability,
        data.mode,
        data.temperature,
        data.vibration,
      ),
    [data.failureProbability, data.mode, data.status, data.temperature, data.vibration],
  )

  return {
    ...data,
    recommendations,
    setMode,
  }
}
