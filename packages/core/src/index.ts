export type Vec3 = readonly [number, number, number];

export interface ScreenBasis {
  pa: Vec3; // Lower-left corner in world space
  pb: Vec3; // Lower-right corner in world space
  pc: Vec3; // Upper-left corner in world space
}

export interface ViewportPlaneConfig {
  width_m: number;
  height_m: number;
  meters_to_scene: number;
  plane_scale: Vec3;
  canvas_width_px: number;
  canvas_height_px: number;
  clamp_popout_z_le_zero: boolean;
  parallax_gain: number; // default 0.55 (1.0 physical window, 0.0 fixed)
}

export interface FrustumBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
  near: number;
  far: number;
  eyeScene: Vec3;
  matrixElements: number[]; // column-major 4x4 perspective matrix (Three.js Matrix4 compatible)
}

export function sub(a: Vec3, b: Vec3): Vec3 { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
export function dot(a: Vec3, b: Vec3): number { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
export function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
export function len(a: Vec3): number { return Math.hypot(a[0], a[1], a[2]); }
export function norm(a: Vec3): Vec3 {
  const l = len(a);
  if (l <= 1e-12) throw new Error("Degenerate zero-length vector in Kooima screen basis.");
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** Validate the 5 mandatory Tiltmo runtime projection invariants. */
export function assertValidViewportPlane(cfg: ViewportPlaneConfig, opts?: { hasSkybox?: boolean }): void {
  if (!(cfg.width_m > 0) || !(cfg.height_m > 0)) {
    throw new Error("Viewport physical width_m and height_m must be > 0.");
  }
  if (!(cfg.meters_to_scene > 0)) {
    throw new Error("meters_to_scene must be explicitly > 0.");
  }
  if (cfg.plane_scale[0] !== 1 || cfg.plane_scale[1] !== 1 || cfg.plane_scale[2] !== 1) {
    throw new Error("ProjectionPlane scale MUST be [1, 1, 1] to preserve off-axis calibration.");
  }
  if (cfg.parallax_gain < 0 || cfg.parallax_gain > 1) {
    throw new Error("parallax_gain must be within [0, 1] (default 0.55).");
  }
  const physAspect = cfg.width_m / cfg.height_m;
  const pxAspect = cfg.canvas_width_px / cfg.canvas_height_px;
  if (Math.abs(physAspect - pxAspect) / physAspect > 0.08) {
    throw new Error(`Aspect ratio mismatch >8%: physical=${physAspect.toFixed(3)} vs canvas=${pxAspect.toFixed(3)}.`);
  }
  if (opts?.hasSkybox) {
    throw new Error("Infinite skybox is prohibited inside a fixed-window viewport; use a finite room box.");
  }
}

/** Apply parallax sensitivity gain (default 0.55) relative to nominal centered viewing distance. */
export function applyParallaxGain(rawEye: Vec3, neutralEye: Vec3, gain = 0.55): Vec3 {
  return [
    neutralEye[0] + (rawEye[0] - neutralEye[0]) * gain,
    neutralEye[1] + (rawEye[1] - neutralEye[1]) * gain,
    Math.max(0.05, neutralEye[2] + (rawEye[2] - neutralEye[2]) * gain),
  ];
}

/** Prevent monocular pop-out artifacts when viewing without stereo hardware. */
export function clampMonocularPopout(zScene: number, clampEnabled = true): number {
  return clampEnabled ? Math.min(0, zScene) : zScene;
}

/** Build column-major 4x4 perspective matrix matching Three.js Matrix4.makePerspective. */
export function buildColumnMajorPerspectiveMatrix(
  left: number, right: number, top: number, bottom: number, near: number, far: number
): number[] {
  const x = (2 * near) / (right - left);
  const y = (2 * near) / (top - bottom);
  const a = (right + left) / (right - left);
  const b = (top + bottom) / (top - bottom);
  const c = -(far + near) / (far - near);
  const d = -(2 * far * near) / (far - near);
  return [
    x, 0, 0, 0,
    0, y, 0, 0,
    a, b, c, -1,
    0, 0, d, 0,
  ];
}

/**
 * Kooima (2008) Generalized Perspective Projection using orthonormal screen basis (vr, vu, vn).
 * Works for tilted kiosks, L-corner panels, and upright transparent glass panes.
 */
export function computeKooimaGeneralizedFrustum(
  basis: ScreenBasis,
  eyeWorld: Vec3,
  near = 0.05,
  far = 100
): FrustumBounds {
  const vr = norm(sub(basis.pb, basis.pa));
  const vu = norm(sub(basis.pc, basis.pa));
  const vn = norm(cross(vr, vu));

  const va = sub(basis.pa, eyeWorld);
  const vb = sub(basis.pb, eyeWorld);
  const vc = sub(basis.pc, eyeWorld);

  const d = -dot(va, vn);
  if (d <= 1e-4) {
    throw new Error("Eye position must remain in front of the viewport plane (d > 0).");
  }
  const left = (dot(vr, va) * near) / d;
  const right = (dot(vr, vb) * near) / d;
  const bottom = (dot(vu, va) * near) / d;
  const top = (dot(vu, vc) * near) / d;

  return {
    left, right, top, bottom, near, far,
    eyeScene: eyeWorld,
    matrixElements: buildColumnMajorPerspectiveMatrix(left, right, top, bottom, near, far),
  };
}

/** Centered z=0 Fixed-Window shortcut matching physical width W, height H (scene units). */
export function computeCenteredWindowFrustum(
  widthScene: number,
  heightScene: number,
  eyeScene: Vec3,
  near = 0.05,
  far = 100
): FrustumBounds {
  const hw = widthScene / 2;
  const hh = heightScene / 2;
  return computeKooimaGeneralizedFrustum(
    { pa: [-hw, -hh, 0], pb: [hw, -hh, 0], pc: [-hw, hh, 0] },
    eyeScene,
    near,
    far
  );
}

/** Project a world-space point through the off-axis frustum relative to eye position to NDC [-1, 1]. */
export function projectWorldPointToScreenNdc(worldPt: Vec3, frustum: FrustumBounds): { ndcX: number; ndcY: number; ndcZ: number } {
  const vx = worldPt[0] - frustum.eyeScene[0];
  const vy = worldPt[1] - frustum.eyeScene[1];
  const vz = worldPt[2] - frustum.eyeScene[2];
  const m = frustum.matrixElements;
  const cx = m[0] * vx + m[4] * vy + m[8] * vz + m[12];
  const cy = m[1] * vx + m[5] * vy + m[9] * vz + m[13];
  const cz = m[2] * vx + m[6] * vy + m[10] * vz + m[14];
  const cw = m[3] * vx + m[7] * vy + m[11] * vz + m[15];
  return { ndcX: cx / cw, ndcY: cy / cw, ndcZ: cz / cw };
}
