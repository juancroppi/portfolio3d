import type { CircleObstacle } from '../controller/collision';
import { WORLD_CONFIG } from '../config/gameConfig';
import { createSeededRandom } from '../shared/random';
import {
  BRIDGE_CONFIG,
  DOCK_CONFIG,
  INTERACTION_SLOTS,
  LANDMARK_CONFIG,
  MIRADOR_CONFIG,
  MOUNTAIN_PEAKS,
} from './mapConfig';
import {
  isInWater,
  isOnBridge,
  isOnDock,
  isOnMirador,
  pathFactorAt,
  terrainHeightAt,
} from './terrain';

/**
 * Disposición determinista y curada del mundo natural de Portfolio World.
 *
 * Reglas garantizadas por construcción (y verificadas por pruebas unitarias):
 * - Ningún árbol, roca ni vegetación aparece dentro del agua ni sobre senderos.
 * - El spawn (0, 0) y el corredor inicial hacia +Z quedan despejados.
 * - Todos los espacios reservados para interacciones (INTERACTION_SLOTS) quedan libres.
 * - Ningún obstáculo sólido se solapa con otro.
 */

export type TreeVariant =
  | 'tree_oak'
  | 'tree_detailed'
  | 'tree_fat'
  | 'tree_oak_fall'
  | 'tree_pineDefaultA'
  | 'tree_pineTallA'
  | 'tree_pineRoundA';

export type BushVariant = 'plant_bush' | 'plant_bushLarge' | 'plant_bushDetailed';
export type FlowerVariant = 'flower_redA' | 'flower_yellowA' | 'flower_purpleA';
export type GrassVariant = 'grass' | 'grass_large';
export type RockVariant =
  | 'rock_largeA'
  | 'rock_largeB'
  | 'rock_smallA'
  | 'rock_smallC'
  | 'rock_tallA'
  | 'stone_largeA'
  | 'stone_smallA';
export type DecorVariant =
  | 'mushroom_redGroup'
  | 'log'
  | 'stump_round'
  | 'stump_old'
  | 'campfire_stones'
  | 'statue_obelisk'
  | 'statue_column';

export interface PropInstance<V extends string = string> {
  id: string;
  variant: V;
  x: number;
  y: number;
  z: number;
  rotation: number;
  scale: number;
  /** Radio de colisión en XZ (0 = solo decorativo, sin colisión). */
  collisionRadius: number;
  /** Si es alto/voluminoso, la cámara también evita atravesarlo. */
  blocksCamera: boolean;
}

/** Comprueba si (x, z) está dentro de un área que debe quedar libre de obstáculos/vegetación. */
function isInReservedArea(x: number, z: number, extraMargin = 0): boolean {
  // Spawn y corredor inicial hacia el norte (hasta el obelisco)
  if (Math.hypot(x - WORLD_CONFIG.spawn.x, z - WORLD_CONFIG.spawn.z) < 6.0 + extraMargin) return true;
  if (Math.abs(x) < 2.8 + extraMargin && z > -2 && z < LANDMARK_CONFIG.z + 2.5) return true;

  // Obelisco central
  if (Math.hypot(x - LANDMARK_CONFIG.x, z - LANDMARK_CONFIG.z) < 2.8 + extraMargin) return true;

  // Estructuras transitables
  if (isOnDock(x, z, 1.4 + extraMargin)) return true;
  if (isOnBridge(x, z, 1.6 + extraMargin)) return true;
  if (isOnMirador(x, z, 1.8 + extraMargin)) return true;

  // Espacios reservados para objetos interactivos de la Etapa 003
  for (const slot of INTERACTION_SLOTS) {
    if (Math.hypot(x - slot.x, z - slot.z) < slot.clearRadius + extraMargin) return true;
  }

  // Picos montañosos perimetrales
  for (const peak of MOUNTAIN_PEAKS) {
    if (Math.hypot(x - peak.x, z - peak.z) < peak.radius * 0.72 + extraMargin) return true;
  }

  return false;
}

function buildWorldLayout() {
  const rand = createSeededRandom(202604);
  const trees: PropInstance<TreeVariant>[] = [];
  const bushes: PropInstance<BushVariant>[] = [];
  const flowers: PropInstance<FlowerVariant>[] = [];
  const grass: PropInstance<GrassVariant>[] = [];
  const rocks: PropInstance<RockVariant>[] = [];
  const decor: PropInstance<DecorVariant>[] = [];

  const solidCircles: CircleObstacle[] = [];
  const cameraCircles: CircleObstacle[] = [];
  const limit = WORLD_CONFIG.halfSize - 3.0;

  const overlapsSolid = (x: number, z: number, radius: number, padding = 0.25): boolean => {
    for (const c of solidCircles) {
      if (Math.hypot(x - c.x, z - c.z) < c.radius + radius + padding) return true;
    }
    return false;
  };

  const registerSolid = (x: number, z: number, radius: number, blocksCamera: boolean) => {
    if (radius <= 0) return;
    const circle = { x, z, radius };
    solidCircles.push(circle);
    if (blocksCamera) cameraCircles.push(circle);
  };

  // --- 1. Hito central (Obelisco + columnas decorativas) y puntos de interés curados ---
  const obeliskY = terrainHeightAt(LANDMARK_CONFIG.x, LANDMARK_CONFIG.z);
  decor.push({
    id: 'landmark-obelisk',
    variant: 'statue_obelisk',
    x: LANDMARK_CONFIG.x,
    y: obeliskY + 0.35,
    z: LANDMARK_CONFIG.z,
    rotation: 0,
    scale: 5.2,
    collisionRadius: LANDMARK_CONFIG.collisionRadius,
    blocksCamera: true,
  });
  registerSolid(LANDMARK_CONFIG.x, LANDMARK_CONFIG.z, LANDMARK_CONFIG.collisionRadius, true);

  // Columnas bajas que enmarcan el claro del obelisco
  const columnOffsets = [
    { x: -3.2, z: 16.0, rot: 0.4 },
    { x: 3.2, z: 16.0, rot: 1.9 },
  ];
  columnOffsets.forEach((col, i) => {
    const y = terrainHeightAt(col.x, col.z) - 0.08;
    decor.push({
      id: `landmark-col-${i}`,
      variant: 'statue_column',
      x: col.x,
      y,
      z: col.z,
      rotation: col.rot,
      scale: 2.2,
      collisionRadius: 0.45,
      blocksCamera: false,
    });
    registerSolid(col.x, col.z, 0.45, false);
  });

  // Campamento acogedor en el Claro Norte del Bosque (junto al slot reservado, sin invadirlo)
  const campSpots = [
    { id: 'camp-fire', variant: 'campfire_stones' as const, x: -29.8, z: 7.2, rot: 0.3, scale: 2.3, r: 0.7 },
    { id: 'camp-log-1', variant: 'log' as const, x: -31.3, z: 5.5, rot: 0.8, scale: 2.2, r: 0.55 },
    { id: 'camp-stump-1', variant: 'stump_round' as const, x: -28.4, z: 9.0, rot: 1.4, scale: 2.1, r: 0.42 },
  ];
  for (const item of campSpots) {
    decor.push({
      id: item.id,
      variant: item.variant,
      x: item.x,
      y: terrainHeightAt(item.x, item.z) - 0.05,
      z: item.z,
      rotation: item.rot,
      scale: item.scale,
      collisionRadius: item.r,
      blocksCamera: false,
    });
    registerSolid(item.x, item.z, item.r, false);
  }

  // --- 2. Árboles distribuidos por sector (variedad, tamaño y densidad natural) ---
  const placeTreesInZone = (
    prefix: string,
    count: number,
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
    variants: readonly TreeVariant[],
    scaleRange: [number, number],
    minSpacing: number,
  ) => {
    let placed = 0;
    let attempts = 0;
    while (placed < count && attempts < count * 28) {
      attempts++;
      const x = bounds.minX + rand() * (bounds.maxX - bounds.minX);
      const z = bounds.minZ + rand() * (bounds.maxZ - bounds.minZ);
      if (Math.abs(x) > limit || Math.abs(z) > limit) continue;
      if (isInWater(x, z)) continue;
      if (pathFactorAt(x, z) > 0.08) continue;
      if (isInReservedArea(x, z, 1.0)) continue;
      // Despeja la vista panorámica justo al frente del mirador (-4, 34) mirando hacia el centro del mapa.
      if (x > -11 && x < 4 && z > 20 && z < 33) continue;

      const y = terrainHeightAt(x, z);
      if (y < WORLD_CONFIG.waterLevel + 0.45 || y > 5.4) continue;

      const variant = variants[Math.floor(rand() * variants.length)];
      const scale = scaleRange[0] + rand() * (scaleRange[1] - scaleRange[0]);
      const collisionRadius = Math.max(0.42, 0.14 * scale);

      if (overlapsSolid(x, z, collisionRadius, minSpacing)) continue;

      trees.push({
        id: `${prefix}-${placed}`,
        variant,
        x,
        y: y - 0.14,
        z,
        rotation: rand() * Math.PI * 2,
        scale,
        collisionRadius,
        blocksCamera: true,
      });
      registerSolid(x, z, collisionRadius, true);
      placed++;
    }
  };

  // B. Bosque (denso y variado, con pinos, robles y toques otoñales)
  placeTreesInZone(
    'tree-bosque',
    44,
    { minX: -46, maxX: -13, minZ: -38, maxZ: 28 },
    ['tree_pineDefaultA', 'tree_pineTallA', 'tree_pineRoundA', 'tree_oak', 'tree_detailed', 'tree_oak_fall'],
    [3.4, 5.2],
    2.6,
  );

  // A. Pradera central (árboles dispersos que enmarcan el espacio abierto)
  placeTreesInZone(
    'tree-pradera',
    14,
    { minX: -14, maxX: 16, minZ: -26, maxZ: 20 },
    ['tree_oak', 'tree_detailed', 'tree_fat', 'tree_oak_fall'],
    [3.3, 4.5],
    4.0,
  );

  // C. Lago (árboles alrededor de las orillas y sendero perimetral)
  placeTreesInZone(
    'tree-lago',
    14,
    { minX: 10, maxX: 46, minZ: -44, maxZ: -2 },
    ['tree_oak', 'tree_fat', 'tree_pineRoundA', 'tree_oak_fall'],
    [3.2, 4.4],
    3.2,
  );

  // D. Montañas y E. Mirador (pinos alpinos adaptados al relieve)
  placeTreesInZone(
    'tree-montana',
    22,
    { minX: -22, maxX: 42, minZ: 12, maxZ: 42 },
    ['tree_pineTallA', 'tree_pineDefaultA', 'tree_pineRoundA'],
    [3.3, 4.9],
    2.8,
  );

  // --- 3. Rocas y piedras (orillas del lago, montañas, bosque y pradera) ---
  const placeRocksInZone = (
    prefix: string,
    count: number,
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
    variants: readonly RockVariant[],
    scaleRange: [number, number],
    allowNearShore: boolean,
  ) => {
    let placed = 0;
    let attempts = 0;
    while (placed < count && attempts < count * 28) {
      attempts++;
      let x = bounds.minX + rand() * (bounds.maxX - bounds.minX);
      const z = bounds.minZ + rand() * (bounds.maxZ - bounds.minZ);
      // Si una roca cae justo frente al mirador (-4, 34), la corre al costado para despejar la vista.
      if (x > -9 && x < 2 && z > 24 && z < 33) {
        x += x < -3.5 ? -5.5 : 5.5;
      }
      if (Math.abs(x) > limit || Math.abs(z) > limit) continue;
      if (isInWater(x, z)) continue;
      if (pathFactorAt(x, z) > 0.08) continue;
      if (isInReservedArea(x, z, 0.7)) continue;

      const y = terrainHeightAt(x, z);
      const minY = allowNearShore ? WORLD_CONFIG.waterLevel + 0.08 : WORLD_CONFIG.waterLevel + 0.35;
      if (y < minY || y > 6.0) continue;

      const variant = variants[Math.floor(rand() * variants.length)];
      const scale = scaleRange[0] + rand() * (scaleRange[1] - scaleRange[0]);
      const isLarge = variant.includes('large') || variant.includes('tall');
      const collisionRadius = isLarge ? Math.min(1.6, 0.34 * scale) : 0.24 * scale;

      if (overlapsSolid(x, z, collisionRadius, 0.9)) continue;

      // Hunde la roca según la pendiente local para evitar bordes flotantes en laderas.
      const slopeX = Math.abs(terrainHeightAt(x + 0.5, z) - terrainHeightAt(x - 0.5, z));
      const slopeZ = Math.abs(terrainHeightAt(x, z + 0.5) - terrainHeightAt(x, z - 0.5));
      const localSlope = Math.hypot(slopeX, slopeZ);
      const sink = (isLarge ? 0.28 : 0.14) + localSlope * scale * 0.32;

      rocks.push({
        id: `${prefix}-${placed}`,
        variant,
        x,
        y: y - sink,
        z,
        rotation: rand() * Math.PI * 2,
        scale,
        collisionRadius,
        blocksCamera: isLarge,
      });
      registerSolid(x, z, collisionRadius, isLarge);
      placed++;
    }
  };

  placeRocksInZone(
    'rock-lago',
    16,
    { minX: 11, maxX: 44, minZ: -38, maxZ: -3 },
    ['rock_largeA', 'rock_largeB', 'stone_largeA', 'rock_smallA', 'stone_smallA'],
    [1.8, 3.2],
    true,
  );
  placeRocksInZone(
    'rock-montana',
    18,
    { minX: -16, maxX: 44, minZ: 12, maxZ: 44 },
    ['rock_tallA', 'rock_largeB', 'stone_largeA', 'rock_largeA'],
    [2.0, 3.6],
    false,
  );
  placeRocksInZone(
    'rock-bosque',
    12,
    { minX: -45, maxX: -12, minZ: -36, maxZ: 24 },
    ['rock_largeA', 'rock_smallA', 'rock_smallC', 'stone_smallA'],
    [1.7, 2.8],
    false,
  );
  placeRocksInZone(
    'rock-pradera',
    8,
    { minX: -12, maxX: 14, minZ: -16, maxZ: 18 },
    ['rock_smallA', 'rock_smallC', 'stone_smallA'],
    [1.6, 2.5],
    false,
  );

  // --- 4. Arbustos, flores, pasto y decoración de bosque (sin colisión para no atascar al avatar) ---
  const placeGroundProp = <V extends string>(
    list: PropInstance<V>[],
    prefix: string,
    count: number,
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
    variants: readonly V[],
    scaleRange: [number, number],
    minElevation = WORLD_CONFIG.waterLevel + 0.28,
    maxElevation = 5.2,
  ) => {
    let placed = 0;
    let attempts = 0;
    while (placed < count && attempts < count * 20) {
      attempts++;
      const x = bounds.minX + rand() * (bounds.maxX - bounds.minX);
      const z = bounds.minZ + rand() * (bounds.maxZ - bounds.minZ);
      if (Math.abs(x) > limit || Math.abs(z) > limit) continue;
      if (isInWater(x, z)) continue;
      if (pathFactorAt(x, z) > 0.12) continue;
      if (isInReservedArea(x, z, 0.2)) continue;

      const y = terrainHeightAt(x, z);
      if (y < minElevation || y > maxElevation) continue;
      if (overlapsSolid(x, z, 0.35, 0.25)) continue;

      list.push({
        id: `${prefix}-${placed}`,
        variant: variants[Math.floor(rand() * variants.length)],
        x,
        y: y - 0.05,
        z,
        rotation: rand() * Math.PI * 2,
        scale: scaleRange[0] + rand() * (scaleRange[1] - scaleRange[0]),
        collisionRadius: 0,
        blocksCamera: false,
      });
      placed++;
    }
  };

  // Arbustos (más densos en bosque y borde de pradera/lago)
  placeGroundProp(
    bushes,
    'bush-bosque',
    38,
    { minX: -45, maxX: -12, minZ: -36, maxZ: 28 },
    ['plant_bush', 'plant_bushLarge', 'plant_bushDetailed'],
    [2.1, 3.2],
  );
  placeGroundProp(
    bushes,
    'bush-world',
    30,
    { minX: -14, maxX: 42, minZ: -38, maxZ: 38 },
    ['plant_bush', 'plant_bushDetailed', 'plant_bushLarge'],
    [1.9, 2.9],
  );

  // Flores coloridas (pradera central, claros del bosque, alrededores del lago y mirador)
  placeGroundProp(
    flowers,
    'flower-pradera',
    48,
    { minX: -16, maxX: 16, minZ: -18, maxZ: 22 },
    ['flower_redA', 'flower_yellowA', 'flower_purpleA'],
    [1.8, 2.6],
  );
  placeGroundProp(
    flowers,
    'flower-outer',
    44,
    { minX: -42, maxX: 42, minZ: -38, maxZ: 38 },
    ['flower_yellowA', 'flower_purpleA', 'flower_redA'],
    [1.7, 2.5],
  );

  // Mechones de pasto (dan vida al terreno Low Poly)
  placeGroundProp(
    grass,
    'grass-tuft',
    95,
    { minX: -45, maxX: 44, minZ: -40, maxZ: 38 },
    ['grass', 'grass_large'],
    [1.8, 2.6],
    WORLD_CONFIG.waterLevel + 0.14,
  );

  // Setas, tocones y troncos en el bosque
  placeGroundProp(
    decor,
    'mush-bosque',
    14,
    { minX: -44, maxX: -14, minZ: -32, maxZ: 22 },
    ['mushroom_redGroup'],
    [1.7, 2.4],
  );
  placeGroundProp(
    decor,
    'stump-bosque',
    7,
    { minX: -42, maxX: -15, minZ: -30, maxZ: 20 },
    ['stump_old', 'stump_round'],
    [1.8, 2.4],
  );

  // --- 5. Colisiones de agua (lago y arroyo), barandas de estructuras y picos de montaña ---
  const playerCircles: CircleObstacle[] = [...solidCircles];

  // 5a. Barandas del muelle (impiden caer al agua por los lados o el extremo)
  const dockLeft = DOCK_CONFIG.x - DOCK_CONFIG.length * 0.5;
  const dockRight = DOCK_CONFIG.x + DOCK_CONFIG.length * 0.5;
  const dockHalfW = DOCK_CONFIG.width * 0.5;
  for (let x = dockLeft + 1.1; x <= dockRight; x += 0.9) {
    playerCircles.push({ x, z: DOCK_CONFIG.z - dockHalfW - 0.18, radius: 0.35 });
    playerCircles.push({ x, z: DOCK_CONFIG.z + dockHalfW + 0.18, radius: 0.35 });
  }
  for (let z = DOCK_CONFIG.z - dockHalfW; z <= DOCK_CONFIG.z + dockHalfW; z += 0.7) {
    playerCircles.push({ x: dockRight + 0.18, z, radius: 0.35 });
  }

  // 5b. Barandas del puente sobre el arroyo
  const cosB = Math.cos(BRIDGE_CONFIG.rotationY);
  const sinB = Math.sin(BRIDGE_CONFIG.rotationY);
  const bridgeHalfL = BRIDGE_CONFIG.length * 0.5;
  const bridgeHalfW = BRIDGE_CONFIG.width * 0.5;
  for (let u = -bridgeHalfL + 0.3; u <= bridgeHalfL - 0.3; u += 0.85) {
    for (const side of [-1, 1]) {
      const v = side * (bridgeHalfW + 0.22);
      const wx = BRIDGE_CONFIG.x + u * cosB - v * sinB;
      const wz = BRIDGE_CONFIG.z + u * sinB + v * cosB;
      playerCircles.push({ x: wx, z: wz, radius: 0.32 });
    }
  }

  // 5c. Barandas del mirador (bordes norte y sur cerrados; entradas abiertas al oeste y al este)
  const mirHalfW = MIRADOR_CONFIG.width * 0.5;
  const mirHalfD = MIRADOR_CONFIG.depth * 0.5;
  for (let x = MIRADOR_CONFIG.x - mirHalfW; x <= MIRADOR_CONFIG.x + mirHalfW; x += 0.9) {
    playerCircles.push({ x, z: MIRADOR_CONFIG.z - mirHalfD - 0.12, radius: 0.28 });
    playerCircles.push({ x, z: MIRADOR_CONFIG.z + mirHalfD + 0.12, radius: 0.28 });
  }

  // 5d. Picos montañosos perimetrales (base sólida para jugador y cámara)
  for (const peak of MOUNTAIN_PEAKS) {
    const circle = { x: peak.x, z: peak.z, radius: peak.radius * 0.58 };
    playerCircles.push(circle);
    cameraCircles.push(circle);
  }

  // El agua es transitable: el personaje puede entrar al lago y al arroyo pisando el lecho
  // y viéndose a trasluz bajo la superficie del agua.

  return {
    trees,
    bushes,
    flowers,
    grass,
    rocks,
    decor,
    solidCircles,
    playerCircles,
    cameraCircles,
  };
}

const LAYOUT = buildWorldLayout();

export const TREE_INSTANCES = LAYOUT.trees;
export const BUSH_INSTANCES = LAYOUT.bushes;
export const FLOWER_INSTANCES = LAYOUT.flowers;
export const GRASS_INSTANCES = LAYOUT.grass;
export const ROCK_INSTANCES = LAYOUT.rocks;
export const DECOR_INSTANCES = LAYOUT.decor;

/** Obstáculos físicos sólidos (árboles, rocas, hitos) sin incluir agua ni barandas. */
export const SOLID_OBSTACLES: readonly CircleObstacle[] = LAYOUT.solidCircles;

/** Círculos de colisión completos para el jugador (obstáculos + agua + barandas + montañas). */
export const COLLISION_CIRCLES: readonly CircleObstacle[] = LAYOUT.playerCircles;

/** Círculos de colisión para la cámara (solo obstáculos altos: árboles, rocas grandes, montañas). */
export const CAMERA_COLLISION_CIRCLES: readonly CircleObstacle[] = LAYOUT.cameraCircles;

/** Límite de movimiento: el borde del terreno menos un margen de seguridad. */
export const MOVEMENT_LIMIT = WORLD_CONFIG.halfSize - 2;

/** Agrupa una lista de instancias por variante de modelo. */
export function groupByVariant<V extends string>(
  items: readonly PropInstance<V>[],
): Array<[V, PropInstance<V>[]]> {
  const map = new Map<V, PropInstance<V>[]>();
  for (const item of items) {
    let bucket = map.get(item.variant);
    if (!bucket) {
      bucket = [];
      map.set(item.variant, bucket);
    }
    bucket.push(item);
  }
  return Array.from(map.entries());
}
