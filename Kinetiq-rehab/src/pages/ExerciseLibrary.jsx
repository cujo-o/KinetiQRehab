import { useState } from "react";
import { Link } from "react-router-dom";
import { MOCK_EXERCISES } from "../data/mockData";

const CATEGORIES = ["All", ...Array.from(new Set(MOCK_EXERCISES.map(e => e.category)))];

export default function ExerciseLibrary() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const visible = MOCK_EXERCISES.filter(e =>
    (filter === "All" || e.category === filter) &&
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">Exercise Library</h1>
        <p className="text-sm text-[var(--color-text)]">Select an exercise to view instructions and start your session.</p>
      </div>

      <div className="flex flex-wrap gap-2.5 items-center">
        <input
          type="search"
          placeholder="Search exercises…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search exercises"
          className="px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-[var(--color-surface)] text-[var(--color-text-h)] outline-none focus:border-[var(--color-accent)] transition-colors w-52"
        />
        <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Filter by category">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all
                ${filter === cat
                  ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-white"
                  : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-accent-border)] hover:text-[var(--color-accent)]"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-[var(--color-text)]">No exercises match your search.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {visible.map(ex => (
            <Link
              key={ex.id}
              to={`/exercises/${ex.id}`}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden no-underline flex flex-col hover:shadow-md hover:border-[var(--color-accent-border)] transition-all"
            >
              {/* Image placeholder */}
              <div className="h-36 bg-[var(--color-accent-bg)] grid place-items-center">
                <span className="text-xs font-bold uppercase tracking-widest text-[var(--color-accent)] bg-[var(--color-surface)] px-3 py-1 rounded-full border border-[var(--color-accent-border)]">
                  {ex.targetJoint}
                </span>
              </div>

              <div className="p-4 flex flex-col gap-1.5 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] bg-[var(--color-code-bg)] px-2 py-0.5 rounded">
                    {ex.category}
                  </span>
                  {ex.dueToday && (
                    <span className="text-[11px] font-semibold text-[var(--color-accent)] bg-[var(--color-accent-bg)] px-2 py-0.5 rounded">
                      Due today
                    </span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-[var(--color-text-h)] m-0">{ex.name}</h2>
                <p className="text-xs text-[var(--color-text)] leading-relaxed line-clamp-2">{ex.description}</p>
                <div className="flex justify-between text-xs text-[var(--color-text)] mt-2 pt-2.5 border-t border-[var(--color-border)]">
                  <span>{ex.sets} sets · {ex.reps} reps</span>
                  <span>{ex.targetAngleMin}–{ex.targetAngleMax}°</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
