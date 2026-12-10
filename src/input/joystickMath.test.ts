import { describe, expect, it } from 'vitest';
import { joystickVectorFromPointer } from './joystickMath';

const CX = 100;
const CY = 100;
const R = 70;
const DEADZONE = 0.12;

describe('joystickVectorFromPointer', () => {
  it('dentro de la zona muerta devuelve cero', () => {
    expect(joystickVectorFromPointer(CX + 2, CY + 2, CX, CY, R, DEADZONE)).toEqual({ x: 0, y: 0 });
  });

  it('arrastrar a la derecha da x positivo y magnitud 1 en el borde', () => {
    const v = joystickVectorFromPointer(CX + R, CY, CX, CY, R, DEADZONE);
    expect(v.x).toBeCloseTo(1, 9);
    expect(v.y).toBeCloseTo(0, 9);
  });

  it('arrastrar hacia arriba en pantalla (y menor) da y positivo: adelante', () => {
    const v = joystickVectorFromPointer(CX, CY - R, CX, CY, R, DEADZONE);
    expect(v.y).toBeCloseTo(1, 9);
    expect(v.x).toBeCloseTo(0, 9);
  });

  it('arrastrar más allá del borde limita la magnitud a 1', () => {
    const v = joystickVectorFromPointer(CX + R * 3, CY + R * 3, CX, CY, R, DEADZONE);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(1, 9);
  });

  it('la magnitud crece de forma continua desde la zona muerta', () => {
    const near = joystickVectorFromPointer(CX + R * 0.2, CY, CX, CY, R, DEADZONE);
    const far = joystickVectorFromPointer(CX + R * 0.6, CY, CX, CY, R, DEADZONE);
    expect(Math.hypot(near.x, near.y)).toBeLessThan(Math.hypot(far.x, far.y));
  });

  it('un radio no positivo devuelve cero y no falla', () => {
    expect(joystickVectorFromPointer(CX + 10, CY, CX, CY, 0, DEADZONE)).toEqual({ x: 0, y: 0 });
  });
});
