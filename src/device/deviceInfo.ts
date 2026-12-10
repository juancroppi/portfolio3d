export type Orientation = 'portrait' | 'landscape';

export interface DeviceInfo {
  userAgent: string;
  platform: string;
  logicalCores: number | null;
  deviceMemoryGb: number | null;
  maxTouchPoints: number;
  /** El puntero principal es grueso (dedo), según media query. */
  coarsePointer: boolean;
  /** Heurística: hay indicios de pantalla táctil. Puede dar falsos positivos en portátiles con táctil. */
  touchCapable: boolean;
  screenSize: string;
  devicePixelRatio: number;
  orientation: Orientation;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

export function readOrientation(): Orientation {
  if (typeof window === 'undefined') return 'landscape';
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(orientation: portrait)').matches ? 'portrait' : 'landscape';
  }
  return window.innerHeight >= window.innerWidth ? 'portrait' : 'landscape';
}

/** Lee las capacidades del dispositivo. Seguro de llamar fuera del navegador. */
export function readDeviceInfo(): DeviceInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      userAgent: 'desconocido',
      platform: 'desconocido',
      logicalCores: null,
      deviceMemoryGb: null,
      maxTouchPoints: 0,
      coarsePointer: false,
      touchCapable: false,
      screenSize: '0x0',
      devicePixelRatio: 1,
      orientation: 'landscape',
    };
  }

  const nav = navigator as NavigatorWithMemory;
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const maxTouchPoints = nav.maxTouchPoints ?? 0;

  return {
    userAgent: nav.userAgent,
    platform: nav.platform,
    logicalCores: nav.hardwareConcurrency ?? null,
    deviceMemoryGb: nav.deviceMemory ?? null,
    maxTouchPoints,
    coarsePointer,
    touchCapable: maxTouchPoints > 0 || coarsePointer || 'ontouchstart' in window,
    screenSize: `${screen.width}x${screen.height}`,
    devicePixelRatio: window.devicePixelRatio,
    orientation: readOrientation(),
  };
}
