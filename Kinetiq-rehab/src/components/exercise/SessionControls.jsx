export default function SessionControls({ paused, onPause, onResume, onEnd }) {
  return (
    <div className="flex gap-2">
      {paused ? (
        <button
          onClick={onResume}
          className="flex-1 py-2.5 bg-[var(--color-accent)] text-white rounded-xl text-sm font-semibold border-0 cursor-pointer hover:opacity-90 transition-opacity"
        >
          Resume
        </button>
      ) : (
        <button
          onClick={onPause}
          className="flex-1 py-2.5 border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-h)] rounded-xl text-sm font-medium cursor-pointer hover:bg-[var(--color-code-bg)] transition-colors"
        >
          Pause
        </button>
      )}
      <button
        onClick={onEnd}
        className="flex-1 py-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-semibold cursor-pointer hover:bg-red-100 transition-colors"
      >
        End session
      </button>
    </div>
  );
}
