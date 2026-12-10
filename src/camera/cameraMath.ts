import { CAMERA_CONFIG } from '../config/gameConfig';
import type { CircleObstacle } from '../controller/collision';
import { approachAngle } from '../shared/angle';

/**
 * Matemática de la cámara en tercera persona. Funciones puras.
 */

export interface PlanarDirection {
  x: number;
  z: number;
}

/**
 * Orientación de la cámara: se acerca a la del avatar con respuesta exponencial.
 * La llama stepPlayer (el único escritor), no el componente de cámara.
 */
export function followCameraYaw(cameraYaw: number, avatarYaw: number, dt: number): number {
  return approachAngle(cameraYaw, avatarYaw, CAMERA_CONFIG.headingResponse, dt);
}

/**
 * Dirección horizontal desde el avatar hacia la cámara, para una orientación dada.
 * Coincide con la convención de movement.ts: el avance es (sin yaw, cos yaw).
 */
export function behindDirection(yaw: number): PlanarDirection {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

/**
 * Distancia base ajustada al formato de pantalla.
 * En pantallas verticales el campo horizontal es más estrecho, así que la cámara se aleja.
 */
export function framingDistance(baseDistance: number, aspect: number, portraitBoost: number): number {
  const safeAspect = Math.max(0.2, aspect);
  if (safeAspect >= 1) return baseDistance;
  return baseDistance * (1 + portraitBoost * (1 - safeAspect));
}

/**
 * Distancia horizontal máxima que puede tener la cámara sin atravesar un obstáculo.
 * Lanza un rayo en XZ desde el origen (avatar) hacia la cámara y acorta si choca con un círculo.
 */
export function clampHorizontalDistance(
  originX: number,
  originZ: number,
  dirX: number,
  dirZ: number,
  maxDistance: number,
  obstacles: readonly CircleObstacle[],
  padding: number,
  minDistance: number,
): number {
  let allowed = maxDistance;

  for (const obstacle of obstacles) {
    const radius = obstacle.radius + padding;
    const fx = originX - obstacle.x;
    const fz = originZ - obstacle.z;
    const c = fx * fx + fz * fz - radius * radius;

    // Si el origen ya está dentro del círculo no hay un impacto "de entrada" que medir.
    if (c <= 0) continue;

    const b = fx * dirX + fz * dirZ;
    const discriminant = b * b - c;
    if (discriminant < 0) continue;

    const entry = -b - Math.sqrt(discriminant);
    if (entry >= 0 && entry < allowed) {
      allowed = entry;
    }
  }

  return Math.max(minDistance, Math.min(allowed, maxDistance));
}
