import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { sessionService } from "../services/sessionService";
import { MOCK_EXERCISES } from "../data/mockData";

const STATUS_STYLE = {
  completed: "bg-green-50 text-green-700 border-green-200",
  partial:   "bg-yellow-50 text-yellow-700 border-yellow-200",
  stopped:   "bg-red-50 text-red-600 border-red-200",
};

function fmtDuration(secs) {
  return `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
}

export default function SessionHistoryPage() {
  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    setSessions(sessionService.getSessions());
  }, []);

  const visible = filter === "all"
    ? sessions
    : sessions.filter(s => s.exerciseId === filter);

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">Session History</h1>
        <p className="text-sm text-[var(--color-text)]">All your completed exercise sessions.</p>
      </div>

      {/* Filter */}
      <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Filter by exercise">
        <button
          onClick={() => setFilter("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all
            ${filter === "all" ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-accent-border)]"}`}
        >
          All
        </button>
        {MOCK_EXERCISES.map(ex => (
          <button
            key={ex.id}
            onClick={() => setFilter(ex.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all
              ${filter === ex.id ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-accent-border)]"}`}
          >
            {ex.name}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 text-center">
          <p className="text-sm text-[var(--color-text)] mb-3">No sessions recorded yet.</p>
          <Link to="/exercises" className="text-sm text-[var(--color-accent)] font-medium no-underline">
            Start your first exercise →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {visible.map(s => (
            <div key={s.id} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3.5 flex items-center gap-4 flex-wrap">
              {/* Score ring */}
              <div className="relative w-12 h-12 shrink-0">
                <svg viewBox="0 0 48 48" className="w-12 h-12" aria-hidden="true">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-border)" strokeWidth="4" />
                  <circle
                    cx="24" cy="24" r="20" fill="none"
                    stroke="var(--color-accent)" strokeWidth="4"
                    strokeDasharray={2 * Math.PI * 20}
                    strokeDashoffset={2 * Math.PI * 20 * (1 - s.score / 100)}
                    strokeLinecap="round"
                    transform="rotate(-90 24 24)"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[var(--color-text-h)] tabular-nums">
                  {s.score}%
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="text-sm font-semibold text-[var(--color-text-h)] m-0">{s.exerciseName}</p>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${STATUS_STYLE[s.status] ?? STATUS_STYLE.completed}`}>
                    {s.status}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-text)] m-0">
                  {s.date} · {s.completedReps} reps · {s.completedSets} sets · {fmtDuration(s.duration)}
                </p>
              </div>

              <Link
                to="/session-summary"
                state={{ result: s }}
                className="text-xs font-medium text-[var(--color-accent)] no-underline hover:underline whitespace-nowrap"
              >
                View details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
