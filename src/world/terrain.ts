import { WORLD_CONFIG } from '../config/gameConfig';
import {
  BRIDGE_CONFIG,
  DOCK_CONFIG,
  HILLS,
  LAKE_BASINS,
  MIRADOR_CONFIG,
  PATHS,
  STREAM_DEPTH,
  STREAM_POINTS,
  STREAM_WIDTH,
  type HillDef,
  type Point2D,
} from './mapConfig';

export { HILLS, type HillDef as Hill };

/** Distancia mínima desde (x, z) a un segmento AB en el plano XZ. */
export function distanceToSegment(x: number, z: number, a: Point2D, b: Point2D): number {
  const abx = b.x - a.x;
  const abz = b.z - a.z;
  const lenSq = abx * abx + abz * abz;
  if (lenSq <= 1e-9) return Math.hypot(x - a.x, z - a.z);
  const t = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / lenSq));
  return Math.hypot(x - (a.x + abx * t), z - (a.z + abz * t));
}

/** Distancia mínima desde (x, z) a una polilínea en el plano XZ. */
export function distanceToPolyline(x: number, z: number, points: readonly Point2D[]): number {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const d = distanceToSegment(x, z, points[i], points[i + 1]);
    if (d < best) best = d;
  }
  return best;
}

/** Smoothstep estándar en [0, 1]. */
function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Factor [0..1] de pertenencia a un sendero de tierra. 1 = centro del camino, 0 = fuera. */
export function pathFactorAt(x: number, z: number): number {
  let factor = 0;
  for (const path of PATHS) {
    const d = distanceToPolyline(x, z, path.points);
    const halfW = path.width * 0.5;
    if (d < halfW + 1.1) {
      const f = 1 - smoothstep(halfW * 0.45, halfW + 1.1, d);
      if (f > factor) factor = f;
    }
  }
  return factor;
}

/** Profundidad de la cuenca del lago y del arroyo en (x, z). Devuelve >= 0. */
export function waterDepressionAt(x: number, z: number): number {
  let depth = 0;

  // Lóbulos del lago (suaves con perfil coseno)
  for (const basin of LAKE_BASINS) {
    const nx = (x - basin.x) / basin.rx;
    const nz = (z - basin.z) / basin.rz;
    const r = Math.hypot(nx, nz);
    if (r < 1) {
      const d = basin.depth * (0.5 + 0.5 * Math.cos(Math.PI * r));
      if (d > depth) depth = d;
    }
  }

  // Cauce del arroyo que conecta las montañas con el lago
  const streamDist = distanceToPolyline(x, z, STREAM_POINTS);
  if (streamDist < STREAM_WIDTH) {
    const t = streamDist / STREAM_WIDTH;
    const d = STREAM_DEPTH * (0.5 + 0.5 * Math.cos(Math.PI * t));
    if (d > depth) depth = d;
  }

  return depth;
}

/**
 * Altura natural del suelo (sin estructuras de madera).
 * La usan el mesh del terreno y la colocación de árboles, rocas y vegetación.
 */
export function terrainHeightAt(x: number, z: number, hills: readonly HillDef[] = HILLS): number {
  let elevation = 0;
  for (const hill of hills) {
    const dist = Math.hypot(x - hill.x, z - hill.z);
    if (dist >= hill.radius) continue;
    const plateau = hill.plateau ?? 0;
    const plateauR = hill.radius * plateau;
    let bump: number;
    if (dist <= plateauR) {
      bump = 1;
    } else {
      const t = (dist - plateauR) / (hill.radius - plateauR);
      bump = 0.5 + 0.5 * Math.cos(Math.PI * t);
    }
    const h = hill.height * bump;
    if (h > elevation) elevation = h;
  }

  // Ondulación natural muy sutil para evitar zonas completamente planas, atenuada en el spawn y el lago.
  const spawnFade = smoothstep(4, 14, Math.hypot(x, z));
  const micro = (Math.sin(x * 0.14) * Math.cos(z * 0.13) + Math.sin((x + z) * 0.09) * 0.5) * 0.14 * spawnFade;

  const depression = waterDepressionAt(x, z);
  // Si hay cauce o cuenca, suprime la micro-ondulación y excava suavemente el lecho.
  const waterMask = 1 - smoothstep(0.05, 0.5, depression);
  return elevation + micro * waterMask - depression;
}

/** Coordenadas locales en el puente (u = eje largo, v = eje ancho). */
function toBridgeLocal(x: number, z: number): { u: number; v: number } {
  const dx = x - BRIDGE_CONFIG.x;
  const dz = z - BRIDGE_CONFIG.z;
  const c = Math.cos(-BRIDGE_CONFIG.rotationY);
  const s = Math.sin(-BRIDGE_CONFIG.rotationY);
  return { u: dx * c - dz * s, v: dx * s + dz * c };
}

/** ¿Está (x, z) sobre el muelle de madera del lago? */
export function isOnDock(x: number, z: number, margin = 0): boolean {
  const halfL = DOCK_CONFIG.length * 0.5 + margin;
  const halfW = DOCK_CONFIG.width * 0.5 + margin;
  return Math.abs(x - DOCK_CONFIG.x) <= halfL && Math.abs(z - DOCK_CONFIG.z) <= halfW;
}

/** ¿Está (x, z) sobre el puente de madera del arroyo? */
export function isOnBridge(x: number, z: number, margin = 0): boolean {
  const { u, v } = toBridgeLocal(x, z);
  return (
    Math.abs(u) <= BRIDGE_CONFIG.length * 0.5 + margin &&
    Math.abs(v) <= BRIDGE_CONFIG.width * 0.5 + margin
  );
}

/** ¿Está (x, z) sobre la plataforma del mirador? */
export function isOnMirador(x: number, z: number, margin = 0): boolean {
  return (
    Math.abs(x - MIRADOR_CONFIG.x) <= MIRADOR_CONFIG.width * 0.5 + margin &&
    Math.abs(z - MIRADOR_CONFIG.z) <= MIRADOR_CONFIG.depth * 0.5 + margin
  );
}

/** Altura del tablero del puente en la coordenada longitudinal u (arco suave). */
export function bridgeDeckYAtLocalU(u: number): number {
  const halfL = BRIDGE_CONFIG.length * 0.5;
  const norm = Math.min(1, Math.abs(u) / halfL);
  const arch = Math.cos(norm * Math.PI * 0.5);
  return 0.08 + (BRIDGE_CONFIG.deckY - 0.08) * arch;
}

/**
 * Altura de una estructura transitable (muelle, puente o mirador) en (x, z), o null si no hay.
 */
export function structureHeightAt(x: number, z: number): number | null {
  if (isOnDock(x, z)) {
    // Rampa suave en el primer 1.2 u desde la orilla oeste
    const shoreX = DOCK_CONFIG.x - DOCK_CONFIG.length * 0.5;
    const ramp = smoothstep(shoreX, shoreX + 1.2, x);
    const ground = terrainHeightAt(x, z);
    return ground + (DOCK_CONFIG.deckY - ground) * ramp;
  }

  if (isOnBridge(x, z)) {
    const { u } = toBridgeLocal(x, z);
    const halfL = BRIDGE_CONFIG.length * 0.5;
    const distFromEnd = halfL - Math.abs(u);
    const ramp = smoothstep(0, 0.9, distFromEnd);
    const ground = terrainHeightAt(x, z);
    const deck = bridgeDeckYAtLocalU(u);
    return ground + (deck - ground) * ramp;
  }

  if (isOnMirador(x, z)) {
    const halfW = MIRADOR_CONFIG.width * 0.5;
    const distFromSide = halfW - Math.abs(x - MIRADOR_CONFIG.x);
    const ramp = smoothstep(0, 0.9, distFromSide);
    const ground = terrainHeightAt(x, z);
    return ground + (MIRADOR_CONFIG.deckY - ground) * ramp;
  }

  return null;
}

/** ¿Hay agua descubierta (lago o arroyo) en (x, z)? */
export function isInWater(x: number, z: number): boolean {
  return terrainHeightAt(x, z) < WORLD_CONFIG.waterLevel + 0.06;
}

/** ¿Es agua no transitable (en el agua y fuera del muelle y el puente)? */
export function isBlockedWater(x: number, z: number): boolean {
  if (!isInWater(x, z)) return false;
  return !isOnDock(x, z, -0.15) && !isOnBridge(x, z, -0.15);
}

/**
 * Altura transitable en (x, z): única fuente de verdad para el personaje y la cámara.
 * Combina el terreno con las superficies transitables (muelle, puente, mirador).
 */
export function heightAt(x: number, z: number, hills: readonly HillDef[] = HILLS): number {
  const ground = terrainHeightAt(x, z, hills);
  if (hills !== HILLS) return ground;
  const deck = structureHeightAt(x, z);
  return deck !== null ? Math.max(ground, deck) : ground;
}
