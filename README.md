<p align="center"><img src="assets/banner.svg" alt="Sysruna tiltmo banner" width="100%"></p>

# Sysruna / tiltmo

**Head-Coupled Kooima (2008) Off-Axis 3D Spatial Viewport & Transparent Display Runtime** with **RAM-only eye-pose privacy** and **Korean Light-Pollution / Outdoor-Signage / PIPA Guardrails**.

[한국어 README (README.ko.md)](README.ko.md) · [Agent Spec (`llms.txt`)](llms.txt) · [Contracts](docs/CONTRACTS.md) · [KR Compliance](docs/LEGAL_COMPLIANCE_KR.md) · [Showcase](https://www.sysruna.com/oss/tiltmo)

## Key Capabilities
- **`packages/core` (Zero-Dep Kooima Engine)**: Generalized orthonormal screen-basis (`vr, vu, vn`) off-axis frustum keeping `z = 0` window-plane points pixel-invariant across arbitrary eye movements, plus 5 runtime invariant guards (`metersToScene`, aspect-ratio lock, `plane_scale === [1,1,1]`, skybox ban, monocular `z <= 0` clamp, default `0.55` gain).
- **`packages/tracker` (Ephemeral RAM-Only Privacy)**: `EyePoseProvider` / `ProjectionMatrixBuilder` interfaces (DisplayXR `'inline-3d'` ready), `63 mm` IPD pinhole calibration, non-blocking `LiveStreamFrameGate`, iOS `DeviceOrientationEvent` fallback, and strict `additionalProperties: false` biometric rejection.
- **`packages/render-three` & `packages/render-vrm`**: Three.js r187 compatible helpers, OLED `18/7` anti-burn-in micro-drift, rear-projection radial hotspot LUT, and optional MIT `@pixiv/three-vrm` adapter.
- **`packages/compliance` (Built-In Legal Guardrails)**: KR Light Pollution Act `zone_1..zone_4` astronomical sun-clock auto-dimmer (`400/50` to `1500/1000 cd/m²`), Outdoor Ads Act `<30m` traffic-signal flash/color guardrail, and Fail-Closed PIPA Art. 23/25 & Dec 2026 Smart-Glass `ActiveIndicatorStateMachine` + notice generator.

## Quick Start
```bash
git clone https://github.com/Sysruna/tiltmo.git && cd tiltmo
npm install && npm run typecheck && npm test
python3 tools/verify_license_zones.py
```

## License
Apache License 2.0 — see [LICENSE](LICENSE), [NOTICE](NOTICE), and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
