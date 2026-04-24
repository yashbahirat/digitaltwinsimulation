export default function RecommendationsPanel({ recommendations }) {
  return (
    <div className="panel p-5">
      <div className="mb-4">
        <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-300/70">AI Recommendations</p>
        <h3 className="font-display text-xl text-white">Predictive Maintenance Actions</h3>
      </div>

      <ul className="space-y-2 text-sm text-slate-200/90">
        {recommendations.map((item) => (
          <li
            key={item}
            className="rounded border border-cyan-900/45 bg-slate-950/70 px-3 py-2"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
