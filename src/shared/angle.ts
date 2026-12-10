/** Normaliza un ángulo al rango (-π, π]. */
export function wrapAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/**
 * Acerca un ángulo a su objetivo por el camino más corto.
 * La respuesta es exponencial en `dt`, por lo que no depende de la tasa de refresco.
 */
export function approachAngle(current: number, target: number, rate: number, dt: number): number {
  const diff = wrapAngle(target - current);
  return wrapAngle(current + diff * (1 - Math.exp(-rate * dt)));
}
