import { motion } from 'framer-motion'

const nodes = ['Sensors', 'Edge Node', 'Cloud AI', 'Twin Core']

export default function DataFlow({ status }) {
  const pulseColor = status === 'critical' ? 'rgba(248,113,113,0.8)' : status === 'warning' ? 'rgba(250,204,21,0.8)' : 'rgba(45,212,191,0.85)'

  return (
    <div className="panel p-5">
      <div className="mb-4">
        <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">Pipeline Telemetry</p>
        <h3 className="font-display text-xl text-white">Sensor to Intelligence Flow</h3>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {nodes.map((node, index) => (
          <div key={node} className="relative">
            <div className="rounded border border-cyan-700/45 bg-slate-950/80 px-3 py-4 text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-100/70">Stage {index + 1}</p>
              <p className="font-display text-lg text-white">{node}</p>
            </div>

            {index < nodes.length - 1 ? (
              <div className="absolute -right-[12%] top-1/2 hidden h-[2px] w-[24%] -translate-y-1/2 overflow-hidden bg-cyan-400/25 md:block">
                <motion.div
                  className="h-full w-8"
                  style={{ background: `linear-gradient(90deg, transparent, ${pulseColor}, transparent)` }}
                  animate={{ x: ['-100%', '190%'] }}
                  transition={{ repeat: Infinity, duration: 1.6, delay: index * 0.18, ease: 'linear' }}
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
