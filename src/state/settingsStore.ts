import { create } from 'zustand';
import { CAMERA_CONFIG } from '../config/gameConfig';
import type { MessageKey } from '../i18n/messages';

const SENSITIVITY_KEY = 'portfolio-world.mouseSensitivity';
const QUALITY_KEY = 'portfolio-world.graphicsQuality';
const VOLUME_KEY = 'portfolio-world.musicVolume';

export type GraphicsQuality = 'low' | 'medium' | 'high';

/** Clave de traducción del nombre de cada nivel de calidad. */
export const GRAPHICS_QUALITY_KEYS: Record<GraphicsQuality, MessageKey> = {
  low: 'settings.quality.low',
  medium: 'settings.quality.medium',
  high: 'settings.quality.high',
};

/** Resuelve la calidad efectiva cuando el usuario no eligió una manualmente (Media en PC, Baja en móvil). */
export function resolveEffectiveQuality(
  quality: GraphicsQuality | null,
  touchCapable: boolean,
): GraphicsQuality {
  return quality ?? (touchCapable ? 'low' : 'medium');
}

export const MUSIC_VOLUME_DEFAULT = 0.25;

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
    const raw = window.localStorage.getItem(SENSITIVITY_KEY);
    if (raw === null) return SENSITIVITY_LIMITS.default;
    return clampSensitivity(Number.parseFloat(raw));
  } catch {
    return SENSITIVITY_LIMITS.default;
  }
}

function saveSensitivity(value: number): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SENSITIVITY_KEY, String(value));
    }
  } catch {
    // Ignora errores de almacenamiento (modo privado / cuotas).
  }
}

function loadSavedQuality(): GraphicsQuality | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(QUALITY_KEY);
    if (raw === 'low' || raw === 'medium' || raw === 'high') return raw;
    return null;
  } catch {
    return null;
  }
}

function saveQuality(value: GraphicsQuality | null): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (value === null) {
        window.localStorage.removeItem(QUALITY_KEY);
      } else {
        window.localStorage.setItem(QUALITY_KEY, value);
      }
    }
  } catch {
    // Ignora errores de almacenamiento (modo privado / cuotas).
  }
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return MUSIC_VOLUME_DEFAULT;
  return Math.max(0, Math.min(1, value));
}

function loadSavedVolume(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return MUSIC_VOLUME_DEFAULT;
    const raw = window.localStorage.getItem(VOLUME_KEY);
    if (raw === null) return MUSIC_VOLUME_DEFAULT;
    return clampVolume(Number.parseFloat(raw));
  } catch {
    return MUSIC_VOLUME_DEFAULT;
  }
}

function saveVolume(value: number): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(VOLUME_KEY, String(value));
    }
  } catch {
    // Ignora errores de almacenamiento (modo privado / cuotas).
  }
}

interface SettingsState {
  mouseSensitivity: number;
  /** `null` = valor automático según dispositivo (Media en PC, Baja en móvil). */
  graphicsQuality: GraphicsQuality | null;
  /** Volumen de la música ambiental de exploración (0 a 1). */
  musicVolume: number;
  setMouseSensitivity: (value: number) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setMusicVolume: (value: number) => void;
  resetSettings: () => void;
}

/**
 * Preferencias de usuario (Zustand + persistencia local opcional).
 */
export const useSettingsStore = create<SettingsState>()((set) => ({
  mouseSensitivity: loadSavedSensitivity(),
  graphicsQuality: loadSavedQuality(),
  musicVolume: loadSavedVolume(),

  setMouseSensitivity: (value) => {
    const clamped = clampSensitivity(value);
    saveSensitivity(clamped);
    set({ mouseSensitivity: clamped });
  },

  setGraphicsQuality: (quality) => {
    saveQuality(quality);
    set({ graphicsQuality: quality });
  },

  setMusicVolume: (value) => {
    const clamped = clampVolume(value);
    saveVolume(clamped);
    set({ musicVolume: clamped });
  },

  resetSettings: () => {
    saveSensitivity(SENSITIVITY_LIMITS.default);
    saveQuality(null);
    saveVolume(MUSIC_VOLUME_DEFAULT);
    set({
      mouseSensitivity: SENSITIVITY_LIMITS.default,
      graphicsQuality: null,
      musicVolume: MUSIC_VOLUME_DEFAULT,
    });
  },
}));
