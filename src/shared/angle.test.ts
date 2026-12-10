import { describe, expect, it } from 'vitest';
import { approachAngle, wrapAngle } from './angle';

describe('wrapAngle', () => {
  it('normaliza ángulos fuera de rango', () => {
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI, 9);
    // -π y π son el mismo ángulo; el extremo del rango puede devolver cualquiera de los dos.
    expect(Math.abs(wrapAngle(-3 * Math.PI))).toBeCloseTo(Math.PI, 9);
    expect(wrapAngle(0.5)).toBeCloseTo(0.5, 9);
  });
});

describe('approachAngle', () => {
  it('toma el camino más corto cruzando ±π', () => {
    // De 3.0 a -3.0 el camino corto cruza π: el giro debe ser positivo, no de -6 rad.
    const next = approachAngle(3.0, -3.0, 10, 0.016);
    expect(Math.abs(wrapAngle(next - 3.0))).toBeLessThan(0.5);
  });

  it('con dt cero no cambia el ángulo', () => {
    expect(approachAngle(0.2, 1.5, 10, 0)).toBeCloseTo(0.2, 9);
  });

  it('converge al objetivo', () => {
    let angle = 0;
    for (let i = 0; i < 600; i++) angle = approachAngle(angle, 1.2, 4, 1 / 60);
    expect(angle).toBeCloseTo(1.2, 3);
  });
});
