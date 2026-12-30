export interface VrmStateCue {
  gazeTargetScene: readonly [number, number, number];
  visemeWeightAa: number; // 0..1 optional clearsip lip-sync envelope
  activeSpeakerLabel?: string;
}

/**
 * Optional MIT @pixiv/three-vrm adapter guard — forbids bundling non-commercial / copyleft model weights.
 */
export function assertVrmLicenseSafe(licenseSpdx: string): void {
  const blocked = /CC-BY-NC|AGPL|GPL|SSPL/i;
  if (blocked.test(licenseSpdx)) {
    throw new Error(`Blocked non-permissive avatar asset license: ${licenseSpdx}`);
  }
}

export function mapClearsipEnergyToViseme(rmsEnergy: number): number {
  if (!Number.isFinite(rmsEnergy) || rmsEnergy <= 0.01) return 0;
  return Math.min(1, Number((rmsEnergy * 3.2).toFixed(3)));
}
