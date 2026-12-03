import Sidebar from "../components/common/Sidebar";

export default function PatientLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[var(--color-bg)]">
      <Sidebar role="patient" />
      <main className="flex-1 min-w-0 p-7 overflow-y-auto">{children}</main>
    </div>
  );
}
