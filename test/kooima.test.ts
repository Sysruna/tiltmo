import { describe, expect, it } from "vitest";
import {
  applyParallaxGain,
  assertValidViewportPlane,
  clampMonocularPopout,
  computeCenteredWindowFrustum,
  projectWorldPointToScreenNdc,
} from "../packages/core/src/index.js";

describe("tiltmo Kooima (2008) off-axis projection & invariants", () => {
  it("keeps z=0 window-plane corners pixel-invariant across arbitrary eye movements", () => {
    const fCenter = computeCenteredWindowFrustum(1.6, 0.9, [0, 0, 1.2]);
    const fLeft = computeCenteredWindowFrustum(1.6, 0.9, [-0.35, 0.18, 0.95]);
    const topRightCorner: readonly [number, number, number] = [0.8, 0.45, 0];

    const p1 = projectWorldPointToScreenNdc(topRightCorner, fCenter);
    const p2 = projectWorldPointToScreenNdc(topRightCorner, fLeft);
    expect(p1.ndcX).toBeCloseTo(1.0, 5);
    expect(p1.ndcY).toBeCloseTo(1.0, 5);
    expect(p2.ndcX).toBeCloseTo(1.0, 5);
    expect(p2.ndcY).toBeCloseTo(1.0, 5);
  });

  it("shifts recessed z<0 objects onto exact ray-window intersection (+0.125 NDC when eye moves right)", () => {
    const p = [0, 0, -0.5] as const;
    const fCenter = computeCenteredWindowFrustum(1.6, 0.9, [0, 0, 1.0]);
    const fRight = computeCenteredWindowFrustum(1.6, 0.9, [0.3, 0, 1.0]);
    expect(projectWorldPointToScreenNdc(p, fCenter).ndcX).toBeCloseTo(0, 5);
    expect(projectWorldPointToScreenNdc(p, fRight).ndcX).toBeCloseTo(0.125, 5);
  });

  it("enforces plane_scale, skybox ban, gain 0.55, and monocular pop-out clamp", () => {
    expect(() => assertValidViewportPlane({
      width_m: 1.6, height_m: 0.9, meters_to_scene: 1,
      plane_scale: [2, 1, 1], canvas_width_px: 1600, canvas_height_px: 900,
      clamp_popout_z_le_zero: true, parallax_gain: 0.55,
    })).toThrow(/scale/);

    expect(() => assertValidViewportPlane({
      width_m: 1.6, height_m: 0.9, meters_to_scene: 1,
      plane_scale: [1, 1, 1], canvas_width_px: 1600, canvas_height_px: 900,
      clamp_popout_z_le_zero: true, parallax_gain: 0.55,
    }, { hasSkybox: true })).toThrow(/skybox/i);

    expect(clampMonocularPopout(0.4, true)).toBe(0);
    expect(applyParallaxGain([0.2, 0, 1.0], [0, 0, 1.0], 0.55)[0]).toBeCloseTo(0.11, 5);
  });
});
