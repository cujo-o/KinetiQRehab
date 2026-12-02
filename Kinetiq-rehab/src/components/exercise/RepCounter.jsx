function fmtTime(secs) {
  return `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}

export default function RepCounter({ reps, currentSet, targetReps, targetSets, elapsed }) {
  const setReps = reps % targetReps || (reps > 0 && reps % targetReps === 0 ? targetReps : 0);
  const displayReps = reps % targetReps === 0 && reps > 0 ? targetReps : reps % targetReps;

  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        ["Reps", `${displayReps} / ${targetReps}`],
        ["Set",  `${Math.min(currentSet, targetSets)} / ${targetSets}`],
        ["Time", fmtTime(elapsed)],
      ].map(([label, val]) => (
        <div key={label} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3 py-2.5 flex flex-col items-center gap-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text)]">{label}</span>
          <span className="text-xl font-bold tabular-nums text-[var(--color-text-h)]">{val}</span>
        </div>
      ))}
    </div>
  );
}
