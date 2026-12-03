import { useRef, useState, useCallback, useEffect } from "react";
import { calculateJointAngle } from "../cv/angles";

const VISION_BUNDLE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";

export default function usePoseDetection(videoRef, canvasRef, active, exercise) {
  const landmarkerRef = useRef(null);
  const visionModRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(-1);
  const exerciseRef = useRef(exercise);

  const [landmarks, setLandmarks] = useState(null);
  const [inferMs, setInferMs] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    exerciseRef.current = exercise;
  }, [exercise]);

  useEffect(() => {
    let cancelled = false;
    let instance = null;

    (async () => {
      const mod = await import(/* @vite-ignore */ VISION_BUNDLE_URL);
      visionModRef.current = mod;
      const vision = await mod.FilesetResolver.forVisionTasks(WASM_URL);

      const createWith = (delegate) =>
        mod.PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate },
          runningMode: "VIDEO",
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

      try {
        instance = await createWith("GPU");
      } catch {
        instance = await createWith("CPU");
      }

      if (cancelled) {
        instance.close();
      } else {
        landmarkerRef.current = instance;
        setLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  const loop = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const lm = landmarkerRef.current;
    if (!video || !canvas || !lm || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(loop);
      return;
    }

    if (video.currentTime !== lastTimeRef.current) {
      lastTimeRef.current = video.currentTime;
      const t0 = performance.now();
      const result = lm.detectForVideo(video, t0);
      setInferMs(Math.round(performance.now() - t0));

      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pts = result.landmarks?.[0] ?? null;
      setLandmarks(pts);

      if (pts && visionModRef.current) {
        const { DrawingUtils, PoseLandmarker } = visionModRef.current;
        const du = new DrawingUtils(ctx);
        const ex = exerciseRef.current;

        let color = "#94a3b8";
        if (ex) {
          const key = ex.exerciseKey ?? "knee_extension";
          const angle = calculateJointAngle(pts, key);
          if (angle !== null) {
            color =
              angle >= ex.targetAngleMin && angle <= ex.targetAngleMax
                ? "#16a34a"
                : angle >= ex.targetAngleMin - 15
                  ? "#ca8a04"
                  : "#dc2626";
          }
        }

        du.drawConnectors(pts, PoseLandmarker.POSE_CONNECTIONS, { color, lineWidth: 2.5 });
        du.drawLandmarks(pts, { color: "#ffffff", radius: 2 });
      }
    }

    rafRef.current = requestAnimationFrame(loop);
  }, [videoRef, canvasRef]);

  useEffect(() => {
    if (!active || !loaded) return;
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, loaded, loop]);

  return { landmarks, inferMs, loaded };
}