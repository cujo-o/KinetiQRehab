export function buildTelemetryPayload({
  sessionId,
  patientId,
  prescriptionVersion = 1,
  exerciseKey,
  setNumber = 1,
  targetReps,
  validReps,
  targetRangeDeg,
  peakAngles = [],
  formErrorCounts = {},
  repTemposSec = [],
  difficultyRating = 5,
  painRating = 0,
}) {
  const safePeaks = peakAngles.length ? peakAngles : [0];
  const meanPeak = safePeaks.reduce((sum, a) => sum + a, 0) / safePeaks.length;
  const minPeak = Math.min(...safePeaks);
  const maxPeak = Math.max(...safePeaks);

  const avgTempo = repTemposSec.length
    ? repTemposSec.reduce((sum, t) => sum + t, 0) / repTemposSec.length
    : 2.0;

  const form_errors = Object.entries(formErrorCounts)
    .filter(([, count]) => count > 0)
    .map(([type, count]) => ({ type, count: Math.min(100, Math.round(count)) }));

  return {
    schema_version: "1.0.0",
    session_id: sessionId,
    patient_id: patientId,
    prescription_version: prescriptionVersion,
    exercise: exerciseKey,
    set: Math.min(20, Math.max(1, setNumber)),
    target_reps: targetReps,
    valid_reps: validReps,
    target_range_deg: targetRangeDeg,
    peak_angle_deg: {
      mean: Number(meanPeak.toFixed(1)),
      min: Number(minPeak.toFixed(1)),
      max: Number(maxPeak.toFixed(1)),
    },
    form_errors,
    avg_rep_tempo_s: Number(Math.min(60, Math.max(0.3, avgTempo)).toFixed(2)),
    difficulty_rating: Math.min(10, Math.max(1, Math.round(difficultyRating))),
    pain_rating: Math.min(10, Math.max(0, Math.round(painRating))),
    recorded_at: new Date().toISOString(),
  };
}