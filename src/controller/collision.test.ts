import { describe, expect, it } from 'vitest';
import { clampToBounds, resolveCircleCollisions, type CircleObstacle } from './collision';

describe('resolveCircleCollisions', () => {
  it('no modifica el punto si no hay solape', () => {
    const obstacles: CircleObstacle[] = [{ x: 0, z: 0, radius: 1 }];
    const result = resolveCircleCollisions(5, 5, 0.35, obstacles);
    expect(result.x).toBe(5);
    expect(result.z).toBe(5);
    expect(result.normals).toHaveLength(0);
  });

  it('empuja el punto hasta la distancia exacta radio + obstáculo', () => {
    const obstacles: CircleObstacle[] = [{ x: 0, z: 0, radius: 1 }];
    const result = resolveCircleCollisions(0.5, 0, 0.35, obstacles);
    const distance = Math.hypot(result.x, result.z);
    expect(distance).toBeCloseTo(1.35, 9);
    expect(result.x).toBeGreaterThan(0);
  });

  it('la normal de contacto apunta desde el obstáculo hacia el personaje', () => {
    const obstacles: CircleObstacle[] = [{ x: 0, z: 0, radius: 1 }];
    const result = resolveCircleCollisions(0, 0.5, 0.35, obstacles);
    expect(result.normals).toHaveLength(1);
    expect(result.normals[0].z).toBeCloseTo(1, 9);
    expect(result.normals[0].x).toBeCloseTo(0, 9);
  });

  it('si el centro coincide, empuja en +X sin dividir entre cero', () => {
    const obstacles: CircleObstacle[] = [{ x: 3, z: 3, radius: 1 }];
    const result = resolveCircleCollisions(3, 3, 0.35, obstacles);
    expect(Number.isFinite(result.x)).toBe(true);
    expect(Number.isFinite(result.z)).toBe(true);
    expect(Math.hypot(result.x - 3, result.z - 3)).toBeCloseTo(1.35, 9);
  });

  it('en una esquina entre dos obstáculos no queda dentro de ninguno', () => {
    const obstacles: CircleObstacle[] = [
      { x: 0, z: 0, radius: 1 },
      { x: 1.2, z: 0, radius: 1 },
    ];
    const result = resolveCircleCollisions(0.6, 0.9, 0.35, obstacles, 4);
    for (const obstacle of obstacles) {
      const distance = Math.hypot(result.x - obstacle.x, result.z - obstacle.z);
      expect(distance).toBeGreaterThanOrEqual(obstacle.radius + 0.35 - 1e-4);
    }
  });
});

describe('clampToBounds', () => {
  it('deja el punto intacto dentro del límite', () => {
    const result = clampToBounds(2, -3, 10);
    expect(result).toEqual({ x: 2, z: -3, normals: [] });
  });

  it('recorta en X y devuelve la normal hacia el interior', () => {
    const result = clampToBounds(12, 0, 10);
    expect(result.x).toBe(10);
    expect(result.normals).toEqual([{ x: -1, z: 0 }]);
  });

  it('recorta en ambos ejes a la vez', () => {
    const result = clampToBounds(-11, 14, 10);
    expect(result.x).toBe(-10);
    expect(result.z).toBe(10);
    expect(result.normals).toHaveLength(2);
  });
});
