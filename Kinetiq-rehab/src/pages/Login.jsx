import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = login(form.email, form.password);
      navigate(user.role === "clinician" ? "/clinician" : "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[var(--color-bg)] px-4 py-6">
      <div className="w-full max-w-sm bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8">
        {/* Brand */}
        <div className="flex items-center gap-2 mb-6">
          <span className="w-9 h-9 rounded-xl bg-[var(--color-accent)] text-white text-sm font-bold grid place-items-center">KQ</span>
          <span className="text-base font-semibold text-[var(--color-text-h)]">KinetiQRehab</span>
        </div>

        <h1 className="text-2xl font-bold text-[var(--color-text-h)] tracking-tight mb-1">Sign in</h1>
        <p className="text-sm text-[var(--color-text)] mb-5">Welcome back. Enter your credentials to continue.</p>

        {error && (
          <p role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-3 py-2 text-sm mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
            Email
            <input
              className="px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-[var(--color-bg)] text-[var(--color-text-h)] outline-none focus:border-[var(--color-accent)] transition-colors"
              type="email" name="email" value={form.email} onChange={handleChange}
              autoComplete="email" required
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text-h)]">
            Password
            <input
              className="px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-[var(--color-bg)] text-[var(--color-text-h)] outline-none focus:border-[var(--color-accent)] transition-colors"
              type="password" name="password" value={form.password} onChange={handleChange}
              autoComplete="current-password" required
            />
          </label>

          <button
            type="submit" disabled={loading}
            className="mt-1 py-2.5 bg-[var(--color-accent)] text-white rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-sm text-[var(--color-text)] text-center">
          Don't have an account?{" "}
          <Link to="/register" className="text-[var(--color-accent)] font-medium no-underline">Register</Link>
        </p>

        <div className="mt-5 p-3 bg-[var(--color-code-bg)] rounded-lg text-xs text-[var(--color-text)] leading-relaxed">
          <p className="font-semibold text-[var(--color-text-h)] mb-1">Demo credentials</p>
          <p>Patient — amara@example.com / patient123</p>
          <p>Clinician — fatima@example.com / clinician123</p>
        </div>
      </div>
    </div>
  );
}
