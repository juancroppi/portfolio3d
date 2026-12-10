import { describe, expect, it } from 'vitest';
import { selectClip } from './animationSelector';

describe('selectClip', () => {
  it('quieto y sin entrada usa idle', () => {
    expect(selectClip({ speed: 0, hasInput: false, running: false })).toBe('idle');
  });

  it('con entrada y sin correr usa walk', () => {
    expect(selectClip({ speed: 2, hasInput: true, running: false })).toBe('walk');
  });

  it('con entrada y Shift usa run', () => {
    expect(selectClip({ speed: 5, hasInput: true, running: true })).toBe('run');
  });

  it('al soltar la tecla sigue en walk mientras frena, sin cortar la animación', () => {
    expect(selectClip({ speed: 1.5, hasInput: false, running: false })).toBe('walk');
  });

  it('al soltar Shift mientras frena no pasa a run', () => {
    expect(selectClip({ speed: 4, hasInput: false, running: true })).toBe('walk');
  });

  it('por debajo del umbral y sin entrada vuelve a idle', () => {
    expect(selectClip({ speed: 0.05, hasInput: false, running: false }, 0.2)).toBe('idle');
  });
});
