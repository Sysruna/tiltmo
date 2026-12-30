# AGENTS.md — Sysruna/tiltmo

Technical guide for AI agents integrating or modifying `tiltmo` (`v0.1.0`, Apache-2.0, `layer: interfaces`).

## Architecture & Packages
- `packages/core` — Zero-dep Kooima (2008) generalized off-axis projection & 5 runtime invariant guards.
- `packages/tracker` — Ephemeral RAM-only `EyePoseProvider`, 63 mm IPD pinhole calibration, `LiveStreamFrameGate`, iOS `DeviceOrientationEvent` fallback.
- `packages/render-three` — Three.js r187 off-axis matrix helper, finite room box, Alignment Cube, OLED anti-burn-in drift, radial hotspot LUT.
- `packages/render-vrm` — Optional MIT `@pixiv/three-vrm` adapter for `clearsip`/`syncdok` gaze & viseme cues.
- `packages/compliance` — KR Light Pollution Prevention Act `zone_1..zone_4` astronomical auto-dimmer, Outdoor Advertisements Act window-signage guardrails, PIPA Art. 23/25 & Dec 2026 Smart-Glass active indicator state machine.

## Hard Privacy & Regulatory Invariants
- Never persist or transmit camera frames, 478 facial landmarks, 52 blendshapes, or biometric IDs (`eye-pose-ephemeral.schema.json` enforces `additionalProperties: false`).
- `ActiveIndicatorStateMachine` fails closed: camera tracking cannot start unless indicator state is `ON_VERIFIED` and `audio_capture === false`.
- Default parallax sensitivity multiplier is `0.55`, monocular pop-out clamped to `z <= 0`.
