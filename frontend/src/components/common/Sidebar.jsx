import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const PATIENT_LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: "⊞" },
  { to: "/exercises", label: "Exercises", icon: "◎" },
  { to: "/sessions", label: "Sessions", icon: "◷" },
  { to: "/progress", label: "Progress", icon: "↗" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

const CLINICIAN_LINKS = [
  { to: "/clinician", label: "Dashboard", icon: "⊞" },
  { to: "/clinician/patients", label: "Patients", icon: "♟" },
  { to: "/clinician/exercises", label: "Exercise Library", icon: "◎" },
  { to: "/clinician/reports", label: "Reports", icon: "↗" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export default function Sidebar({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = role === "clinician" ? CLINICIAN_LINKS : PATIENT_LINKS;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <aside className="w-[220px] min-h-screen bg-[var(--color-surface)] border-r border-[var(--color-border)] flex flex-col px-3 py-5 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2 px-2 pb-5 mb-3 border-b border-[var(--color-border)]">
        <span className="w-8 h-8 rounded-lg bg-[var(--color-accent)] text-white text-xs font-bold grid place-items-center shrink-0">KQ</span>
        <span className="text-sm font-semibold text-[var(--color-text-h)]">KinetiQRehab</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 flex-1" aria-label="Main navigation">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/dashboard" || to === "/clinician"}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors no-underline
              ${isActive
                ? "bg-[var(--color-accent-bg)] text-[var(--color-accent)] font-medium"
                : "text-[var(--color-text)] hover:bg-[var(--color-accent-bg)] hover:text-[var(--color-text-h)]"
              }`
            }
          >
            <span className="w-4 text-center text-base" aria-hidden="true">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--color-border)] pt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2 px-1.5 py-1">
          <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] text-white text-sm font-semibold grid place-items-center shrink-0">
            {user?.name?.[0] ?? "U"}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-medium text-[var(--color-text-h)] truncate">{user?.name}</span>
            <span className="text-[11px] text-[var(--color-text)] capitalize">{user?.role}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full py-1.5 rounded-lg border border-[var(--color-border)] bg-transparent text-[var(--color-text)] text-xs cursor-pointer hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
