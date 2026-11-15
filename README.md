# KinetiQRehab — Intelligent Home Physiotherapy Assistant

> Built for the **African Technology Forum (ATF) AI Challenge** | Licensed under **Apache 2.0**

KinetiQRehab is a privacy-first web application that helps patients recovering from surgery or injury perform prescribed physiotherapy exercises accurately at home using a smartphone or laptop camera.

## Core Design Principles

1. **Privacy by Architecture**: MediaPipe Pose runs client-side in the browser via WebAssembly. Raw camera video and frames **never leave the patient's device**—only compact JSON telemetry is transmitted to the backend[cite: 12].
2. **Real-Time Explainable Feedback**: Joint-angle trigonometry, repetition state tracking, and color-coded skeletal overlays (`Green` = in range, `Yellow` = partial, `Red` = unsafe compensation) execute locally at ~30 FPS[cite: 12].
3. **Deterministic Safety + LLM Coaching**: Form errors are detected by deterministic kinematic rules[cite: 12]. The LLM translates structured movement deviations into plain-language coaching cues and receives zero video or patient PII[cite: 12].
4. **Clinician in Control**: Exercise prescriptions, target angle ranges, and pain stop-rules are set by physiotherapists and reviewed on a clinician dashboard[cite: 12].

---

## Repository Structure

```text
├── frontend/    # React, TypeScript, Tailwind CSS, WebRTC, MediaPipe Pose WASM
├── backend/     # Python, FastAPI, PostgreSQL, SQLAlchemy, Alembic, Pytest
├── ml/          # Offline kinematic math verification, threshold schemas, evaluation scripts
├── docs/        # System Architecture, DFD, STRIDE Threat Model, Model Card, Consent Copy
├── LICENSE      # Apache License 2.0
└── NOTICE       # Attribution & third-party license notices