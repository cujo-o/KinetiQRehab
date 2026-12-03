export default function FeedbackPanel({ message }) {
  if (!message) return null;
  return (
    <div className="bg-[var(--color-accent-bg)] border border-[var(--color-accent-border)] rounded-xl px-3.5 py-2.5">
      <p className="text-sm text-[var(--color-text-h)] leading-relaxed m-0">{message}</p>
    </div>
  );
}
