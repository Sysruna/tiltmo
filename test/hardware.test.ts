import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildAlignmentCubeSpec, buildRadialHotspotLut, computeOledBurnInDrift } from "../packages/render-three/src/index.js";
import { assertVrmLicenseSafe, mapClearsipEnergyToViseme } from "../packages/render-vrm/src/index.js";

describe("tiltmo hardware profiles, optical LUT, OLED drift & VRM license guard", () => {
  it("loads LG 55EW5G-V asymmetric 121.7mm bezel & conservative Muxwave transmittance floor", () => {
    const lg = JSON.parse(fs.readFileSync(path.resolve("profiles/lg-55ew5g-v.json"), "utf-8"));
    expect(lg.bezel_mm.bottom).toBe(121.7);
    expect(lg.requires_burn_in_drift).toBe(true);
    const mux = JSON.parse(fs.readFileSync(path.resolve("profiles/muxwave-series-m.json"), "utf-8"));
    expect(mux.transmittance_pct).toBe(80);
  });

  it("builds hotspot LUT, anti-burn-in drift, recessed cube & enforces VRM license gate", () => {
    const lut = buildRadialHotspotLut(5, 2.2);
    expect(lut.gains[12]).toBeLessThan(lut.gains[0]);
    expect(Math.abs(computeOledBurnInDrift(75).dx_mm)).toBeLessThanOrEqual(1.5);
    expect(buildAlignmentCubeSpec(1.6, 0.9, 0.6).backFaceZ).toBe(-0.6);
    expect(mapClearsipEnergyToViseme(0.2)).toBeGreaterThan(0.5);
    expect(() => assertVrmLicenseSafe("CC-BY-NC-SA-4.0")).toThrow(/Blocked/);
    expect(() => assertVrmLicenseSafe("MIT")).not.toThrow();
  });
});
