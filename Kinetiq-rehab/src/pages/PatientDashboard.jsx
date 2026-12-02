import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "../context/AuthContext";
import ExerciseCard from "../components/patient/ExerciseCard";
import ProgressCard from "../components/patient/ProgressCard";
import SessionHistory from "../components/patient/SessionHistory";
import { MOCK_EXERCISES, MOCK_SESSIONS, MOCK_WEEKLY_PROGRESS, MOCK_APPOINTMENTS } from "../data/mockData";

export default function PatientDashboard() {
  const { user } = useAuth();
  const todayExercises = MOCK_EXERCISES.filter(e => e.dueToday);
  const avgScore = Math.round(MOCK_SESSIONS.reduce((s, v) => s + v.score, 0) / MOCK_SESSIONS.length);

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">
          Good morning, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-[var(--color-text)]">
          You have {todayExercises.length} exercise{todayExercises.length !== 1 ? "s" : ""} due today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <ProgressCard label="Sessions this week" value="5" sub="Target: 6" />
        <ProgressCard label="Avg form score" value={`${avgScore}%`} sub="Last 5 sessions" accent />
        <ProgressCard label="Current streak" value="5 days" sub="Keep it up!" />
        <ProgressCard label="Exercises assigned" value={MOCK_EXERCISES.length} sub="By Dr. Fatima Nkosi" />
      </div>

      {/* Today's exercises */}
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-[var(--color-text-h)]">Today's exercises</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
          {MOCK_EXERCISES.map(ex => <ExerciseCard key={ex.id} exercise={ex} />)}
        </div>
      </section>

      {/* Weekly chart */}
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-[var(--color-text-h)]">Weekly progress</h2>
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={MOCK_WEEKLY_PROGRESS} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => [`${v}%`, "Score"]} contentStyle={{ fontSize: "0.8rem" }} />
              <Area type="monotone" dataKey="score" stroke="var(--color-accent)" strokeWidth={2} fill="url(#scoreGrad)" dot={{ r: 3, fill: "var(--color-accent)" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Appointments + sessions */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6">
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-[var(--color-text-h)]">Upcoming appointments</h2>
          <div className="flex flex-col gap-2">
            {MOCK_APPOINTMENTS.map(a => (
              <div key={a.id} className="flex items-center gap-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-3.5 py-3">
                <div className="flex flex-col items-center bg-[var(--color-accent-bg)] rounded-lg px-2.5 py-1.5 min-w-[44px]">
                  <span className="text-xs font-bold text-[var(--color-accent)]">
                    {new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </span>
                  <span className="text-[10px] text-[var(--color-text)]">{a.time}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text-h)] m-0">{a.type}</p>
                  <p className="text-xs text-[var(--color-text)] m-0">{a.clinician}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-[var(--color-text-h)]">Recent sessions</h2>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl">
            <SessionHistory sessions={MOCK_SESSIONS.slice(0, 4)} />
          </div>
        </section>
      </div>
    </div>
  );
}
