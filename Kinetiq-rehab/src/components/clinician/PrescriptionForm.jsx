import { useState } from "react";
import { MOCK_EXERCISES } from "../../data/mockData";

const inputCls = "px-2.5 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-[var(--color-bg)] text-[var(--color-text-h)] outline-none focus:border-[var(--color-accent)] transition-colors font-[inherit] resize-y";

export default function PrescriptionForm({ onSave, onCancel }) {
  const [form, setForm] = useState({
    exerciseId: MOCK_EXERCISES[0].id,
    sets: 3, reps: 12, targetAngleMin: 0, targetAngleMax: 180, notes: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: name === "notes" || name === "exerciseId" ? value : Number(value) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const exercise = MOCK_EXERCISES.find(ex => ex.id === form.exerciseId);
    onSave?.({ ...form, exerciseName: exercise?.name });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
        Exercise
        <select className={inputCls} name="exerciseId" value={form.exerciseId} onChange={handleChange}>
          {MOCK_EXERCISES.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        {[["Sets", "sets", 1, 10], ["Reps", "reps", 1, 50]].map(([label, name, min, max]) => (
          <label key={name} className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
            {label}
            <input className={inputCls} type="number" name={name} min={min} max={max} value={form[name]} onChange={handleChange} />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[["Min angle (°)", "targetAngleMin"], ["Max angle (°)", "targetAngleMax"]].map(([label, name]) => (
          <label key={name} className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
            {label}
            <input className={inputCls} type="number" name={name} min={0} max={180} value={form[name]} onChange={handleChange} />
          </label>
        ))}
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
        Clinical notes
        <textarea className={inputCls} name="notes" rows={3} value={form.notes} onChange={handleChange} placeholder="Optional notes for the patient…" />
      </label>

      <div className="flex justify-end gap-2 mt-1">
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 border border-[var(--color-border)] rounded-lg bg-transparent text-[var(--color-text)] text-sm cursor-pointer hover:bg-[var(--color-code-bg)] transition-colors">
            Cancel
          </button>
        )}
        <button type="submit" className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-lg text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity border-0">
          Save prescription
        </button>
      </div>
    </form>
  );
}
