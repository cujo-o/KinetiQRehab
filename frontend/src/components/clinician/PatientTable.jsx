import { Link } from "react-router-dom";

function adherenceColor(pct) {
  if (pct >= 80) return "text-green-600";
  if (pct >= 50) return "text-yellow-600";
  return "text-red-600";
}

export default function PatientTable({ patients }) {
  if (!patients?.length) return <p className="text-sm text-[var(--color-text)] p-4">No patients assigned yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {["Patient", "Condition", "Last session", "Adherence", ""].map((h, i) => (
              <th key={i} className="text-left px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] border-b border-[var(--color-border)]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {patients.map(p => (
            <tr key={p.id} className="hover:bg-[var(--color-code-bg)] transition-colors">
              <td className="px-3 py-3 border-b border-[var(--color-border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[var(--color-accent-bg)] text-[var(--color-accent)] text-sm font-bold grid place-items-center shrink-0">
                    {p.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--color-text-h)] m-0">{p.name}</p>
                    <p className="text-xs text-[var(--color-text)] m-0">Age {p.age}</p>
                  </div>
                </div>
              </td>
              <td className="px-3 py-3 text-[var(--color-text-h)] border-b border-[var(--color-border)]">{p.condition}</td>
              <td className="px-3 py-3 text-[var(--color-text)] border-b border-[var(--color-border)]">{p.lastSession}</td>
              <td className="px-3 py-3 border-b border-[var(--color-border)]">
                <span className={`font-semibold tabular-nums ${adherenceColor(p.adherence)}`}>{p.adherence}%</span>
              </td>
              <td className="px-3 py-3 border-b border-[var(--color-border)]">
                <Link
                  to={`/clinician/patients/${p.id}`}
                  className="px-3 py-1.5 border border-[var(--color-border)] rounded-md text-xs font-medium text-[var(--color-text-h)] no-underline bg-[var(--color-surface)] hover:bg-[var(--color-accent-bg)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent-border)] transition-colors whitespace-nowrap"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
