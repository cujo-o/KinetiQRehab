import { useRef, useState, useEffect, useCallback } from "react";
import { calcAngle } from "./usePoseDetection";
import { sessionService } from "../services/sessionService";

const JOINT_LANDMARKS = {
  Knee:     [24, 26, 28],
  Hip:      [12, 24, 26],
  Shoulder: [14, 12, 24],
  Ankle:    [26, 28, 32],
};

const PHASE = { IDLE: "idle", DOWN: "down", UP: "up" };

export default function useExerciseSession(exercise, landmarks, active) {
  const [reps, setReps] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [liveFeedback, setLiveFeedback] = useState("");

  const angleRef = useRef(null);

  const repsRef = useRef(0);
  const setRef = useRef(1);
  const phaseRef = useRef(PHASE.IDLE);
  const telemetryRef = useRef([]);
  const elapsedRef = useRef(0);   // always-current elapsed for endSession
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);

  // Elapsed timer — keep elapsedRef in sync so endSession always has the real value
  useEffect(() => {
    if (!active) return;
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const secs = Math.floor((Date.now() - startTimeRef.current) / 1000);
      elapsedRef.current = secs;
      setElapsed(secs);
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
    angleRef.current = angle;

    const { targetAngleMin, targetAngleMax } = exercise;
    const midpoint = (targetAngleMin + targetAngleMax) / 2;
    const inRange = angle >= targetAngleMin && angle <= targetAngleMax;
    const atBottom = angle < midpoint - 10;

    telemetryRef.current.push({ t: elapsedRef.current, angle, phase: phaseRef.current });

    if (phaseRef.current === PHASE.IDLE || phaseRef.current === PHASE.UP) {
      if (atBottom) {
        phaseRef.current = PHASE.DOWN;
        setLiveFeedback("Good — now extend.");
      }
    } else if (phaseRef.current === PHASE.DOWN) {
      if (inRange) {
        phaseRef.current = PHASE.UP;
        repsRef.current += 1;
        setReps(repsRef.current);

        if (repsRef.current % exercise.reps === 0) {
          setRef.current += 1;
          setCurrentSet(setRef.current);
          setLiveFeedback(`Set ${setRef.current - 1} complete. Rest, then continue.`);
        } else {
          setLiveFeedback(exercise.feedbackTemplates.good);
        }
      } else if (angle > midpoint + 20) {
        setLiveFeedback(exercise.feedbackTemplates.partial);
      }
    }
  }, [landmarks, active, exercise]);

  const endSession = useCallback((status = "completed") => {
    clearInterval(timerRef.current);
    const totalTarget = exercise.sets * exercise.reps;
    const completedReps = repsRef.current;
    const completedSets = Math.floor(completedReps / exercise.reps);
    const incompleteReps = Math.max(0, totalTarget - completedReps);
    const score = Math.round(Math.min(100, (completedReps / Math.max(totalTarget, 1)) * 100));
    const dur = elapsedRef.current;

    const feedbackItems = [];
    if (completedReps >= totalTarget) {
      feedbackItems.push({ type: "good", text: `All ${totalTarget} repetitions completed.` });
    } else {
      feedbackItems.push({ type: "warn", text: `${completedReps} of ${totalTarget} repetitions completed.` });
    }
    if (incompleteReps > 0) {
      feedbackItems.push({ type: "warn", text: exercise.feedbackTemplates.partial });
    }
    feedbackItems.push({ type: "info", text: `Session duration: ${Math.floor(dur / 60)}m ${dur % 60}s.` });

    return sessionService.saveSession({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      targetSets: exercise.sets,
      targetReps: exercise.reps,
      completedSets,
      completedReps,
      incompleteReps,
      duration: dur,
      score,
      status,
      feedbackItems,
      telemetry: telemetryRef.current,
    });
  }, [exercise]);

  return { reps, currentSet, elapsed, currentAngle: angleRef.current, liveFeedback, endSession };
}
