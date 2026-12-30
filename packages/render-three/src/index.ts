export interface HotspotLut {
  gridSize: number;
  gains: number[]; // radial attenuation multipliers in [0.65, 1.0]
}

/**
 * Generate a radial attenuation LUT to mitigate center hotspots on high-gain (>1.3) rear-projection films.
 */
export function buildRadialHotspotLut(gridSize = 9, filmGain = 1.2): HotspotLut {
  const n = Math.max(3, gridSize);
  const strength = filmGain > 1.3 ? Math.min(0.35, (filmGain - 1.3) * 0.25) : 0;
  const gains: number[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = (x / (n - 1)) * 2 - 1;
      const dy = (y / (n - 1)) * 2 - 1;
      const r = Math.min(1, Math.hypot(dx, dy) / Math.SQRT2);
      gains.push(Number((1 - strength * (1 - r * r)).toFixed(4)));
    }
  }
  return { gridSize: n, gains };
}

/**
 * Subtle anti-burn-in pixel/sub-mm drift oscillator for 18/7 transparent OLED panels (e.g. LG 55EW5G-V).
 */
export function computeOledBurnInDrift(elapsedSec: number, amplitudeMm = 1.5, periodSec = 300): { dx_mm: number; dy_mm: number } {
  const w = (2 * Math.PI * elapsedSec) / Math.max(10, periodSec);
  return {
    dx_mm: Number((Math.sin(w) * amplitudeMm).toFixed(4)),
    dy_mm: Number((Math.cos(w * 0.7) * amplitudeMm).toFixed(4)),
  };
}

/** Generate Alignment Cube corners recessed strictly behind z=0 window plane for visual calibration. */
export function buildAlignmentCubeSpec(widthScene: number, heightScene: number, depthScene: number) {
  const hw = widthScene / 2;
  const hh = heightScene / 2;
  return {
    frontFaceZ: 0,
    backFaceZ: -Math.abs(depthScene),
    corners: [
      [-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0],
      [-hw, -hh, -Math.abs(depthScene)], [hw, -hh, -Math.abs(depthScene)],
      [hw, hh, -Math.abs(depthScene)], [-hw, hh, -Math.abs(depthScene)],
    ] as const,
  };
}
