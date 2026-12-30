export type TrackingMode = "face_landmarker" | "gyro_fallback" | "mouse_sim" | "static_center";

export interface EphemeralEyePose {
  x_mm: number;
  y_mm: number;
  z_mm: number;
  confidence: number;
  timestamp_ms: number;
  mode: TrackingMode;
}

export interface EyePoseProvider {
  readonly mode: TrackingMode;
  getLatestPose(): EphemeralEyePose;
  recenter(): void;
}

export interface ProjectionMatrixBuilder {
  build(pose: EphemeralEyePose): number[];
}

const ALLOWED_POSE_KEYS = new Set(["x_mm", "y_mm", "z_mm", "confidence", "timestamp_ms", "mode"]);
const FORBIDDEN_BIOMETRIC_KEYS = ["frame", "image", "buffer", "pixels", "landmarks", "blendshapes", "embedding", "identity", "user_id"];

/**
 * Strictly validate RAM-only ephemeral eye pose against eye-pose-ephemeral.schema.json invariants.
 * Rejects any payload carrying raw camera frames, 478 landmarks, blendshapes, or biometric identifiers.
 */
export function sanitizeEphemeralEyePose(input: Record<string, unknown>): EphemeralEyePose {
  const keys = Object.keys(input);
  for (const bad of FORBIDDEN_BIOMETRIC_KEYS) {
    if (keys.some((k) => k.toLowerCase().includes(bad))) {
      throw new Error(`Privacy boundary violation: forbidden field '${bad}' detected in ephemeral eye pose.`);
    }
  }
  for (const k of keys) {
    if (!ALLOWED_POSE_KEYS.has(k)) {
      throw new Error(`eye-pose-ephemeral additionalProperties=false rejected key '${k}'.`);
    }
  }
  const z = Number(input.z_mm);
  if (!Number.isFinite(z) || z <= 0) {
    throw new Error("z_mm must be a finite positive distance in millimeters.");
  }
  const mode = String(input.mode) as TrackingMode;
  if (!["face_landmarker", "gyro_fallback", "mouse_sim", "static_center"].includes(mode)) {
    throw new Error(`Unsupported tracking mode: ${mode}`);
  }
  const conf = Number(input.confidence);
  return {
    x_mm: Number(input.x_mm) || 0,
    y_mm: Number(input.y_mm) || 0,
    z_mm: z,
    confidence: Math.max(0, Math.min(1, Number.isFinite(conf) ? conf : 0)),
    timestamp_ms: Math.max(0, Number(input.timestamp_ms) || 0),
    mode,
  };
}

/**
 * Convert MediaPipe 4x4 facial transformation matrix translation column to physical mm using 63 mm IPD pinhole scaling.
 */
export function calibrateEyePoseFromMatrix4x4(
  translationXyz: readonly [number, number, number],
  measuredIpdPx: number,
  frameWidthPx: number,
  assumedHorizFovDeg = 60,
  realIpdMm = 63,
  timestampMs = Date.now(),
  offsetMm: readonly [number, number, number] = [0, 0, 0]
): EphemeralEyePose {
  const focalPx = (frameWidthPx / 2) / Math.tan((assumedHorizFovDeg * Math.PI) / 360);
  const estZmm = measuredIpdPx > 1 ? (realIpdMm * focalPx) / measuredIpdPx : 600;
  return {
    x_mm: translationXyz[0] * 10 - offsetMm[0],
    y_mm: translationXyz[1] * 10 - offsetMm[1],
    z_mm: Math.max(150, estZmm - offsetMm[2]),
    confidence: measuredIpdPx > 8 ? 0.92 : 0.4,
    timestamp_ms: timestampMs,
    mode: "face_landmarker",
  };
}

/**
 * LIVE_STREAM non-blocking frame drop gate decoupling 60-120 Hz render loop from async detector inference rate.
 */
export class LiveStreamFrameGate {
  private busy = false;
  private smoothed: EphemeralEyePose;
  private alpha: number;
  droppedFrames = 0;

  constructor(alpha = 0.25) {
    this.alpha = Math.max(0.05, Math.min(1, alpha));
    this.smoothed = { x_mm: 0, y_mm: 0, z_mm: 600, confidence: 1, timestamp_ms: 0, mode: "static_center" };
  }

  tryAcquire(): boolean {
    if (this.busy) {
      this.droppedFrames++;
      return false;
    }
    this.busy = true;
    return true;
  }

  releaseWithPose(next: EphemeralEyePose): EphemeralEyePose {
    const clean = sanitizeEphemeralEyePose(next as unknown as Record<string, unknown>);
    this.smoothed = {
      x_mm: this.smoothed.x_mm + (clean.x_mm - this.smoothed.x_mm) * this.alpha,
      y_mm: this.smoothed.y_mm + (clean.y_mm - this.smoothed.y_mm) * this.alpha,
      z_mm: this.smoothed.z_mm + (clean.z_mm - this.smoothed.z_mm) * this.alpha,
      confidence: clean.confidence,
      timestamp_ms: clean.timestamp_ms,
      mode: clean.mode,
    };
    this.busy = false;
    return this.smoothed;
  }

  getPose(): EphemeralEyePose {
    return { ...this.smoothed };
  }
}

/** iOS Safari DeviceOrientationEvent fallback note (HTTPS + transient gesture activation required). */
export async function requestIosOrientationPermission(
  eventCtor?: { requestPermission?: () => Promise<"granted" | "denied"> }
): Promise<{ status: "granted" | "denied" | "not_required"; hint?: string }> {
  if (eventCtor && typeof eventCtor.requestPermission === "function") {
    const res = await eventCtor.requestPermission();
    return {
      status: res,
      hint: res === "denied" ? "iOS Safari may require restarting the browser after revoking motion permission." : undefined,
    };
  }
  return { status: "not_required" };
}
