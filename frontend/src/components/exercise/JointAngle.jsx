export default function JointAngle({ angle, min, max, joint }) {
  if (angle === null) return null;
  const inRange = angle >= min && angle <= max;
  const near = angle >= min - 15 && angle < min;
  const color = inRange ? "text-green-600 bg-green-50 border-green-200"
    : near ? "text-yellow-600 bg-yellow-50 border-yellow-200"
    : "text-red-600 bg-red-50 border-red-200";

  return (
    <div className={`flex flex-col items-center px-3 py-2 rounded-xl border ${color}`}>
      <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">{joint} angle</span>
      <span className="text-2xl font-bold tabular-nums leading-tight">{angle}°</span>
      <span className="text-[10px] opacity-60">target {min}–{max}°</span>
    </div>
  );
}
