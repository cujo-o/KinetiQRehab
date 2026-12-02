import { useLocation, useNavigate, Link } from "react-router-dom";
import { MOCK_SESSION_RESULT } from "../data/mockData";

const STATUS_CONFIG = {
  completed: { label: "Session completed",      cls: "bg-green-50 border-green-200 text-green-700",  dot: "bg-green-600" },
  partial:   { label: "Partially completed",    cls: "bg-yellow-50 border-yellow-200 text-yellow-700", dot: "bg-yellow-500" },
  stopped:   { label: "Session stopped early",  cls: "bg-red-50 border-red-200 text-red-600",         dot: "bg-red-600" },
};

const FEEDBACK_STYLE = {
  good: { icon: "✓", bg: "bg-green-100",  text: "text-green-700" },
  warn: { icon: "!",  bg: "bg-yellow-100", text: "text-yellow-700" },
  info: { icon: "i",  bg: "bg-blue-100",   text: "text-blue-700" },
};

function fmtDuration(secs) {
  return `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
}

export default function SessionSummary() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result ?? MOCK_SESSION_RESULT;
  const status = STATUS_CONFIG[result.status] ?? STATUS_CONFIG.completed;
  const total = result.targetSets * result.targetReps;
  const completionPct = Math.round((result.completedReps / total) * 100);
  const circumference = 2 * Math.PI * 34;

  return (
    <div className="flex flex-col gap-5 max-w-xl">
      {/* Status banner */}
      <div className={`flex items-center gap-2 px-3.5 py-2.5 border rounded-xl text-sm font-semibold ${status.cls}`}>
        <span className={`w-2 h-2 rounded-full shrink-0 ${status.dot}`} />
        {status.label}
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-0.5">{result.exerciseName}</h1>
        <p className="text-sm text-[var(--color-text)]">Session summary</p>
      </div>

      {/* Score + stats */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 flex items-center gap-6 flex-wrap">
        {/* SVG ring */}
        <div className="relative w-20 h-20 shrink-0">
          <svg viewBox="0 0 80 80" className="w-20 h-20" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="var(--color-border)" strokeWidth="7" />
            <circle
              cx="40" cy="40" r="34" fill="none"
              stroke="var(--color-accent)" strokeWidth="7"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - result.score / 100)}
              strokeLinecap="round"
              transform="rotate(-90 40 40)"
            />
          </svg>
          <div className="absolute inset-0 flex items-baseline justify-center gap-px">
            <span className="text-xl font-bold text-[var(--color-text-h)] tabular-nums">{result.score}</span>
            <span className="text-xs text-[var(--color-text)] font-medium">%</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 flex-1 min-w-0">
          {[
            ["Completed reps", `${result.completedReps} / ${total}`],
            ["Sets completed", `${result.completedSets} / ${result.targetSets}`],
            ["Incomplete reps", result.incompleteReps, result.incompleteReps > 0 ? "text-yellow-600" : ""],
            ["Duration", fmtDuration(result.duration)],
            ["Completion", `${completionPct}%`],
          ].map(([label, val, extra = ""]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text)]">{label}</span>
              <span className={`text-lg font-bold text-[var(--color-text-h)] tabular-nums ${extra}`}>{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Completion bar */}
      <div className="flex flex-col gap-1.5">
        <div className="h-2 bg-[var(--color-border)] rounded-full overflow-hidden">
          <div className="h-full bg-[var(--color-accent)] rounded-full transition-all duration-500" style={{ width: `${completionPct}%` }} />
        </div>
        <p className="text-xs text-[var(--color-text)]">{completionPct}% of prescribed session completed</p>
      </div>

      {/* Feedback */}
      <section className="flex flex-col gap-2.5">
        <h2 className="text-sm font-semibold text-[var(--color-text-h)]">Movement feedback</h2>
        {result.feedbackItems.map((item, i) => {
          const s = FEEDBACK_STYLE[item.type];
          return (
            <div key={i} className="flex items-start gap-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3.5 py-3">
              <span className={`w-6 h-6 rounded-full grid place-items-center text-xs font-bold shrink-0 ${s.bg} ${s.text}`}>
                {s.icon}
              </span>
              <p className="text-sm text-[var(--color-text-h)] leading-relaxed m-0">{item.text}</p>
            </div>
          );
        })}
      </section>

      {/* Actions */}
      <div className="flex gap-2.5 flex-wrap pt-1">
        <button
          onClick={() => navigate(`/exercises/${result.exerciseId}`)}
          className="px-5 py-2.5 border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)] text-[var(--color-text-h)] text-sm font-medium cursor-pointer hover:bg-[var(--color-code-bg)] transition-colors"
        >
          Repeat exercise
        </button>
        <Link
          to="/dashboard"
          className="px-5 py-2.5 bg-[var(--color-accent)] text-white rounded-xl text-sm font-medium no-underline hover:opacity-90 transition-opacity"
        >
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}
