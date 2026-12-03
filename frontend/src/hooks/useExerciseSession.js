import { useRef, useState, useEffect, useCallback } from "react";
import { calculateJointAngle, calculateTorsoLeanDeg, createAngleSmoother } from "../cv/angles";
import { buildTelemetryPayload } from "../cv/telemetry";
import { sessionService } from "../services/sessionService";

const PHASE = { REST: "rest", MOVING: "moving", PEAK: "peak" };

export default function useExerciseSession(exercise, landmarks, active) {
  const [reps, setReps] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [currentAngle, setCurrentAngle] = useState(null);
  const [liveFeedback, setLiveFeedback] = useState("");

  const repsRef = useRef(0);
  const setRef = useRef(1);
  const phaseRef = useRef(PHASE.REST);
  const smootherRef = useRef(createAngleSmoother(0.35));
  const peakAnglesRef = useRef([]);
  const currentRepPeakRef = useRef(0);
  const repStartMsRef = useRef(null);
  const repTemposRef = useRef([]);
  const formErrorsRef = useRef({});
  const elapsedRef = useRef(0);
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    startTimeRef.current = Date.now() - elapsedRef.current * 1000;
    timerRef.current = setInterval(() => {
      const secs = Math.floor((Date.now() - startTimeRef.current) / 1000);
      elapsedRef.current = secs;
      setElapsed(secs);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [active]);

  useEffect(() => {
    if (!active || !landmarks || !exercise) return;

    const exerciseKey = exercise.exerciseKey ?? "knee_extension";
    const rawAngle = calculateJointAngle(landmarks, exerciseKey);

    if (rawAngle === null) {
      formErrorsRef.current.low_landmark_visibility =
        (formErrorsRef.current.low_landmark_visibility ?? 0) + 1;
      setLiveFeedback("Cannot see your full joint clearly. Step back or adjust lighting.");
      return;
    }

    const smoothed = Math.round(smootherRef.current.update(rawAngle));
    setCurrentAngle(smoothed);

    const lean = calculateTorsoLeanDeg(landmarks);
    if (lean !== null && lean > 15) {
      formErrorsRef.current.torso_lean = (formErrorsRef.current.torso_lean ?? 0) + 1;
    }

    const { targetAngleMin, targetAngleMax } = exercise;
    const restThreshold = exercise.restAngleMax ?? Math.max(15, targetAngleMin - 40);
    const inTarget = smoothed >= targetAngleMin && smoothed <= targetAngleMax;

    if (phaseRef.current === PHASE.REST) {
      if (smoothed > restThreshold) {
        phaseRef.current = PHASE.MOVING;
        currentRepPeakRef.current = smoothed;
        repStartMsRef.current = performance.now();
        setLiveFeedback("Keep moving smoothly toward your target angle.");
      }
    } else if (phaseRef.current === PHASE.MOVING) {
      currentRepPeakRef.current = Math.max(currentRepPeakRef.current, smoothed);

      if (inTarget) {
        phaseRef.current = PHASE.PEAK;
        setLiveFeedback(exercise.feedbackTemplates.good);
      } else if (smoothed <= restThreshold) {
        // Returned to rest without reaching target
        formErrorsRef.current.incomplete_range =
          (formErrorsRef.current.incomplete_range ?? 0) + 1;
        phaseRef.current = PHASE.REST;
        setLiveFeedback(exercise.feedbackTemplates.partial);
      }
    } else if (phaseRef.current === PHASE.PEAK) {
      currentRepPeakRef.current = Math.max(currentRepPeakRef.current, smoothed);

      if (smoothed <= restThreshold) {
        const repDurationSec = repStartMsRef.current
          ? (performance.now() - repStartMsRef.current) / 1000
          : 2.0;

        if (repDurationSec < 1.0) {
          formErrorsRef.current.rushed_rep = (formErrorsRef.current.rushed_rep ?? 0) + 1;
        }

        peakAnglesRef.current.push(currentRepPeakRef.current);
        repTemposRef.current.push(repDurationSec);
        phaseRef.current = PHASE.REST;

        repsRef.current += 1;
        setReps(repsRef.current);

        if (repsRef.current % exercise.reps === 0) {
          setRef.current += 1;
          setCurrentSet(setRef.current);
          setLiveFeedback(`Set ${setRef.current - 1} complete. Rest, then continue.`);
        } else {
          setLiveFeedback(exercise.feedbackTemplates.good);
        }
      }
    }
  }, [landmarks, active, exercise]);

  const endSession = useCallback(
    (status = "completed", { painRating = 0, difficultyRating = 5 } = {}) => {
      clearInterval(timerRef.current);
      const totalTarget = exercise.sets * exercise.reps;
      const completedReps = repsRef.current;
      const completedSets = Math.floor(completedReps / exercise.reps);
      const incompleteReps = Math.max(0, totalTarget - completedReps);
      const score = Math.round(Math.min(100, (completedReps / Math.max(totalTarget, 1)) * 100));
      const dur = elapsedRef.current;

      const telemetryV1 = buildTelemetryPayload({
        sessionId: `s-${Date.now()}`,
        patientId: "pseudonymous-local-01",
        exerciseKey: exercise.exerciseKey ?? "knee_extension",
        setNumber: Math.max(1, completedSets || 1),
        targetReps: exercise.reps,
        validReps: completedReps,
        targetRangeDeg: [exercise.targetAngleMin, exercise.targetAngleMax],
        peakAngles: peakAnglesRef.current,
        formErrorCounts: formErrorsRef.current,
        repTemposSec: repTemposRef.current,
        difficultyRating,
        painRating,
      });

      const feedbackItems = [];
      if (completedReps >= totalTarget) {
        feedbackItems.push({ type: "good", text: `All ${totalTarget} repetitions completed.` });
      } else {
        feedbackItems.push({
          type: "warn",
          text: `${completedReps} of ${totalTarget} repetitions completed.`,
        });
      }
      if (formErrorsRef.current.incomplete_range) {
        feedbackItems.push({ type: "warn", text: exercise.feedbackTemplates.partial });
      }
      feedbackItems.push({
        type: "info",
        text: `Session duration: ${Math.floor(dur / 60)}m ${dur % 60}s.`,
      });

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
        telemetry: telemetryV1,
      });
    },
    [exercise]
  );

  return { reps, currentSet, elapsed, currentAngle, liveFeedback, endSession };
}