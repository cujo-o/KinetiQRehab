function scoreColor(score) {
  if (score >= 85) return "text-green-600";
  if (score >= 65) return "text-yellow-600";
  return "text-red-600";
}

function fmtDuration(secs) {
  return `${Math.floor(secs / 60)}m ${secs % 60}s`;
}

export default function SessionHistory({ sessions }) {
  if (!sessions?.length) return <p className="text-sm text-[var(--color-text)] py-3">No sessions recorded yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {["Date", "Exercise", "Sets · Reps", "Duration", "Score"].map(h => (
              <th key={h} className="text-left px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] border-b border-[var(--color-border)]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sessions.map(s => (
            <tr key={s.id} className="hover:bg-[var(--color-code-bg)] transition-colors">
              <td className="px-3 py-2.5 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{s.date}</td>
              <td className="px-3 py-2.5 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{s.exercise}</td>
              <td className="px-3 py-2.5 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{s.sets} × {s.reps}</td>
              <td className="px-3 py-2.5 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{fmtDuration(s.duration)}</td>
              <td className="px-3 py-2.5 border-b border-[var(--color-border)]">
                <span className={`font-semibold tabular-nums ${scoreColor(s.score)}`}>{s.score}%</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
