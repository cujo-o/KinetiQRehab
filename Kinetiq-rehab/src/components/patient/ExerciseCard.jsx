import { useNavigate } from "react-router-dom";

export default function ExerciseCard({ exercise }) {
  const navigate = useNavigate();
  return (
    <div className={`bg-[var(--color-surface)] rounded-xl border flex flex-col gap-2 p-4 transition-shadow hover:shadow-md ${exercise.dueToday ? "border-[var(--color-accent-border)]" : "border-[var(--color-border)]"}`}>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] bg-[var(--color-code-bg)] px-2 py-0.5 rounded">
          {exercise.category}
        </span>
        {exercise.dueToday && (
          <span className="text-[11px] font-semibold text-[var(--color-accent)] bg-[var(--color-accent-bg)] px-2 py-0.5 rounded">
            Due today
          </span>
        )}
      </div>
      <h3 className="text-base font-semibold text-[var(--color-text-h)] m-0">{exercise.name}</h3>
      <p className="text-xs text-[var(--color-text)]">{exercise.sets} sets · {exercise.reps} reps · {exercise.targetAngleMin}–{exercise.targetAngleMax}°</p>
      <button
        onClick={() => navigate(`/session/${exercise.id}`)}
        className="mt-1 self-start px-3 py-2 bg-[var(--color-accent)] text-white text-xs font-medium rounded-lg cursor-pointer hover:opacity-90 transition-opacity border-0"
      >
        Start exercise
      </button>
    </div>
  );
}
