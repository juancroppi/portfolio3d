import { MOVEMENT_CONFIG } from '../config/gameConfig';
import type { MovementInput } from '../input/inputMapping';
import { approachAngle } from '../shared/angle';
import { clampToBounds, resolveCircleCollisions, type CircleObstacle, type PlanarVector } from './collision';

/**
 * Paso de movimiento del avatar. Funciones puras: no dependen de Three.js ni de React.
 *
 * Convención de ángulos: yaw = 0 apunta hacia +Z. El avance es (sin yaw, cos yaw).
 * La cámara queda detrás del avatar, así que "adelante" para el jugador es la
 * dirección de la cámara. Su "derecha" es forward × up = (-cos yaw, 0, sin yaw).
 */

export interface MovementBody {
  x: number;
  z: number;
  velX: number;
  velZ: number;
  /** Orientación del avatar (rad). */
  yaw: number;
}

export interface MovementEnvironment {
  /** Orientación de la cámara (rad). El movimiento es relativo a ella. */
  cameraYaw: number;
  obstacles: readonly CircleObstacle[];
  /** Límite absoluto del movimiento en X y Z. */
  limit: number;
}

export interface MovementStep extends MovementBody {
  /** Magnitud de la velocidad horizontal (u/s). */
  speed: number;
  /** El jugador está pidiendo movimiento. */
  hasInput: boolean;
  /** Hubo contacto con un obstáculo o con el límite en este paso. */
  blocked: boolean;
}

const INPUT_EPSILON = 1e-3;

/** Acota dt a [0, maxStep]. Valores no finitos cuentan como 0. */
export function clampDelta(rawDelta: number, maxStep: number): number {
  if (!Number.isFinite(rawDelta) || rawDelta <= 0) return 0;
  return Math.min(rawDelta, maxStep);
}

export function stepMovement(
  body: MovementBody,
  input: MovementInput,
  env: MovementEnvironment,
  rawDelta: number,
  config = MOVEMENT_CONFIG,
): MovementStep {
  const dt = clampDelta(rawDelta, config.maxStepSeconds);
  const magnitude = Math.min(1, Math.hypot(input.moveX, input.moveY));
  const hasInput = magnitude > INPUT_EPSILON;

  // Dirección deseada en el mundo, relativa a la cámara.
  const sin = Math.sin(env.cameraYaw);
  const cos = Math.cos(env.cameraYaw);
  let dirX = -cos * input.moveX + sin * input.moveY;
  let dirZ = sin * input.moveX + cos * input.moveY;
  const dirLength = Math.hypot(dirX, dirZ);
  const isMoving = hasInput && dirLength > INPUT_EPSILON;

  if (isMoving) {
    dirX /= dirLength;
    dirZ /= dirLength;
  }

  // Aceleración y desaceleración suaves hacia la velocidad objetivo.
  const cap = input.running ? config.runSpeed : config.walkSpeed;
  const targetVelX = isMoving ? dirX * magnitude * cap : 0;
  const targetVelZ = isMoving ? dirZ * magnitude * cap : 0;
  const rate = isMoving ? config.accelerationRate : config.decelerationRate;
  const alpha = 1 - Math.exp(-rate * dt);
  const velX = body.velX + (targetVelX - body.velX) * alpha;
  const velZ = body.velZ + (targetVelZ - body.velZ) * alpha;

  // Integración trapezoidal: la posición depende del promedio de velocidades.
  let x = body.x + ((body.velX + velX) / 2) * dt;
  let z = body.z + ((body.velZ + velZ) / 2) * dt;

  const normals: PlanarVector[] = [];

  const collision = resolveCircleCollisions(x, z, config.characterRadius, env.obstacles);
  x = collision.x;
  z = collision.z;
  normals.push(...collision.normals);

  const bounds = clampToBounds(x, z, env.limit);
  x = bounds.x;
  z = bounds.z;
  normals.push(...bounds.normals);

  // Quita la componente de velocidad que apunta hacia cada superficie de contacto.
  let finalVelX = velX;
  let finalVelZ = velZ;
  for (const normal of normals) {
    const into = finalVelX * normal.x + finalVelZ * normal.z;
    if (into < 0) {
      finalVelX -= into * normal.x;
      finalVelZ -= into * normal.z;
    }
  }

  const speed = Math.hypot(finalVelX, finalVelZ);

  // Rotación progresiva hacia la dirección de la velocidad, no hacia la tecla.
  let yaw = body.yaw;
  if (speed > config.movingSpeedThreshold * 0.5) {
    yaw = approachAngle(body.yaw, Math.atan2(finalVelX, finalVelZ), config.turnRate, dt);
  }

  return {
    x,
    z,
    velX: finalVelX,
    velZ: finalVelZ,
    yaw,
    speed,
    hasInput,
    blocked: normals.length > 0,
  };
}
