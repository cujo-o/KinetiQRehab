import { useRef, useState, useEffect, useCallback } from "react";
import { calcAngle } from "./usePoseDetection";
import { sessionService } from "../services/sessionService";

// MediaPipe landmark indices
const JOINT_LANDMARKS = {
  Knee:     [24, 26, 28], // hip, knee, ankle
  Hip:      [12, 24, 26], // shoulder, hip, knee
  Shoulder: [14, 12, 24], // elbow, shoulder, hip
  Ankle:    [26, 28, 32], // knee, ankle, foot
};

// Rep state machine: DOWN → UP → counted
const PHASE = { IDLE: "idle", DOWN: "down", UP: "up" };

export default function useExerciseSession(exercise, landmarks, active) {
  const [reps, setReps] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [currentAngle, setCurrentAngle] = useState(null);
  const [liveFeedback, setLiveFeedback] = useState("");

  const repsRef = useRef(0);
  const setRef = useRef(1);
  const phaseRef = useRef(PHASE.IDLE);
  const telemetryRef = useRef([]); // array of { t, angle, phase }
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);

  // Elapsed timer
  useEffect(() => {
    if (!active) return;
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [active]);

  // Rep counting from landmarks
  useEffect(() => {
    if (!active || !landmarks || !exercise) return;

    const indices = JOINT_LANDMARKS[exercise.targetJoint] ?? JOINT_LANDMARKS.Knee;
    const [ai, bi, ci] = indices;
    if (!landmarks[ai] || !landmarks[bi] || !landmarks[ci]) return;

    const angle = Math.round(calcAngle(landmarks[ai], landmarks[bi], landmarks[ci]));
    setCurrentAngle(angle);

    const { targetAngleMin, targetAngleMax } = exercise;
    const midpoint = (targetAngleMin + targetAngleMax) / 2;
    const inRange = angle >= targetAngleMin && angle <= targetAngleMax;
    const atBottom = angle < midpoint - 10;

    // Record telemetry frame
    telemetryRef.current.push({
      t: elapsed,
      angle,
      phase: phaseRef.current,
    });

    // State machine
    if (phaseRef.current === PHASE.IDLE || phaseRef.current === PHASE.UP) {
      if (atBottom) {
        phaseRef.current = PHASE.DOWN;
        setPhase(PHASE.DOWN);
        setLiveFeedback("Good — now extend.");
      }
    } else if (phaseRef.current === PHASE.DOWN) {
      if (inRange) {
        phaseRef.current = PHASE.UP;
        setPhase(PHASE.UP);
        repsRef.current += 1;
        setReps(repsRef.current);

        // Advance set
        if (repsRef.current % exercise.reps === 0) {
          const nextSet = setRef.current + 1;
          setRef.current = nextSet;
          setCurrentSet(nextSet);
          setLiveFeedback(`Set ${setRef.current - 1} complete. Rest, then continue.`);
        } else {
          setLiveFeedback(exercise.feedbackTemplates.good);
        }
      } else if (angle > midpoint + 20) {
        setLiveFeedback(exercise.feedbackTemplates.partial);
      }
    }
  }, [landmarks, active, exercise, elapsed]);

  const endSession = useCallback((status = "completed") => {
    clearInterval(timerRef.current);
    const totalTarget = exercise.targetSets * exercise.reps;
    const completedReps = repsRef.current;
    const completedSets = Math.floor(completedReps / exercise.reps);
    const incompleteReps = Math.max(0, totalTarget - completedReps);

    // Score: % of reps in range, penalised by incomplete
    const score = Math.round(Math.min(100, (completedReps / totalTarget) * 100));

    const feedbackItems = [];
    if (completedReps >= totalTarget) {
      feedbackItems.push({ type: "good", text: `All ${totalTarget} repetitions completed.` });
    } else {
      feedbackItems.push({ type: "warn", text: `${completedReps} of ${totalTarget} repetitions completed.` });
    }
    if (incompleteReps > 0) {
      feedbackItems.push({ type: "warn", text: exercise.feedbackTemplates.partial });
    }
    feedbackItems.push({ type: "info", text: `Session duration: ${Math.floor(elapsed / 60)}m ${elapsed % 60}s.` });

    const result = {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      targetSets: exercise.targetSets ?? exercise.sets,
      targetReps: exercise.reps,
      completedSets,
      completedReps,
      incompleteReps,
      duration: elapsed,
      score,
      status,
      feedbackItems,
      telemetry: telemetryRef.current,
    };

    return sessionService.saveSession(result);
  }, [exercise, elapsed]);

  return {
    reps, currentSet, elapsed, phase, currentAngle, liveFeedback, endSession,
  };
}
