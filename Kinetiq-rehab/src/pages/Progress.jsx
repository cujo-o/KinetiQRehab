import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { sessionService } from "../services/sessionService";
import { MOCK_EXERCISES } from "../data/mockData";
import { Link } from "react-router-dom";

function scoreColor(score) {
  if (score >= 85) return "#16a34a";
  if (score >= 65) return "#ca8a04";
  return "#dc2626";
}

export default function Progress() {
  const [sessions, setSessions] = useState([]);
  const [weekly, setWeekly] = useState([]);

  useEffect(() => {
    setSessions(sessionService.getSessions());
    setWeekly(sessionService.getWeeklyProgress());
  }, []);

  const totalSessions = sessions.length;
  const avgScore = totalSessions
    ? Math.round(sessions.reduce((s, v) => s + v.score, 0) / totalSessions)
    : 0;
  const streak = weekly.filter(d => d.count > 0).length;

  // Per-exercise summary
  const exerciseSummary = MOCK_EXERCISES.map(ex => {
    const exSessions = sessions.filter(s => s.exerciseId === ex.id);
    const avg = exSessions.length
      ? Math.round(exSessions.reduce((s, v) => s + v.score, 0) / exSessions.length)
      : 0;
    return { name: ex.name, sessions: exSessions.length, avg };
  }).filter(e => e.sessions > 0);

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">Progress</h1>
        <p className="text-sm text-[var(--color-text)]">Your rehabilitation performance over time.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Total sessions", totalSessions],
          ["Avg form score", totalSessions ? `${avgScore}%` : "—"],
          ["Active days (7d)", streak],
        ].map(([label, val]) => (
          <div key={label} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text)]">{label}</span>
            <span className="text-2xl font-bold tabular-nums text-[var(--color-text-h)]">{val}</span>
          </div>
        ))}
      </div>

      {sessions.length === 0 ? (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-10 text-center">
          <p className="text-sm text-[var(--color-text)] mb-3">Complete your first session to see progress charts.</p>
          <Link to="/exercises" className="text-sm text-[var(--color-accent)] font-medium no-underline">
            Start an exercise →
          </Link>
        </div>
      ) : (
        <>
          {/* Weekly area chart */}
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-[var(--color-text-h)]">Weekly form score</h2>
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={weekly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={v => [`${v}%`, "Avg score"]} contentStyle={{ fontSize: "0.8rem" }} />
                  <Area type="monotone" dataKey="score" stroke="var(--color-accent)" strokeWidth={2} fill="url(#wg)" dot={{ r: 3, fill: "var(--color-accent)" }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Per-exercise bar chart */}
          {exerciseSummary.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-[var(--color-text-h)]">Score by exercise</h2>
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={exerciseSummary} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={v => [`${v}%`, "Avg score"]} contentStyle={{ fontSize: "0.8rem" }} />
                    <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
                      {exerciseSummary.map((e, i) => (
                        <Cell key={i} fill={scoreColor(e.avg)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {/* Recent sessions */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--color-text-h)]">Recent sessions</h2>
              <Link to="/sessions" className="text-xs text-[var(--color-accent)] no-underline font-medium">View all</Link>
            </div>
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {["Date", "Exercise", "Reps", "Score"].map(h => (
                      <th key={h} className="text-left px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] border-b border-[var(--color-border)]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sessions.slice(0, 5).map(s => (
                    <tr key={s.id} className="hover:bg-[var(--color-code-bg)] transition-colors">
                      <td className="px-3 py-2.5 text-[var(--color-text)] border-b border-[var(--color-border)]">{s.date}</td>
                      <td className="px-3 py-2.5 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{s.exerciseName}</td>
                      <td className="px-3 py-2.5 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{s.completedReps}</td>
                      <td className="px-3 py-2.5 border-b border-[var(--color-border)]">
                        <span className="font-semibold tabular-nums" style={{ color: scoreColor(s.score) }}>{s.score}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
