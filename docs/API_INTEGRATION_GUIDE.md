# Ecosystem Integration Guide (`Zero Lock-In`)
`tiltmo` operates 100% standalone. Optional integrations bind via contracts only:
- `ereon` — Mount `tiltmo` as an optional spatial viewport node in dual-mode shells.
- `clearsip` — Feed real-time speech RMS energy to `mapClearsipEnergyToViseme()` for optional VRM lip-sync.
- `knokup` — Require 1-Tap HITL approval before enabling camera tracking or overriding late-night dimming.
- `memseal` — Strictly isolated: ephemeral `[x, y, z]` eye coordinates never enter long-term memory.
