import test from "node:test";
import assert from "node:assert/strict";
import {
  LANDMARKS,
  calculateAngle3D,
  calculateJointAngle,
  calculateTorsoLeanDeg,
  createAngleSmoother,
} from "./angles.js";

function makePose(overrides = {}) {
  const pose = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0.95 }));
  for (const [idx, point] of Object.entries(overrides)) {
    pose[Number(idx)] = { x: 0, y: 0, z: 0, visibility: 0.95, ...point };
  }
  return pose;
}

function assertClose(actual, expected, tol = 0.01) {
  assert.ok(actual !== null, `Expected ~${expected}°, got null`);
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `Expected ${expected}° ± ${tol}°, got ${actual.toFixed(4)}°`
  );
}

test("calculateAngle3D computes 90° and 180° accurately in 3D", () => {
  const rightAngle = calculateAngle3D(
    { x: 0, y: 1, z: 0 },
    { x: 0, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 }
  );
  assertClose(rightAngle, 90);

  const straightAngle = calculateAngle3D(
    { x: -1, y: 0, z: 0 },
    { x: 0, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 }
  );
  assertClose(straightAngle, 180);

  const depthAngle = calculateAngle3D(
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 }
  );
  assertClose(depthAngle, 90);
});

test("knee_extension & knee_flexion measure 90° bent and 180° extended", () => {
  const bentPose = makePose({
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.5, z: 0 },
    [LANDMARKS.RIGHT_KNEE]: { x: 0.7, y: 0.5, z: 0 },
    [LANDMARKS.RIGHT_ANKLE]: { x: 0.7, y: 0.8, z: 0 },
  });
  assertClose(calculateJointAngle(bentPose, "knee_extension"), 90);
  assertClose(calculateJointAngle(bentPose, "knee_flexion"), 90);

  const extendedPose = makePose({
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.5, z: 0 },
    [LANDMARKS.RIGHT_KNEE]: { x: 0.7, y: 0.5, z: 0 },
    [LANDMARKS.RIGHT_ANKLE]: { x: 0.9, y: 0.5, z: 0 },
  });
  assertClose(calculateJointAngle(extendedPose, "knee_extension"), 180);
});

test("hip_abduction measures 0° neutral and 35° abducted", () => {
  const neutralPose = makePose({
    [LANDMARKS.RIGHT_SHOULDER]: { x: 0.45, y: 0.3, z: 0 },
    [LANDMARKS.RIGHT_HIP]: { x: 0.45, y: 0.6, z: 0 },
    [LANDMARKS.RIGHT_KNEE]: { x: 0.45, y: 0.85, z: 0 },
  });
  assertClose(calculateJointAngle(neutralPose, "hip_abduction"), 0);

  const rad = (35 * Math.PI) / 180;
  const abductedPose = makePose({
    [LANDMARKS.RIGHT_SHOULDER]: { x: 0.45, y: 0.3, z: 0 },
    [LANDMARKS.RIGHT_HIP]: { x: 0.45, y: 0.6, z: 0 },
    [LANDMARKS.RIGHT_KNEE]: {
      x: 0.45 - 0.25 * Math.sin(rad),
      y: 0.6 + 0.25 * Math.cos(rad),
      z: 0,
    },
  });
  assertClose(calculateJointAngle(abductedPose, "hip_abduction"), 35);
});

test("shoulder_elevation measures 0° resting, 90° horizontal, and 160° overhead", () => {
  const resting = makePose({
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.6, z: 0 },
    [LANDMARKS.RIGHT_SHOULDER]: { x: 0.5, y: 0.3, z: 0 },
    [LANDMARKS.RIGHT_ELBOW]: { x: 0.5, y: 0.5, z: 0 },
  });
  assertClose(calculateJointAngle(resting, "shoulder_elevation"), 0);

  const horizontal = makePose({
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.6, z: 0 },
    [LANDMARKS.RIGHT_SHOULDER]: { x: 0.5, y: 0.3, z: 0 },
    [LANDMARKS.RIGHT_ELBOW]: { x: 0.7, y: 0.3, z: 0 },
  });
  assertClose(calculateJointAngle(horizontal, "shoulder_elevation"), 90);

  const rad20 = (20 * Math.PI) / 180;
  const overhead = makePose({
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.6, z: 0 },
    [LANDMARKS.RIGHT_SHOULDER]: { x: 0.5, y: 0.3, z: 0 },
    [LANDMARKS.RIGHT_ELBOW]: {
      x: 0.5 + 0.2 * Math.sin(rad20),
      y: 0.3 - 0.2 * Math.cos(rad20),
      z: 0,
    },
  });
  assertClose(calculateJointAngle(overhead, "shoulder_elevation"), 160);
});

test("returns null when landmark visibility falls below threshold", () => {
  const occludedPose = makePose({
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.5, visibility: 0.9 },
    [LANDMARKS.RIGHT_KNEE]: { x: 0.7, y: 0.5, visibility: 0.2 },
    [LANDMARKS.RIGHT_ANKLE]: { x: 0.9, y: 0.5, visibility: 0.9 },
  });
  assert.equal(calculateJointAngle(occludedPose, "knee_extension"), null);
});

test("supports left side selection and torso lean detection", () => {
  const leftPose = makePose({
    [LANDMARKS.LEFT_HIP]: { x: 0.5, y: 0.5 },
    [LANDMARKS.LEFT_KNEE]: { x: 0.3, y: 0.5 },
    [LANDMARKS.LEFT_ANKLE]: { x: 0.3, y: 0.8 },
    [LANDMARKS.LEFT_SHOULDER]: { x: 0.4, y: 0.3 },
    [LANDMARKS.RIGHT_SHOULDER]: { x: 0.6, y: 0.3 },
    [LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.5 },
  });
  assertClose(calculateJointAngle(leftPose, "knee_extension", { side: "left" }), 90);
  assertClose(calculateTorsoLeanDeg(leftPose), 0);
});

test("EMA smoother dampens noisy spikes", () => {
  const smoother = createAngleSmoother(0.5);
  assert.equal(smoother.update(100), 100);
  assert.equal(smoother.update(120), 110);
  smoother.reset();
  assert.equal(smoother.update(80), 80);
});