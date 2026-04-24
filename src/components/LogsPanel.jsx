export default function LogsPanel({ logs }) {
  return (
    <div className="panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">System Logs</p>
          <h3 className="font-display text-xl text-white">Event Timeline</h3>
        </div>
        <span className="rounded border border-cyan-700/40 bg-cyan-500/10 px-2 py-1 text-xs text-cyan-100">
          {logs.length} entries
        </span>
      </div>

      <div className="max-h-[320px] space-y-2 overflow-auto pr-1 text-sm">
        {logs.map((log) => (
          <div
            key={log.id}
            className={`rounded border px-3 py-2 ${
              log.level === 'critical'
                ? 'border-red-500/40 bg-red-500/10 text-red-100'
                : log.level === 'warning'
                  ? 'border-amber-500/45 bg-amber-500/10 text-amber-100'
                  : 'border-cyan-900/45 bg-slate-950/70 text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-current/70">
              <span>{log.level}</span>
              <span>{log.timestamp}</span>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed">{log.message}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
