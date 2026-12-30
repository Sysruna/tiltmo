# Korean Regulatory Compliance Notes (`2026-12-30` Baseline)
1. **Light Pollution Prevention Act (`조명환경관리구역`)**:
   - Evening (`sunset+60m..24:00`): Zone 1 `400`, Zone 2 `800`, Zone 3 `1,000`, Zone 4 `1,500 cd/m²`.
   - Late Night (`24:00..sunrise-60m`): Zone 1 `50`, Zone 2 `400`, Zone 3 `800`, Zone 4 `1,000 cd/m²`.
   - Vertical illuminance: Zones 1–3 `<=10 lx`, Zone 4 `<=25 lx`. Verify municipal ordinance for Zone 4 decorative average (`25 vs 15 cd/m²`).
2. **Outdoor Advertisements Act (`창문 이용 광고물`)**:
   - Displays mounted *inside* glass visible from outside can still be regulated as window signage.
   - Flashing/signal-colored content within `30m` of a traffic signal below `15m` height is blocked by `evaluateWindowAdGuardrail`.
3. **PIPA Art. 23/25 & Dec 18, 2026 PIPC Smart-Glass Guideline**:
   - Zero-storage real-time AI vision still requires visible active-indicator signage. `ActiveIndicatorStateMachine` fails closed unless `indicator_state === "ON_VERIFIED"` and `audio_capture === false`.
