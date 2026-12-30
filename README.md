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

<!-- sysruna-ecosystem-v022 -->
## Sysruna Agent-Native Control Plane (31 Modular Repositories)

Every module in the **[Sysruna](https://github.com/Sysruna)** ecosystem is **100% standalone**, vendor-neutral, licensed under **Apache-2.0**, and shares **byte-pinned `v0.2.2` Draft 2020-12 JSON Schema contracts**, **RFC 9457 Problem Details**, and **stateless MCP `2026-07-28`**. Compose any subset independently or orchestrate **29 registered downstream services** behind [`Sysruna/ereon`](https://github.com/Sysruna/ereon) (`factscan` incubates Stage-1 inside `siftdex`).

- **Identity & Secrets**: [`ufq-id`](https://github.com/Sysruna/ufq-id) · [`safedok`](https://github.com/Sysruna/safedok) · [`sigpass`](https://github.com/Sysruna/sigpass)
- **Governance, Evaluation, Grants & Discovery**: [`rolemd`](https://github.com/Sysruna/rolemd) · [`vestmd`](https://github.com/Sysruna/vestmd) · [`agentapis`](https://github.com/Sysruna/agentapis) · [`toolskim`](https://github.com/Sysruna/toolskim) · [`gorigate`](https://github.com/Sysruna/gorigate) · [`spanproof`](https://github.com/Sysruna/spanproof) · [`seednow`](https://github.com/Sysruna/seednow) · [`factscan`](https://github.com/Sysruna/factscan)
- **Memory, Kinship & Routing**: [`memseal`](https://github.com/Sysruna/memseal) · [`wayve`](https://github.com/Sysruna/wayve) · [`fromfive`](https://github.com/Sysruna/fromfive) · [`folkdex`](https://github.com/Sysruna/folkdex)
- **Execution, Browser, Voice, KVM, Spatial & Alerts**: [`kaged`](https://github.com/Sysruna/kaged) · [`leowser`](https://github.com/Sysruna/leowser) · [`clearsip`](https://github.com/Sysruna/clearsip) · [`knokup`](https://github.com/Sysruna/knokup) · [`brefin`](https://github.com/Sysruna/brefin) · [`cellvane`](https://github.com/Sysruna/cellvane) · [`siftdex`](https://github.com/Sysruna/siftdex) · [`keyhelm`](https://github.com/Sysruna/keyhelm) · [`tiltmo`](https://github.com/Sysruna/tiltmo)
- **Orchestration, Stage, Intents, Intake & Settlement**: [`ereon`](https://github.com/Sysruna/ereon) · [`syncdok`](https://github.com/Sysruna/syncdok) · [`relaypad`](https://github.com/Sysruna/relaypad) · [`vroker`](https://github.com/Sysruna/vroker) · [`mimeroom`](https://github.com/Sysruna/mimeroom) · [`podtap`](https://github.com/Sysruna/podtap) · [`askbay`](https://github.com/Sysruna/askbay)

Indexes: [Portal (`www.sysruna.com/oss`)](https://www.sysruna.com/oss) · [Org Profile](https://github.com/Sysruna) · [OSS Benchmarks](https://github.com/Sysruna/.github/blob/main/docs/OSS_BENCHMARKS.md) · [`llms.txt`](https://www.sysruna.com/llms.txt) · [`llms-full.txt`](https://www.sysruna.com/llms-full.txt)
<!-- /sysruna-ecosystem-v022 -->
