import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import PatientTable from "../components/clinician/PatientTable";
import PrescriptionForm from "../components/clinician/PrescriptionForm";
import ProgressCard from "../components/patient/ProgressCard";
import { MOCK_PATIENTS } from "../data/mockData";

export default function ClinicianDashboard() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const avgAdherence = Math.round(MOCK_PATIENTS.reduce((s, p) => s + p.adherence, 0) / MOCK_PATIENTS.length);

  function handleSave(prescription) {
    setSavedMsg(`Prescription saved: ${prescription.exerciseName} (${prescription.sets}×${prescription.reps})`);
    setShowForm(false);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">Clinician Dashboard</h1>
          <p className="text-sm text-[var(--color-text)]">Welcome back, {user?.name}</p>
        </div>
        <button
          onClick={() => setShowForm(s => !s)}
          className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-lg text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity border-0 whitespace-nowrap"
        >
          {showForm ? "Cancel" : "+ New prescription"}
        </button>
      </div>

      {savedMsg && (
        <p className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-3.5 py-2.5 text-sm m-0">
          {savedMsg}
        </p>
      )}

      {showForm && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
          <p className="text-sm font-semibold text-[var(--color-text-h)] mb-4">New exercise prescription</p>
          <PrescriptionForm onSave={handleSave} onCancel={() => setShowForm(false)} />
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <ProgressCard label="Total patients" value={MOCK_PATIENTS.length} />
        <ProgressCard label="Avg adherence" value={`${avgAdherence}%`} accent />
        <ProgressCard label="Sessions this week" value="11" sub="Across all patients" />
        <ProgressCard label="Pending reviews" value="2" sub="Flagged sessions" />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-[var(--color-text-h)]">Patients</h2>
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl py-1">
          <PatientTable patients={MOCK_PATIENTS} />
        </div>
      </section>
    </div>
  );
}
