import { describe, expect, it } from "vitest";
import {
  calibrateEyePoseFromMatrix4x4,
  LiveStreamFrameGate,
  requestIosOrientationPermission,
  sanitizeEphemeralEyePose,
} from "../packages/tracker/src/index.js";

describe("tiltmo RAM-only tracker privacy & frame-drop gate", () => {
  it("accepts clean ephemeral [x,y,z] poses and rejects frames, landmarks, or biometric IDs", () => {
    const clean = sanitizeEphemeralEyePose({
      x_mm: 12, y_mm: -8, z_mm: 620, confidence: 0.9, timestamp_ms: 1000, mode: "face_landmarker",
    });
    expect(clean.z_mm).toBe(620);

    expect(() => sanitizeEphemeralEyePose({
      x_mm: 0, y_mm: 0, z_mm: 600, confidence: 0.9, timestamp_ms: 1000, mode: "face_landmarker", landmarks: [1, 2, 3],
    })).toThrow(/forbidden field/i);

    expect(() => sanitizeEphemeralEyePose({
      x_mm: 0, y_mm: 0, z_mm: 600, confidence: 0.9, timestamp_ms: 1000, mode: "face_landmarker", extra_tag: "x",
    })).toThrow(/additionalProperties/);
  });

  it("drops concurrent frames inside LiveStreamFrameGate and handles iOS permission denial", async () => {
    const gate = new LiveStreamFrameGate(0.5);
    expect(gate.tryAcquire()).toBe(true);
    expect(gate.tryAcquire()).toBe(false);
    expect(gate.droppedFrames).toBe(1);
    const pose = calibrateEyePoseFromMatrix4x4([1, 0, 0], 63, 640);
    const sm = gate.releaseWithPose(pose);
    expect(sm.z_mm).toBeGreaterThan(200);

    const ios = await requestIosOrientationPermission({ requestPermission: async () => "denied" });
    expect(ios.status).toBe("denied");
    expect(ios.hint).toContain("Safari");
  });
});
