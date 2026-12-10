import { describe, expect, it } from 'vitest';
import { MOVEMENT_CONFIG, WORLD_CONFIG } from '../config/gameConfig';
import { resolveCircleCollisions } from '../controller/collision';
import { createSeededRandom } from '../shared/random';
import {
  BRIDGE_CONFIG,
  DOCK_CONFIG,
  INTERACTION_SLOTS,
  MIRADOR_CONFIG,
  PATHS,
  SECTORS,
} from './mapConfig';
import {
  heightAt,
  isInWater,
  isOnBridge,
  isOnDock,
  isOnMirador,
  pathFactorAt,
  terrainHeightAt,
} from './terrain';
import {
  BUSH_INSTANCES,
  COLLISION_CIRCLES,
  DECOR_INSTANCES,
  FLOWER_INSTANCES,
  GRASS_INSTANCES,
  ROCK_INSTANCES,
  SOLID_OBSTACLES,
  TREE_INSTANCES,
} from './worldLayout';

describe('terreno y relieve (Portfolio World)', () => {
  it('el terreno mide 100 × 100 unidades y el spawn está en terreno seco y estable', () => {
    expect(WORLD_CONFIG.halfSize * 2).toBe(100);
    const { x, z } = WORLD_CONFIG.spawn;
    expect(isInWater(x, z)).toBe(false);
    expect(Math.abs(heightAt(x, z))).toBeLessThan(0.2);
  });

  it('es continuo y sin escalones bruscos a lo largo de todos los senderos', () => {
    let maxSlope = 0;
    for (const path of PATHS) {
      for (let i = 0; i < path.points.length - 1; i++) {
        const a = path.points[i];
        const b = path.points[i + 1];
        const dist = Math.hypot(b.x - a.x, b.z - a.z);
        const steps = Math.max(10, Math.ceil(dist / 0.25));
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          const x0 = a.x + (b.x - a.x) * t0;
          const z0 = a.z + (b.z - a.z) * t0;
          const x1 = a.x + (b.x - a.x) * t1;
          const z1 = a.z + (b.z - a.z) * t1;
          const stepLen = Math.hypot(x1 - x0, z1 - z0);
          const slope = Math.abs(heightAt(x1, z1) - heightAt(x0, z0)) / stepLen;
          if (slope > maxSlope) maxSlope = slope;
        }
      }
    }
    // Pendiente máxima < 0.55 (~29°): transitable suavemente por el personaje.
    expect(maxSlope).toBeLessThan(0.55);
  });

  it('el lago tiene una depresión real bajo el nivel del agua y el mirador está elevado', () => {
    expect(terrainHeightAt(26, -20)).toBeLessThan(WORLD_CONFIG.waterLevel - 1.0);
    expect(isInWater(26, -20)).toBe(true);
    expect(heightAt(MIRADOR_CONFIG.x, MIRADOR_CONFIG.z)).toBeGreaterThan(4.5);
  });

  it('muelle, puente y mirador ofrecen superficies transitables sobre el agua o la ladera', () => {
    expect(isOnDock(DOCK_CONFIG.x, DOCK_CONFIG.z)).toBe(true);
    expect(heightAt(DOCK_CONFIG.x + 2, DOCK_CONFIG.z)).toBeGreaterThan(WORLD_CONFIG.waterLevel + 0.4);

    expect(isOnBridge(BRIDGE_CONFIG.x, BRIDGE_CONFIG.z)).toBe(true);
    expect(heightAt(BRIDGE_CONFIG.x, BRIDGE_CONFIG.z)).toBeGreaterThan(WORLD_CONFIG.waterLevel + 0.5);

    expect(isOnMirador(MIRADOR_CONFIG.x, MIRADOR_CONFIG.z)).toBe(true);
    expect(heightAt(MIRADOR_CONFIG.x, MIRADOR_CONFIG.z)).toBeCloseTo(MIRADOR_CONFIG.deckY, 2);
  });
});

describe('cinco sectores, vegetación y reglas de colocación', () => {
  it('define los cinco sectores y espacios reservados para interacciones futuras', () => {
    expect(SECTORS.map((s) => s.id)).toEqual(['pradera', 'bosque', 'lago', 'montanas', 'mirador']);
    expect(INTERACTION_SLOTS.length).toBeGreaterThanOrEqual(6);
  });

  it('hay variedad real de árboles, arbustos, flores, pasto, rocas y decoración', () => {
    expect(TREE_INSTANCES.length).toBeGreaterThan(50);
    expect(new Set(TREE_INSTANCES.map((t) => t.variant)).size).toBeGreaterThanOrEqual(5);
    expect(BUSH_INSTANCES.length).toBeGreaterThan(30);
    expect(FLOWER_INSTANCES.length).toBeGreaterThan(40);
    expect(GRASS_INSTANCES.length).toBeGreaterThan(50);
    expect(ROCK_INSTANCES.length).toBeGreaterThan(30);
    expect(DECOR_INSTANCES.length).toBeGreaterThan(10);
  });

  it('ningún obstáculo bloquea la posición inicial ni el corredor recto inicial', () => {
    const { x, z } = WORLD_CONFIG.spawn;
    for (const c of COLLISION_CIRCLES) {
      expect(Math.hypot(c.x - x, c.z - z)).toBeGreaterThan(c.radius + 3);
    }
    // El corredor recto hacia +Z (usado también en pruebas E2E) queda libre hasta z = 14.
    for (let probeZ = 0; probeZ <= 14; probeZ += 0.5) {
      const res = resolveCircleCollisions(0, probeZ, MOVEMENT_CONFIG.characterRadius, COLLISION_CIRCLES);
      expect(res.normals).toHaveLength(0);
    }
  });

  it('ningún árbol, arbusto, flor, pasto ni roca está dentro del agua ni sobre un sendero', () => {
    const allProps = [
      ...TREE_INSTANCES,
      ...BUSH_INSTANCES,
      ...FLOWER_INSTANCES,
      ...GRASS_INSTANCES,
      ...ROCK_INSTANCES,
    ];
    for (const p of allProps) {
      expect(isInWater(p.x, p.z)).toBe(false);
      expect(pathFactorAt(p.x, p.z)).toBeLessThan(0.2);
    }
  });

  it('todos los espacios reservados para interacciones (Etapa 003) están libres de obstáculos', () => {
    for (const slot of INTERACTION_SLOTS) {
      for (const obs of SOLID_OBSTACLES) {
        const dist = Math.hypot(obs.x - slot.x, obs.z - slot.z);
        expect(dist).toBeGreaterThanOrEqual(obs.radius + slot.clearRadius * 0.8);
      }
    }
  });

  it('ningún par de obstáculos sólidos (árboles, rocas, hitos) se solapa', () => {
    for (let i = 0; i < SOLID_OBSTACLES.length; i++) {
      for (let j = i + 1; j < SOLID_OBSTACLES.length; j++) {
        const a = SOLID_OBSTACLES[i];
        const b = SOLID_OBSTACLES[j];
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(a.radius + b.radius);
      }
    }
  });

  it('el personaje puede entrar en el agua y caminar pisando el lecho del lago', () => {
    const lakePoints = [
      { x: 26, z: -20 },
      { x: 30, z: -18 },
      { x: 24, z: -24 },
      { x: 33, z: -15 },
    ];
    for (const pt of lakePoints) {
      expect(isInWater(pt.x, pt.z)).toBe(true);
      const res = resolveCircleCollisions(pt.x, pt.z, MOVEMENT_CONFIG.characterRadius, COLLISION_CIRCLES);
      expect(res.normals).toHaveLength(0);
      // El lecho está sumergido bajo la superficie del agua, permitiendo ver al personaje a trasluz.
      expect(heightAt(pt.x, pt.z)).toBeLessThan(WORLD_CONFIG.waterLevel);
    }

    // Sobre el muelle y el puente sigue caminando por encima del agua.
    const onDock = resolveCircleCollisions(DOCK_CONFIG.x, DOCK_CONFIG.z, MOVEMENT_CONFIG.characterRadius, COLLISION_CIRCLES);
    expect(onDock.normals).toHaveLength(0);
    const onBridge = resolveCircleCollisions(BRIDGE_CONFIG.x, BRIDGE_CONFIG.z, MOVEMENT_CONFIG.characterRadius, COLLISION_CIRCLES);
    expect(onBridge.normals).toHaveLength(0);
  });
});

describe('createSeededRandom', () => {
  it('con la misma semilla produce la misma secuencia y valores en [0, 1)', () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    for (let i = 0; i < 100; i++) {
      const value = a();
      expect(value).toBe(b());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
