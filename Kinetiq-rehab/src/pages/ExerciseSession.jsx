import { useRef, useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MOCK_EXERCISES } from "../data/mockData";
import useCamera from "../hooks/useCamera";
import usePoseDetection from "../hooks/usePoseDetection";
import useExerciseSession from "../hooks/useExerciseSession";
import CameraView from "../components/exercise/CameraView";
import JointAngle from "../components/exercise/JointAngle";
import RepCounter from "../components/exercise/RepCounter";
import FeedbackPanel from "../components/exercise/FeedbackPanel";
import SessionControls from "../components/exercise/SessionControls";

export default function ExerciseSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const exercise = MOCK_EXERCISES.find(e => e.id === id);

  const canvasRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);

  const { videoRef, ready, error: camError, start: startCam, stop: stopCam } = useCamera();
  const { landmarks, loaded: modelLoaded } = usePoseDetection(videoRef, canvasRef, started && !paused);
  const { reps, currentSet, elapsed, currentAngle, liveFeedback, endSession } =
    useExerciseSession(exercise, landmarks, started && !paused);

  // Start camera when user clicks "Begin"
  async function handleBegin() {
    await startCam("user");
    setStarted(true);
  }

  function handleEnd(status = "completed") {
    const result = endSession(status);
    stopCam();
    navigate("/session-summary", { state: { result } });
  }

  // Auto-end when all sets done
  useEffect(() => {
    if (!started) return;
    const totalReps = exercise.targetSets ?? exercise.sets * exercise.reps;
    if (reps >= (exercise.sets * exercise.reps)) {
      handleEnd("completed");
    }
  }, [reps, started]);

  if (!exercise) return (
    <div className="max-w-xl">
      <p className="text-sm text-[var(--color-text)]">
        Exercise not found. <Link to="/exercises" className="text-[var(--color-accent)]">Back to library</Link>
      </p>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-text-h)] tracking-tight">{exercise.name}</h1>
          <p className="text-xs text-[var(--color-text)]">{exercise.sets} sets · {exercise.reps} reps · {exercise.targetAngleMin}–{exercise.targetAngleMax}°</p>
        </div>
        {started && (
          <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            {paused ? "Paused" : "Live"}
          </span>
        )}
      </div>

      {/* Camera */}
      <div className="relative">
        <CameraView videoRef={videoRef} canvasRef={canvasRef} />

        {/* Pre-start overlay */}
        {!started && (
          <div className="absolute inset-0 bg-zinc-900/80 rounded-2xl flex flex-col items-center justify-center gap-4 px-6 text-center">
            {camError ? (
              <p className="text-red-400 text-sm">{camError}</p>
            ) : (
              <>
                <p className="text-white text-sm leading-relaxed max-w-xs">
                  Position yourself so your full body is visible, then tap Begin.
                </p>
                <button
                  onClick={handleBegin}
                  className="px-8 py-3 bg-[var(--color-accent)] text-white rounded-xl font-semibold text-sm border-0 cursor-pointer hover:opacity-90 transition-opacity"
                >
                  Begin session
                </button>
              </>
            )}
          </div>
        )}

        {/* Model loading indicator */}
        {started && !modelLoaded && (
          <div className="absolute top-3 left-3 bg-zinc-900/70 text-white text-xs px-2.5 py-1 rounded-lg backdrop-blur-sm">
            Loading pose model…
          </div>
        )}

        {/* Paused overlay */}
        {started && paused && (
          <div className="absolute inset-0 bg-zinc-900/60 rounded-2xl flex items-center justify-center">
            <span className="text-white text-lg font-semibold">Paused</span>
          </div>
        )}
      </div>

      {/* Live metrics */}
      {started && (
        <>
          <div className="flex gap-2 items-start">
            <div className="flex-1">
              <RepCounter
                reps={reps}
                currentSet={currentSet}
                targetReps={exercise.reps}
                targetSets={exercise.sets}
                elapsed={elapsed}
              />
            </div>
            <JointAngle
              angle={currentAngle}
              min={exercise.targetAngleMin}
              max={exercise.targetAngleMax}
              joint={exercise.targetJoint}
            />
          </div>

          <FeedbackPanel message={liveFeedback} />

          <SessionControls
            paused={paused}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            onEnd={() => handleEnd(reps > 0 ? "partial" : "stopped")}
          />
        </>
      )}

      {/* Instructions reminder */}
      {!started && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text)] mb-2">Quick reminder</p>
          <ol className="list-none p-0 m-0 flex flex-col gap-1.5">
            {exercise.instructions.slice(0, 3).map((step, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-[var(--color-text-h)] leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-[var(--color-accent-bg)] text-[var(--color-accent)] text-xs font-bold grid place-items-center shrink-0 mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
