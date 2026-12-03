import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MOCK_PATIENTS, MOCK_EXERCISES } from "../data/mockData";
import PatientProgress from "../components/clinician/PatientProgress";
import PrescriptionForm from "../components/clinician/PrescriptionForm";

export default function PatientDetails() {
  const { id } = useParams();
  const patient = MOCK_PATIENTS.find(p => p.id === id);
  const [showForm, setShowForm] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [tab, setTab] = useState("progress"); // "progress" | "exercises" | "prescribe"

  if (!patient) return (
    <div className="max-w-3xl">
      <p className="text-sm text-[var(--color-text)]">
        Patient not found. <Link to="/clinician" className="text-[var(--color-accent)]">Back to dashboard</Link>
      </p>
    </div>
  );

  const assignedExercises = MOCK_EXERCISES.filter(e => patient.assignedExercises.includes(e.id));

  function handleSave(prescription) {
    setSavedMsg(`Saved: ${prescription.exerciseName} — ${prescription.sets} sets × ${prescription.reps} reps`);
    setShowForm(false);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  const TABS = [
    { key: "progress", label: "Progress" },
    { key: "exercises", label: "Exercises" },
    { key: "prescribe", label: "Prescribe" },
  ];

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <Link to="/clinician" className="text-sm text-[var(--color-text)] no-underline hover:text-[var(--color-accent)] transition-colors">
        ← Back to dashboard
      </Link>

      {/* Patient header */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 flex items-center gap-4 flex-wrap">
        <div className="w-14 h-14 rounded-full bg-[var(--color-accent-bg)] text-[var(--color-accent)] text-xl font-bold grid place-items-center shrink-0">
          {patient.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-[var(--color-text-h)] tracking-tight mb-0.5">{patient.name}</h1>
          <p className="text-sm text-[var(--color-text)] m-0">Age {patient.age} · {patient.condition}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-xs text-[var(--color-text)]">Adherence</span>
          <span className={`text-2xl font-bold tabular-nums ${patient.adherence >= 80 ? "text-green-600" : patient.adherence >= 50 ? "text-yellow-600" : "text-red-600"}`}>
            {patient.adherence}%
          </span>
          <span className="text-xs text-[var(--color-text)]">Last session: {patient.lastSession}</span>
        </div>
      </div>

      {savedMsg && (
        <p className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-3.5 py-2.5 text-sm m-0">
          {savedMsg}
        </p>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-[var(--color-border)]">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px cursor-pointer bg-transparent transition-colors
              ${tab === t.key
                ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                : "border-transparent text-[var(--color-text)] hover:text-[var(--color-text-h)]"
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "progress" && <PatientProgress patient={patient} />}

      {tab === "exercises" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-[var(--color-text)]">{assignedExercises.length} exercise{assignedExercises.length !== 1 ? "s" : ""} assigned.</p>
          {assignedExercises.length === 0 ? (
            <p className="text-sm text-[var(--color-text)]">No exercises assigned yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {assignedExercises.map(ex => (
                <div key={ex.id} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-text-h)] m-0">{ex.name}</p>
                    <p className="text-xs text-[var(--color-text)] m-0">{ex.sets} sets · {ex.reps} reps · {ex.targetAngleMin}–{ex.targetAngleMax}°</p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)] bg-[var(--color-code-bg)] px-2 py-0.5 rounded">
                    {ex.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "prescribe" && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
          <p className="text-sm font-semibold text-[var(--color-text-h)] mb-4">
            New prescription for {patient.name}
          </p>
          <PrescriptionForm onSave={handleSave} />
        </div>
      )}
    </div>
  );
}
