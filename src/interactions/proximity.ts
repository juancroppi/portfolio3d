import type { InteractiveObjectDef } from './interactionRegistry';

/**
 * Lógica pura de detección de proximidad y selección del objeto interactivo más apropiado.
 *
 * Reglas:
 * - Solo considera objetos dentro de su `interactionRange`.
 * - Si el personaje está mirando hacia el objeto (alineación con `lookYaw`), lo prioriza.
 * - Si está muy cerca (`< 1.85 u`), se selecciona aunque no esté perfectamente centrado.
 * - Devuelve como máximo un objeto, evitando superposición de indicaciones en pantalla.
 */

const VERY_CLOSE_DISTANCE = 2.8;
/** Coseno mínimo de alineación para objetos a distancia media (~78° a cada lado). */
const MIN_FACING_DOT = 0.2;

export function selectNearestInteractable(
  playerX: number,
  playerZ: number,
  lookYaw: number,
  objects: readonly InteractiveObjectDef[],
): InteractiveObjectDef | null {
  const forwardX = Math.sin(lookYaw);
  const forwardZ = Math.cos(lookYaw);

  let best: InteractiveObjectDef | null = null;
  let bestScore = Infinity;

  for (const obj of objects) {
    const dx = obj.position.x - playerX;
    const dz = obj.position.z - playerZ;
    const dist = Math.hypot(dx, dz);

    if (dist > obj.interactionRange) continue;

    let facingDot = 1;
    if (dist > 1e-4) {
      facingDot = (dx * forwardX + dz * forwardZ) / dist;
    }

    // A distancia media exige estar orientado aproximadamente hacia el objeto.
    if (dist > VERY_CLOSE_DISTANCE && facingDot < MIN_FACING_DOT) continue;

    // Puntuación menor = mejor candidato: combina cercanía y alineación de mirada.
    const normalizedDist = dist / obj.interactionRange;
    const alignmentPenalty = (1 - Math.max(-1, Math.min(1, facingDot))) * 0.45;
    const score = normalizedDist + alignmentPenalty;

    if (score < bestScore) {
      bestScore = score;
      best = obj;
    }
  }

  return best;
}
