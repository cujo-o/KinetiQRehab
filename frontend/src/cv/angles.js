// MediaPipe Pose 33-landmark indices
export const LANDMARKS = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
};

export const DEFAULT_MIN_VISIBILITY = 0.5;

/**
 * Computes the interior angle (in degrees, 0–180) at vertex B formed by segments BA and BC.
 * Uses 3D coordinates (x, y, z) via dot product. Returns null if landmarks are invalid or occluded.
 */
export function calculateAngle3D(a, b, c, minVisibility = DEFAULT_MIN_VISIBILITY) {
  if (!a || !b || !c) return null;

  const visA = a.visibility ?? 1;
  const visB = b.visibility ?? 1;
  const visC = c.visibility ?? 1;
  if (visA < minVisibility || visB < minVisibility || visC < minVisibility) {
    return null;
  }

  const ux = a.x - b.x;
  const uy = a.y - b.y;
  const uz = (a.z ?? 0) - (b.z ?? 0);

  const vx = c.x - b.x;
  const vy = c.y - b.y;
  const vz = (c.z ?? 0) - (b.z ?? 0);

  const magU = Math.hypot(ux, uy, uz);
  const magV = Math.hypot(vx, vy, vz);
  if (magU === 0 || magV === 0) return null;

  const cosTheta = Math.min(1, Math.max(-1, (ux * vx + uy * vy + uz * vz) / (magU * magV)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

/**
 * Maps exercise keys (matching docs/schemas/telemetry.v1.json) to MediaPipe joint triplets.
 */
export function getExerciseTriplet(exerciseKey, side = "right") {
  const isLeft = side === "left";
  switch (exerciseKey) {
    case "knee_extension":
    case "knee_flexion":
    case "bodyweight_squat":
      return isLeft
        ? [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE]
        : [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE, LANDMARKS.RIGHT_ANKLE];

    case "hip_abduction":
      return isLeft
        ? [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE]
        : [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE];

    case "shoulder_elevation":
      return isLeft
        ? [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW]
        : [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_ELBOW];

    default:
      return isLeft
        ? [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE]
        : [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE, LANDMARKS.RIGHT_ANKLE];
  }
}

/**
 * Calculates the clinically meaningful joint angle for a given exercise:
 * - knee_extension / knee_flexion: 90° seated bent -> 180° fully straight
 * - hip_abduction: 0° standing neutral -> 25–45° leg lifted sideways (180 - shoulder-hip-knee)
 * - shoulder_elevation: 0° arm at side -> 90° horizontal -> 160–180° overhead
 */
export function calculateJointAngle(
  landmarks,
  exerciseKey,
  { side = "right", minVisibility = DEFAULT_MIN_VISIBILITY } = {}
) {
  if (!Array.isArray(landmarks) || landmarks.length < 33) return null;

  const [ai, bi, ci] = getExerciseTriplet(exerciseKey, side);
  const rawAngle = calculateAngle3D(landmarks[ai], landmarks[bi], landmarks[ci], minVisibility);
  if (rawAngle === null) return null;

  if (exerciseKey === "hip_abduction") {
    return Math.max(0, 180 - rawAngle);
  }

  return rawAngle;
}

/**
 * Estimates lateral torso lean angle (degrees from vertical) for compensation detection.
 */
export function calculateTorsoLeanDeg(landmarks, minVisibility = DEFAULT_MIN_VISIBILITY) {
  if (!Array.isArray(landmarks) || landmarks.length < 33) return null;

  const ls = landmarks[LANDMARKS.LEFT_SHOULDER];
  const rs = landmarks[LANDMARKS.RIGHT_SHOULDER];
  const lh = landmarks[LANDMARKS.LEFT_HIP];
  const rh = landmarks[LANDMARKS.RIGHT_HIP];

  if (!ls || !rs || !lh || !rh) return null;
  const minVis = Math.min(ls.visibility ?? 1, rs.visibility ?? 1, lh.visibility ?? 1, rh.visibility ?? 1);
  if (minVis < minVisibility) return null;

  const midShoulder = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2, z: 0 };
  const midHip = { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2, z: 0 };
  const verticalAboveHip = { x: midHip.x, y: midHip.y - 1, z: 0 };

  return calculateAngle3D(midShoulder, midHip, verticalAboveHip, 0);
}

/**
 * Exponential moving average smoother to reduce single-frame landmark jitter.
 */
export function createAngleSmoother(alpha = 0.35) {
  let prev = null;
  return {
    update(value) {
      if (value === null || Number.isNaN(value)) return prev;
      prev = prev === null ? value : alpha * value + (1 - alpha) * prev;
      return prev;
    },
    reset() {
      prev = null;
    },
  };
}