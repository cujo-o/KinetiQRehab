import { useRef, useState, useCallback, useEffect } from "react";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

const JOINT_LANDMARKS = {
  Knee:     [24, 26, 28],
  Hip:      [12, 24, 26],
  Shoulder: [14, 12, 24],
  Ankle:    [26, 28, 32],
};

export function calcAngle(a, b, c) {
  const ux = a.x - b.x, uy = a.y - b.y, uz = (a.z ?? 0) - (b.z ?? 0);
  const vx = c.x - b.x, vy = c.y - b.y, vz = (c.z ?? 0) - (b.z ?? 0);
  const dot = ux * vx + uy * vy + uz * vz;
  const mag = Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz);
  if (mag === 0) return 0;
  return (Math.acos(Math.min(1, Math.max(-1, dot / mag))) * 180) / Math.PI;
}

export default function usePoseDetection(videoRef, canvasRef, active, exercise) {
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(-1);
  const exerciseRef = useRef(exercise);
  const [landmarks, setLandmarks] = useState(null);
  const [inferMs, setInferMs] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Keep exerciseRef current without restarting the loop
  useEffect(() => { exerciseRef.current = exercise; }, [exercise]);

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
      if (!cancelled) { landmarkerRef.current = lm; setLoaded(true); }
    })();
    return () => { cancelled = true; };
  }, []);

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

        // Colour by the active exercise's target joint and range
        const ex = exerciseRef.current;
        let color = "#aa3bff";
        if (ex) {
          const [ai, bi, ci] = JOINT_LANDMARKS[ex.targetJoint] ?? JOINT_LANDMARKS.Knee;
          if (pts[ai] && pts[bi] && pts[ci]) {
            const angle = calcAngle(pts[ai], pts[bi], pts[ci]);
            color = angle >= ex.targetAngleMax ? "#16a34a"
              : angle >= ex.targetAngleMin ? "#ca8a04"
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
    if (!drawRef.current) {
      import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs")
        .then(mod => { drawRef.current = mod; });
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [active, loaded, loop]);

  return { landmarks, inferMs, loaded };
}
