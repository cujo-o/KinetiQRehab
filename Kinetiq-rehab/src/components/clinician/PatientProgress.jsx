import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import SessionHistory from "../patient/SessionHistory";

export default function PatientProgress({ patient }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] mb-2">Weekly form score</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={patient.weeklyProgress} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.25} />
                <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={v => [`${v}%`, "Score"]} contentStyle={{ fontSize: "0.8rem" }} />
            <Area type="monotone" dataKey="score" stroke="var(--color-accent)" strokeWidth={2} fill="url(#pg)" dot={{ r: 3, fill: "var(--color-accent)" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)]">Session history</p>
      <SessionHistory sessions={patient.sessions} />
    </div>
  );
}
