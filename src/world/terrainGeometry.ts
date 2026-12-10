import { BufferAttribute, BufferGeometry, Color, PlaneGeometry } from 'three';
import { WORLD_CONFIG } from '../config/gameConfig';
import { createSeededRandom } from '../shared/random';
import { pathFactorAt, terrainHeightAt } from './terrain';

const WATER_BED = new Color('#4d837a');
const SHORE_SAND = new Color('#dcc896');
const PATH_DIRT = new Color('#c99e6e');
const MEADOW_GRASS = new Color('#64b54f');
const FOREST_GRASS = new Color('#479443');
const ALPINE_GRASS = new Color('#77ad56');
const MOUNTAIN_ROCK = new Color('#848d94');
const MOUNTAIN_SNOW = new Color('#ecf2f5');

const COLOR_JITTER = 0.028;

/**
 * Construye la geometría del terreno con caras planas (estilo Low Poly).
 * Cada triángulo recibe un color determinado por su bioma (pradera, bosque, orilla,
 * sendero, montaña) más una variación leve y determinista.
 */
export function buildTerrainGeometry(): BufferGeometry {
  const { halfSize, terrainSegments, waterLevel } = WORLD_CONFIG;
  const size = halfSize * 2;

  const grid = new PlaneGeometry(size, size, terrainSegments, terrainSegments);
  grid.rotateX(-Math.PI / 2);

  const gridPositions = grid.attributes.position;
  for (let i = 0; i < gridPositions.count; i++) {
    gridPositions.setY(i, terrainHeightAt(gridPositions.getX(i), gridPositions.getZ(i)));
  }

  // Non-indexed: cada triángulo tiene sus propios vértices, necesario para caras planas.
  const geometry = grid.toNonIndexed();
  grid.dispose();
  geometry.computeVertexNormals();

  const positions = geometry.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const random = createSeededRandom(2026);
  const color = new Color();

  for (let v = 0; v < positions.count; v += 3) {
    const cx = (positions.getX(v) + positions.getX(v + 1) + positions.getX(v + 2)) / 3;
    const cy = (positions.getY(v) + positions.getY(v + 1) + positions.getY(v + 2)) / 3;
    const cz = (positions.getZ(v) + positions.getZ(v + 1) + positions.getZ(v + 2)) / 3;

    // 1. Base por sector: bosque al oeste más profundo, pradera al centro más cálida.
    const forestBlend = Math.max(0, Math.min(1, (-cx - 10) / 14));
    color.copy(MEADOW_GRASS).lerp(FOREST_GRASS, forestBlend);

    // 2. Altura: pradera alpina -> roca -> nieve en cotas altas de montaña.
    if (cy > 1.8) {
      const alpineT = Math.min(1, (cy - 1.8) / 2.6);
      color.lerp(ALPINE_GRASS, alpineT * 0.75);
    }
    if (cy > 4.9) {
      const rockT = Math.min(1, (cy - 4.9) / 2.2);
      color.lerp(MOUNTAIN_ROCK, rockT);
    }
    if (cy > 7.2) {
      const snowT = Math.min(1, (cy - 7.2) / 1.5);
      color.lerp(MOUNTAIN_SNOW, snowT);
    }

    // 3. Orilla de arena y lecho del lago / arroyo.
    if (cy < waterLevel + 0.32) {
      if (cy < waterLevel - 0.15) {
        color.copy(WATER_BED);
      } else {
        const shoreT = Math.max(0, Math.min(1, (waterLevel + 0.32 - cy) / 0.47));
        color.lerp(SHORE_SAND, shoreT);
      }
    }

    // 4. Senderos de tierra (solo sobre terreno seco).
    if (cy >= waterLevel + 0.05) {
      const pf = pathFactorAt(cx, cz);
      if (pf > 0.08) {
        color.lerp(PATH_DIRT, Math.min(1, pf * 0.92));
      }
    }

    // 5. Variación sutil determinista por triángulo para acentuar el facetado Low Poly.
    color.offsetHSL(0, 0, (random() - 0.5) * COLOR_JITTER);

    for (let corner = 0; corner < 3; corner++) {
      const idx = (v + corner) * 3;
      colors[idx] = color.r;
      colors[idx + 1] = color.g;
      colors[idx + 2] = color.b;
    }
  }

  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return geometry;
}
