export default function ProgressCard({ label, value, sub, accent }) {
  return (
    <div className={`rounded-xl border p-4 flex flex-col gap-1 ${accent ? "bg-[var(--color-accent-bg)] border-[var(--color-accent-border)]" : "bg-[var(--color-surface)] border-[var(--color-border)]"}`}>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)]">{label}</span>
      <span className={`text-2xl font-bold tabular-nums leading-tight ${accent ? "text-[var(--color-accent)]" : "text-[var(--color-text-h)]"}`}>{value}</span>
      {sub && <span className="text-xs text-[var(--color-text)]">{sub}</span>}
    </div>
  );
}
