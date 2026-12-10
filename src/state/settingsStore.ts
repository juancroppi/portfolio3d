import { create } from 'zustand';
import { CAMERA_CONFIG } from '../config/gameConfig';

const STORAGE_KEY = 'portfolio-world.mouseSensitivity';

export const SENSITIVITY_LIMITS = {
  min: 0.0006,
  max: 0.0072,
  step: 0.0002,
  default: CAMERA_CONFIG.mouseSensitivity,
} as const;

export function clampSensitivity(value: number): number {
  if (!Number.isFinite(value)) return SENSITIVITY_LIMITS.default;
  return Math.max(SENSITIVITY_LIMITS.min, Math.min(SENSITIVITY_LIMITS.max, value));
}

function loadSavedSensitivity(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return SENSITIVITY_LIMITS.default;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return SENSITIVITY_LIMITS.default;
    return clampSensitivity(Number.parseFloat(raw));
  } catch {
    return SENSITIVITY_LIMITS.default;
  }
}

function saveSensitivity(value: number): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, String(value));
    }
  } catch {
    // Ignora errores de almacenamiento (modo privado / cuotas).
  }
}

interface SettingsState {
  mouseSensitivity: number;
  setMouseSensitivity: (value: number) => void;
  resetSettings: () => void;
}

/**
 * Preferencias de usuario (Zustand + persistencia local opcional).
 */
export const useSettingsStore = create<SettingsState>()((set) => ({
  mouseSensitivity: loadSavedSensitivity(),

  setMouseSensitivity: (value) => {
    const clamped = clampSensitivity(value);
    saveSensitivity(clamped);
    set({ mouseSensitivity: clamped });
  },

  resetSettings: () => {
    saveSensitivity(SENSITIVITY_LIMITS.default);
    set({ mouseSensitivity: SENSITIVITY_LIMITS.default });
  },
}));
