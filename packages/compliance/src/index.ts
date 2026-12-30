export type LightPollutionZone = "zone_1" | "zone_2" | "zone_3" | "zone_4";
export type IndicatorState = "OFF" | "REQUESTING" | "ON_VERIFIED" | "FAULT_LOCKED";

export interface ZoneCaps {
  zone: LightPollutionZone;
  evening_max_cd_m2: number; // sunset + 60m .. 24:00
  late_night_max_cd_m2: number; // 24:00 .. sunrise - 60m
  residential_vertical_max_lx: number;
  decorative_ordinance_check_required: boolean;
}

/** Official Korean Light Pollution Prevention Act zone caps (Easylaw/MOE baseline; verify local ordinance). */
export const KR_ZONE_CAPS: Record<LightPollutionZone, ZoneCaps> = {
  zone_1: { zone: "zone_1", evening_max_cd_m2: 400, late_night_max_cd_m2: 50, residential_vertical_max_lx: 10, decorative_ordinance_check_required: false },
  zone_2: { zone: "zone_2", evening_max_cd_m2: 800, late_night_max_cd_m2: 400, residential_vertical_max_lx: 10, decorative_ordinance_check_required: false },
  zone_3: { zone: "zone_3", evening_max_cd_m2: 1000, late_night_max_cd_m2: 800, residential_vertical_max_lx: 10, decorative_ordinance_check_required: false },
  zone_4: { zone: "zone_4", evening_max_cd_m2: 1500, late_night_max_cd_m2: 1000, residential_vertical_max_lx: 25, decorative_ordinance_check_required: true },
};

/** Approximate astronomical sunrise/sunset minutes from KST midnight for Korean latitudes (no network needed). */
export function computeSolarTimesKst(dateIso: string, latitudeDeg = 37.5665): { sunriseMin: number; sunsetMin: number } {
  const dt = new Date(`${dateIso.slice(0, 10)}T00:00:00+09:00`);
  const start = new Date(`${dateIso.slice(0, 4)}-01-01T00:00:00+09:00`);
  const doy = Math.floor((dt.getTime() - start.getTime()) / 86_400_000) + 1;
  // Simple seasonal declination approximation accurate within ~12 min across Korea
  const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (doy - 81));
  const latRad = (latitudeDeg * Math.PI) / 180;
  const declRad = (decl * Math.PI) / 180;
  const cosH = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(declRad)));
  const halfDayMin = (Math.acos(cosH) * 180) / Math.PI * 4;
  const solarNoonMin = 12 * 60 + 32; // Seoul UTC+9 solar noon offset (~12:32 KST)
  return {
    sunriseMin: Math.round(solarNoonMin - halfDayMin),
    sunsetMin: Math.round(solarNoonMin + halfDayMin),
  };
}

/**
 * Evaluate legal luminance cap & dimming ratio (0..1) for a panel given zone, local KST time, and panel max cd/m².
 */
export function evaluateLuminancePolicy(params: {
  zone: LightPollutionZone;
  panelCdM2: number;
  localHourKst: number; // 0..23
  localMinuteKst?: number;
  dateIso?: string;
  latitudeDeg?: number;
}): {
  period: "daytime" | "evening" | "late_night";
  cap_cd_m2: number | null;
  dimming_multiplier: number;
  clamped_cd_m2: number;
  exceeds_without_dimming: boolean;
  ordinance_warning?: string;
} {
  const caps = KR_ZONE_CAPS[params.zone];
  const mins = params.localHourKst * 60 + (params.localMinuteKst || 0);
  const { sunriseMin, sunsetMin } = computeSolarTimesKst(params.dateIso || "2026-12-30", params.latitudeDeg);

  let period: "daytime" | "evening" | "late_night" = "daytime";
  let cap: number | null = null;
  if (mins < sunriseMin - 60) {
    period = "late_night";
    cap = caps.late_night_max_cd_m2;
  } else if (mins >= sunsetMin + 60) {
    period = "evening";
    cap = caps.evening_max_cd_m2;
  }

  if (cap === null) {
    return {
      period,
      cap_cd_m2: null,
      dimming_multiplier: 1.0,
      clamped_cd_m2: params.panelCdM2,
      exceeds_without_dimming: false,
    };
  }
  const exceeds = params.panelCdM2 > cap;
  const mult = exceeds ? Math.max(0.01, cap / params.panelCdM2) : 1.0;
  return {
    period,
    cap_cd_m2: cap,
    dimming_multiplier: Number(mult.toFixed(4)),
    clamped_cd_m2: Math.min(params.panelCdM2, cap),
    exceeds_without_dimming: exceeds,
    ordinance_warning: caps.decorative_ordinance_check_required
      ? "Zone 4 decorative luminance averages differ across municipal notices (e.g. 25 vs 15 cd/m²); confirm local ordinance."
      : undefined,
  };
}

/** Korean Outdoor Advertisements Act traffic-signal safety guardrail (30m distance / 15m height). */
export function evaluateWindowAdGuardrail(params: {
  trafficSignalDistanceM: number;
  mountingHeightM: number;
  allowFlashing: boolean;
  usesTrafficSignalColors: boolean;
  staticHoldSec?: number;
}): { allowed: boolean; violations: string[]; safePresetApplied: { flashing: boolean; signalColors: boolean; minStaticHoldSec: number } } {
  const violations: string[] = [];
  const nearSignal = params.trafficSignalDistanceM < 30 && params.mountingHeightM < 15;
  if (nearSignal && params.allowFlashing) {
    violations.push("Flashing content prohibited within 30m of a traffic signal below 15m height.");
  }
  if (nearSignal && params.usesTrafficSignalColors) {
    violations.push("Traffic-signal-like red/amber/green patterns restricted within 30m below 15m height.");
  }
  return {
    allowed: violations.length === 0,
    violations,
    safePresetApplied: {
      flashing: nearSignal ? false : params.allowFlashing,
      signalColors: nearSignal ? false : params.usesTrafficSignalColors,
      minStaticHoldSec: Math.max(9, params.staticHoldSec ?? 9),
    },
  };
}

/** Fail-Closed PIPA / Dec 18, 2026 PIPC Smart-Glass Guideline active-indicator state machine. */
export class ActiveIndicatorStateMachine {
  private state: IndicatorState = "OFF";
  private audioCapture = false;

  getState(): IndicatorState { return this.state; }
  verifyHardwareIndicatorOn(): void { this.state = "ON_VERIFIED"; }
  setFaultLocked(): void { this.state = "FAULT_LOCKED"; }
  turnOff(): void { this.state = "OFF"; }

  assertCanStartCameraTracking(): void {
    if (this.audioCapture) {
      throw new Error("PIPA Art. 25(5) violation: audio capture must remain disabled on fixed camera displays.");
    }
    if (this.state !== "ON_VERIFIED") {
      throw new Error(`Fail-Closed active indicator gate: cannot start camera tracking in state '${this.state}'.`);
    }
  }

  getPrivacyAttestation() {
    return {
      storage: "none" as const,
      egress: "none" as const,
      audio_capture: false as const,
      indicator_required: true as const,
      indicator_state: this.state,
    };
  }
}

export function generatePipaNoticeSign(params: { operatorName: string; purpose: string; contact: string; lang?: "ko" | "en" }): string {
  if ((params.lang || "ko") === "en") {
    return `[Camera Sensor Notice] Operator: ${params.operatorName} | Purpose: ${params.purpose} (RAM-only ephemeral [x,y,z] head-parallax; NO video storage, NO audio recording, NO external transfer) | Contact: ${params.contact}`;
  }
  return `[비저장 시선 인식 안내판] 설치·운영자: ${params.operatorName} | 목적: ${params.purpose} (휘발성 RAM 눈 좌표 [x,y,z]만 실시간 처리 · 영상 저장/녹음/외부 전송 없음) | 문의: ${params.contact}`;
}
