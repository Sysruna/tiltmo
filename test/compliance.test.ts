import { describe, expect, it } from "vitest";
import {
  ActiveIndicatorStateMachine,
  evaluateLuminancePolicy,
  evaluateWindowAdGuardrail,
  generatePipaNoticeSign,
} from "../packages/compliance/src/index.js";

describe("tiltmo KR Light Pollution, Outdoor Ads & PIPA compliance guardrails", () => {
  it("dims a 5000 cd/m² transparent LED to statutory Zone 1 late-night cap (50 cd/m²)", () => {
    const res = evaluateLuminancePolicy({ zone: "zone_1", panelCdM2: 5000, localHourKst: 2 });
    expect(res.period).toBe("late_night");
    expect(res.exceeds_without_dimming).toBe(true);
    expect(res.clamped_cd_m2).toBe(50);
    expect(res.dimming_multiplier).toBeCloseTo(0.01, 4);

    const z4 = evaluateLuminancePolicy({ zone: "zone_4", panelCdM2: 5000, localHourKst: 20 });
    expect(z4.clamped_cd_m2).toBe(1500);
    expect(z4.ordinance_warning).toContain("25 vs 15");
  });

  it("blocks flashing/signal-colored window ads within 30m of a traffic signal below 15m height", () => {
    const out = evaluateWindowAdGuardrail({
      trafficSignalDistanceM: 18,
      mountingHeightM: 3.2,
      allowFlashing: true,
      usesTrafficSignalColors: true,
    });
    expect(out.allowed).toBe(false);
    expect(out.violations).toHaveLength(2);
    expect(out.safePresetApplied.flashing).toBe(false);
    expect(out.safePresetApplied.minStaticHoldSec).toBe(9);
  });

  it("fails closed on ActiveIndicatorStateMachine until indicator is ON_VERIFIED", () => {
    const sm = new ActiveIndicatorStateMachine();
    expect(() => sm.assertCanStartCameraTracking()).toThrow(/Fail-Closed/);
    sm.verifyHardwareIndicatorOn();
    expect(() => sm.assertCanStartCameraTracking()).not.toThrow();
    const att = sm.getPrivacyAttestation();
    expect(att.storage).toBe("none");
    expect(att.audio_capture).toBe(false);
    expect(generatePipaNoticeSign({ operatorName: "Cafe", purpose: "3D", contact: "02-0000" })).toContain("비저장");
  });
});
