import { useParams, useNavigate, Link } from "react-router-dom";
import { MOCK_EXERCISES, MOCK_SESSION_RESULT } from "../data/mockData";

export default function ExerciseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const exercise = MOCK_EXERCISES.find(e => e.id === id);

  if (!exercise) return (
    <div className="max-w-3xl">
      <p className="text-sm text-[var(--color-text)]">
        Exercise not found. <Link to="/exercises" className="text-[var(--color-accent)]">Back to library</Link>
      </p>
    </div>
  );

  function handleStart() {
    navigate(`/session/${exercise.id}`);
  }

  const rangeLeft = (exercise.targetAngleMin / 180) * 100;
  const rangeWidth = ((exercise.targetAngleMax - exercise.targetAngleMin) / 180) * 100;

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <Link to="/exercises" className="text-sm text-[var(--color-text)] no-underline hover:text-[var(--color-accent)] transition-colors">
        ← Back to library
      </Link>

      {/* Hero card */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden grid md:grid-cols-[260px_1fr]">
        <div className="bg-[var(--color-accent-bg)] min-h-[200px] grid place-items-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--color-accent)] bg-[var(--color-surface)] px-3 py-1.5 rounded-full border border-[var(--color-accent-border)]">
            {exercise.targetJoint}
          </span>
        </div>
        <div className="p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] bg-[var(--color-code-bg)] px-2 py-0.5 rounded">{exercise.category}</span>
            {exercise.dueToday && <span className="text-[11px] font-semibold text-[var(--color-accent)] bg-[var(--color-accent-bg)] px-2 py-0.5 rounded">Due today</span>}
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight">{exercise.name}</h1>
          <p className="text-sm text-[var(--color-text)] leading-relaxed">{exercise.description}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1">
            {[
              ["Sets", exercise.sets],
              ["Reps per set", exercise.reps],
              ["Target joint", exercise.targetJoint],
              ["Range", `${exercise.targetAngleMin}°–${exercise.targetAngleMax}°`],
            ].map(([label, val]) => (
              <div key={label} className="bg-[var(--color-bg)] rounded-lg px-2.5 py-2 flex flex-col gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text)]">{label}</span>
                <span className="text-base font-bold text-[var(--color-text-h)] tabular-nums">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Instructions + tips */}
      <div className="grid md:grid-cols-2 gap-5">
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[var(--color-text-h)]">Step-by-step instructions</h2>
          <ol className="list-none p-0 m-0 flex flex-col gap-2.5">
            {exercise.instructions.map((step, i) => (
              <li key={i} className="flex gap-3 items-start text-sm text-[var(--color-text-h)] leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-[var(--color-accent-bg)] text-[var(--color-accent)] text-xs font-bold grid place-items-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[var(--color-text-h)]">Tips for best results</h2>
          <ul className="list-none p-0 m-0 flex flex-col gap-2">
            {exercise.tips.map((tip, i) => (
              <li key={i} className="text-sm text-[var(--color-text-h)] leading-relaxed pl-4 relative before:content-['→'] before:absolute before:left-0 before:text-[var(--color-accent)] before:text-xs">
                {tip}
              </li>
            ))}
          </ul>

          {/* Range bar */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-3.5 mt-1 flex flex-col gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] m-0">Prescribed movement range</p>
            <div className="h-2 bg-[var(--color-border)] rounded-full relative overflow-hidden">
              <div
                className="absolute top-0 h-full bg-[var(--color-accent)] rounded-full"
                style={{ left: `${rangeLeft}%`, width: `${rangeWidth}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-[var(--color-text)]">
              <span>0°</span>
              <span className="font-semibold text-[var(--color-accent)]">{exercise.targetAngleMin}°–{exercise.targetAngleMax}°</span>
              <span>180°</span>
            </div>
          </div>
        </section>
      </div>

      {/* Start bar */}
      <div className="flex items-center justify-between gap-4 bg-[var(--color-surface)] border border-[var(--color-accent-border)] rounded-xl px-5 py-4 flex-wrap">
        <div>
          <p className="text-base font-semibold text-[var(--color-text-h)] mb-0.5">Ready to begin?</p>
          <p className="text-sm text-[var(--color-text)]">Make sure your camera can see your full body before starting.</p>
        </div>
        <button
          onClick={handleStart}
          className="px-6 py-2.5 bg-[var(--color-accent)] text-white rounded-xl text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity border-0 whitespace-nowrap"
        >
          Start exercise session
        </button>
      </div>
    </div>
  );
}
