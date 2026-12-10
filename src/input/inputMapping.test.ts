import { describe, expect, it } from 'vitest';
import { combineMovementInput, HANDLED_KEYS, keyboardAxes, selectMovementInput } from './inputMapping';

const keys = (...codes: string[]) => new Set(codes);

describe('keyboardAxes', () => {
  it('WASD y las flechas producen los mismos ejes', () => {
    expect(keyboardAxes(keys('KeyW'))).toEqual(keyboardAxes(keys('ArrowUp')));
    expect(keyboardAxes(keys('KeyS'))).toEqual(keyboardAxes(keys('ArrowDown')));
    expect(keyboardAxes(keys('KeyA'))).toEqual(keyboardAxes(keys('ArrowLeft')));
    expect(keyboardAxes(keys('KeyD'))).toEqual(keyboardAxes(keys('ArrowRight')));
  });

  it('W avanza (+Y) y D va a la derecha (+X)', () => {
    expect(keyboardAxes(keys('KeyW')).moveY).toBe(1);
    expect(keyboardAxes(keys('KeyD')).moveX).toBe(1);
    expect(keyboardAxes(keys('KeyS')).moveY).toBe(-1);
    expect(keyboardAxes(keys('KeyA')).moveX).toBe(-1);
  });

  it('teclas opuestas se cancelan', () => {
    const axes = keyboardAxes(keys('KeyW', 'KeyS'));
    expect(axes.moveY).toBe(0);
  });

  it('la diagonal se normaliza a magnitud 1', () => {
    const axes = keyboardAxes(keys('KeyW', 'KeyD'));
    expect(Math.hypot(axes.moveX, axes.moveY)).toBeCloseTo(1, 9);
  });

  it('Shift activa correr, con cualquiera de los dos Shift', () => {
    expect(keyboardAxes(keys('ShiftLeft')).running).toBe(true);
    expect(keyboardAxes(keys('ShiftRight')).running).toBe(true);
    expect(keyboardAxes(keys('KeyW')).running).toBe(false);
  });

  it('sin teclas no hay movimiento', () => {
    expect(keyboardAxes(keys())).toEqual({ moveX: 0, moveY: 0, running: false });
  });

  it('HANDLED_KEYS incluye movimiento y Shift, y no incluye teclas ajenas', () => {
    expect(HANDLED_KEYS.has('KeyW')).toBe(true);
    expect(HANDLED_KEYS.has('ShiftLeft')).toBe(true);
    expect(HANDLED_KEYS.has('KeyQ')).toBe(false);
  });
});

describe('combineMovementInput', () => {
  const idle = { moveX: 0, moveY: 0, running: false };

  it('usa el joystick cuando su magnitud supera al teclado', () => {
    const result = combineMovementInput(idle, { x: 0.5, y: 0.5 }, false);
    expect(result.moveX).toBe(0.5);
    expect(result.moveY).toBe(0.5);
  });

  it('usa el teclado cuando el joystick está en reposo', () => {
    const result = combineMovementInput({ moveX: 0, moveY: 1, running: false }, { x: 0, y: 0 }, false);
    expect(result.moveY).toBe(1);
  });

  it('el botón de correr táctil activa correr', () => {
    expect(combineMovementInput(idle, { x: 0, y: 0 }, true).running).toBe(true);
    expect(combineMovementInput(idle, { x: 0, y: 0 }, false).running).toBe(false);
  });

  it('selectMovementInput lee el estado completo del store', () => {
    const result = selectMovementInput({
      pressedKeys: keys('KeyW', 'ShiftLeft'),
      joystick: { x: 0, y: 0 },
      touchRunHeld: false,
    });
    expect(result).toEqual({ moveX: 0, moveY: 1, running: true });
  });
});
