import { describe, expect, it } from 'vitest';
import type { CircleObstacle } from '../controller/collision';
import { behindDirection, clampHorizontalDistance, framingDistance } from './cameraMath';

describe('behindDirection', () => {
  it('con yaw 0 la cámara queda en -Z respecto del avatar', () => {
    const d = behindDirection(0);
    expect(d.x).toBeCloseTo(0, 9);
    expect(d.z).toBeCloseTo(-1, 9);
  });

  it('con yaw π/2 la cámara queda en -X', () => {
    const d = behindDirection(Math.PI / 2);
    expect(d.x).toBeCloseTo(-1, 9);
    expect(d.z).toBeCloseTo(0, 9);
  });

  it('es un vector unitario para cualquier orientación', () => {
    for (const yaw of [0.3, 1.7, -2.4, 3.1]) {
      const d = behindDirection(yaw);
      expect(Math.hypot(d.x, d.z)).toBeCloseTo(1, 9);
    }
  });
});

describe('framingDistance', () => {
  it('en horizontal (aspecto ≥ 1) no cambia la distancia', () => {
    expect(framingDistance(6.5, 16 / 9, 0.6)).toBe(6.5);
    expect(framingDistance(6.5, 1, 0.6)).toBe(6.5);
  });

  it('en vertical (aspecto < 1) la cámara se aleja', () => {
    const portrait = framingDistance(6.5, 9 / 16, 0.6);
    expect(portrait).toBeGreaterThan(6.5);
  });

  it('se aleja más cuanto más estrecha es la pantalla', () => {
    expect(framingDistance(6, 0.5, 0.6)).toBeGreaterThan(framingDistance(6, 0.8, 0.6));
  });

  it('un aspecto cero o negativo no produce valores inválidos', () => {
    expect(Number.isFinite(framingDistance(6, 0, 0.6))).toBe(true);
  });
});

describe('clampHorizontalDistance', () => {
  const noObstacles: CircleObstacle[] = [];

  it('sin obstáculos devuelve la distancia máxima', () => {
    expect(clampHorizontalDistance(0, 0, 0, -1, 6.5, noObstacles, 0.4, 1.5)).toBe(6.5);
  });

  it('un obstáculo entre el avatar y la cámara acerca la cámara', () => {
    // Obstáculo en z = -3 con radio 0.5. La cámara quiere estar en -Z.
    const obstacles: CircleObstacle[] = [{ x: 0, z: -3, radius: 0.5 }];
    const distance = clampHorizontalDistance(0, 0, 0, -1, 6.5, obstacles, 0.4, 1.5);
    // Superficie del obstáculo con margen: -3 + (0.5 + 0.4) = -2.1 → distancia 2.1.
    expect(distance).toBeCloseTo(2.1, 6);
  });

  it('un obstáculo detrás del avatar no altera la distancia', () => {
    const obstacles: CircleObstacle[] = [{ x: 0, z: 3, radius: 0.5 }];
    expect(clampHorizontalDistance(0, 0, 0, -1, 6.5, obstacles, 0.4, 1.5)).toBe(6.5);
  });

  it('nunca baja de la distancia mínima', () => {
    const obstacles: CircleObstacle[] = [{ x: 0, z: -1, radius: 0.5 }];
    expect(clampHorizontalDistance(0, 0, 0, -1, 6.5, obstacles, 0.4, 1.5)).toBe(1.5);
  });

  it('un obstáculo fuera del rayo no afecta la distancia', () => {
    const obstacles: CircleObstacle[] = [{ x: 5, z: -3, radius: 0.5 }];
    expect(clampHorizontalDistance(0, 0, 0, -1, 6.5, obstacles, 0.4, 1.5)).toBe(6.5);
  });
});
