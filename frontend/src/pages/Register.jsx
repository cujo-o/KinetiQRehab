import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "patient" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const user = register(form);
      navigate(user.role === "clinician" ? "/clinician" : "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-[var(--color-bg)] text-[var(--color-text-h)] outline-none focus:border-[var(--color-accent)] transition-colors";

  return (
    <div className="min-h-screen grid place-items-center bg-[var(--color-bg)] px-4 py-6">
      <div className="w-full max-w-sm bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8">
        <div className="flex items-center gap-2 mb-6">
          <span className="w-9 h-9 rounded-xl bg-[var(--color-accent)] text-white text-sm font-bold grid place-items-center">KQ</span>
          <span className="text-base font-semibold text-[var(--color-text-h)]">KinetiQRehab</span>
        </div>

        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">Create account</h1>
        <p className="text-sm text-[var(--color-text)] mb-5">Join KinetiQRehab to start your rehabilitation journey.</p>

        {error && (
          <p role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-3 py-2 text-sm mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {[
            { label: "Full name", name: "name", type: "text" },
            { label: "Email", name: "email", type: "email", autoComplete: "email" },
            { label: "Password", name: "password", type: "password", autoComplete: "new-password" },
          ].map(({ label, name, type, autoComplete }) => (
            <label key={name} className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
              {label}
              <input className={inputCls} type={type} name={name} value={form[name]} onChange={handleChange} autoComplete={autoComplete} required />
            </label>
          ))}

          <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
            I am a…
            <select className={inputCls} name="role" value={form.role} onChange={handleChange}>
              <option value="patient">Patient</option>
              <option value="clinician">Physiotherapist</option>
            </select>
          </label>

          <button
            type="submit" disabled={loading}
            className="mt-1 py-2.5 bg-[var(--color-accent)] text-white rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-sm text-[var(--color-text)] text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--color-accent)] font-medium no-underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
