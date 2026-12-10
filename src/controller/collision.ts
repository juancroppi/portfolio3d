/**
 * Colisiones básicas en el plano XZ con círculos (obstáculos) y límites rectangulares.
 * Suficientes para el prototipo: sin física, sin Rapier.
 */

export interface CircleObstacle {
  x: number;
  z: number;
  radius: number;
}

export interface PlanarVector {
  x: number;
  z: number;
}

export interface CollisionResolution {
  x: number;
  z: number;
  /** Normales de contacto (desde el obstáculo hacia el personaje). Sirven para anular la velocidad hacia el obstáculo. */
  normals: PlanarVector[];
}

const EPSILON = 1e-9;

/**
 * Empuja el punto (x, z) fuera de cada círculo que lo solape.
 * Varias pasadas para tratar esquinas y contactos múltiples.
 */
export function resolveCircleCollisions(
  x: number,
  z: number,
  radius: number,
  obstacles: readonly CircleObstacle[],
  iterations = 2,
): CollisionResolution {
  let px = x;
  let pz = z;
  const normals: PlanarVector[] = [];

  for (let pass = 0; pass < iterations; pass++) {
    for (const obstacle of obstacles) {
      const dx = px - obstacle.x;
      const dz = pz - obstacle.z;
      const minDistance = radius + obstacle.radius;
      const distanceSq = dx * dx + dz * dz;

      if (distanceSq >= minDistance * minDistance) continue;

      const distance = Math.sqrt(distanceSq);
      // Si el centro coincide, empuja en +X para evitar dividir entre cero.
      const nx = distance > EPSILON ? dx / distance : 1;
      const nz = distance > EPSILON ? dz / distance : 0;
      const push = minDistance - distance;

      px += nx * push;
      pz += nz * push;
      normals.push({ x: nx, z: nz });
    }
  }

  return { x: px, z: pz, normals };
}

export interface BoundsResolution {
  x: number;
  z: number;
  normals: PlanarVector[];
}

/** Mantiene el punto dentro del cuadrado [-limit, limit] x [-limit, limit]. */
export function clampToBounds(x: number, z: number, limit: number): BoundsResolution {
  const normals: PlanarVector[] = [];
  let cx = x;
  let cz = z;

  if (cx > limit) {
    cx = limit;
    normals.push({ x: -1, z: 0 });
  } else if (cx < -limit) {
    cx = -limit;
    normals.push({ x: 1, z: 0 });
  }

  if (cz > limit) {
    cz = limit;
    normals.push({ x: 0, z: -1 });
  } else if (cz < -limit) {
    cz = -limit;
    normals.push({ x: 0, z: 1 });
  }

  return { x: cx, z: cz, normals };
}
