import { MOVEMENT_CONFIG } from '../config/gameConfig';

export type ClipName = 'idle' | 'walk' | 'run';

export interface LocomotionIntent {
  speed: number;
  hasInput: boolean;
  running: boolean;
}

/**
 * Elige la animación de locomoción.
 * - Quieto (sin input y casi sin velocidad) = idle.
 * - Mientras se frena tras soltar las teclas sigue en walk/run para no cortar la animación de golpe.
 */
export function selectClip(
  intent: LocomotionIntent,
  threshold = MOVEMENT_CONFIG.movingSpeedThreshold,
): ClipName {
  if (!intent.hasInput && intent.speed < threshold) return 'idle';
  return intent.running && intent.hasInput ? 'run' : 'walk';
}
