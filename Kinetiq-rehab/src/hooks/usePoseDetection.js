import { useRef, useState, useCallback, useEffect } from "react";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export function calcAngle(a, b, c) {
  const ux = a.x - b.x, uy = a.y - b.y, uz = (a.z ?? 0) - (b.z ?? 0);
  const vx = c.x - b.x, vy = c.y - b.y, vz = (c.z ?? 0) - (b.z ?? 0);
  const dot = ux * vx + uy * vy + uz * vz;
  const mag = Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz);
  if (mag === 0) return 0;
  return (Math.acos(Math.min(1, Math.max(-1, dot / mag))) * 180) / Math.PI;
}

export default function usePoseDetection(videoRef, canvasRef, active) {
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(-1);
  const [landmarks, setLandmarks] = useState(null);
  const [inferMs, setInferMs] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Load model once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { FilesetResolver, PoseLandmarker } = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs"
      );
      const vision = await FilesetResolver.forVisionTasks(WASM_URL);
      const lm = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      }).catch(() =>
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numPoses: 1,
        })
      );
      if (!cancelled) {
        landmarkerRef.current = lm;
        setLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Draw skeleton helper — imported lazily alongside the model
  const drawRef = useRef(null);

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

      const ctx = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pts = result.landmarks?.[0] ?? null;
      setLandmarks(pts);

      if (pts && drawRef.current) {
        const { DrawingUtils, PoseLandmarker } = drawRef.current;
        const du = new DrawingUtils(ctx);
        // Colour connectors by right-knee angle (lm 24-26-28)
        const kneeAngle = calcAngle(pts[24], pts[26], pts[28]);
        const color = kneeAngle >= 165 ? "#16a34a" : kneeAngle >= 120 ? "#ca8a04" : "#dc2626";
        du.drawConnectors(pts, PoseLandmarker.POSE_CONNECTIONS, { color, lineWidth: 2.5 });
        du.drawLandmarks(pts, { color: "#ffffff", radius: 2 });
      }
    }

    rafRef.current = requestAnimationFrame(loop);
  }, [videoRef, canvasRef]);

  // Start/stop loop based on `active`
  useEffect(() => {
    if (!active || !loaded) return;
    // Lazy-load DrawingUtils once
    if (!drawRef.current) {
      import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs")
        .then(mod => { drawRef.current = mod; });
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, loaded, loop]);

  return { landmarks, inferMs, loaded };
}
