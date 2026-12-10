import type { JoystickState } from './inputMapping';

/**
 * Convierte la posición de un puntero en un vector de joystick.
 * - `x` crece hacia la derecha, `y` crece hacia adelante (pantalla y crece hacia abajo, se invierte).
 * - Aplica zona muerta y limita la magnitud a 1.
 */
export function joystickVectorFromPointer(
  clientX: number,
  clientY: number,
  centerX: number,
  centerY: number,
  radius: number,
  deadzone: number,
): JoystickState {
  if (radius <= 0) return { x: 0, y: 0 };

  const dx = (clientX - centerX) / radius;
  const dy = (clientY - centerY) / radius;
  const length = Math.hypot(dx, dy);

  if (length < deadzone || length === 0) return { x: 0, y: 0 };

  // Magnitud reescalada entre la zona muerta y el borde, limitada a 1.
  const magnitude = (Math.min(length, 1) - deadzone) / (1 - deadzone);
  const scale = magnitude / length;

  return { x: dx * scale, y: -dy * scale };
}
