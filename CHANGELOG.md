# Changelog

All notable changes to **`Sysruna/tiltmo`** are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and Semantic Versioning.

## [0.1.0] - 2026-12-30
### Added
- Zero-dep Kooima (2008) orthonormal screen-basis projection keeping z=0 window corners pixel-invariant
- RAM-only ephemeral [x,y,z] eye pose (additionalProperties:false rejects frames, landmarks & biometric IDs)
- 5 runtime invariants, 63 mm IPD pinhole calibration, OLED 18/7 burn-in drift & hotspot attenuation LUT
- Built-in KR Light Pollution zone_1..4 auto-dimmer, <30m signal guardrail & Fail-Closed PIPA indicator FSM
- Byte-pinned `v0.2.2` shared contracts (`schemas/contracts/contracts.lock.json`) and CI conformance checks.
- Machine-readable AI discovery files (`AGENTS.md`, `llms.txt`, `llms-full.txt`, `CITATION.cff`, and `README.ko.md`).
- Automated supply-chain hardening (`.github/dependabot.yml` and pinned OpenSSF Scorecard workflow).
