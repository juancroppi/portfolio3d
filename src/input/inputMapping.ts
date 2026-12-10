/**
 * Traduce teclado y joystick a una intención de movimiento única.
 * Funciones puras: se pueden probar sin renderizar nada.
 */

export interface MovementInput {
  /** Derecha (+) / izquierda (-). Rango [-1, 1]. */
  moveX: number;
  /** Adelante (+) / atrás (-). Rango [-1, 1]. */
  moveY: number;
  running: boolean;
}

export interface KeyboardState {
  pressedKeys: ReadonlySet<string>;
}

export interface JoystickState {
  x: number;
  y: number;
}

const FORWARD_KEYS = ['KeyW', 'ArrowUp'];
const BACK_KEYS = ['KeyS', 'ArrowDown'];
const LEFT_KEYS = ['KeyA', 'ArrowLeft'];
const RIGHT_KEYS = ['KeyD', 'ArrowRight'];
const RUN_KEYS = ['ShiftLeft', 'ShiftRight'];

/** Teclas que la aplicación captura (y a las que se les evita el comportamiento por defecto). */
export const HANDLED_KEYS: ReadonlySet<string> = new Set([
  ...FORWARD_KEYS,
  ...BACK_KEYS,
  ...LEFT_KEYS,
  ...RIGHT_KEYS,
  ...RUN_KEYS,
]);

function anyPressed(pressed: ReadonlySet<string>, codes: readonly string[]): boolean {
  return codes.some((code) => pressed.has(code));
}

/** Ejes del teclado. Las diagonales se normalizan para no ser más rápidas. */
export function keyboardAxes(pressed: ReadonlySet<string>): MovementInput {
  let moveX = (anyPressed(pressed, RIGHT_KEYS) ? 1 : 0) - (anyPressed(pressed, LEFT_KEYS) ? 1 : 0);
  let moveY = (anyPressed(pressed, FORWARD_KEYS) ? 1 : 0) - (anyPressed(pressed, BACK_KEYS) ? 1 : 0);

  const length = Math.hypot(moveX, moveY);
  if (length > 1) {
    moveX /= length;
    moveY /= length;
  }

  return { moveX, moveY, running: anyPressed(pressed, RUN_KEYS) };
}

/**
 * Combina teclado y joystick. Gana la fuente con mayor magnitud.
 * El botón de correr táctil se suma al Shift.
 */
export function combineMovementInput(
  keyboard: MovementInput,
  joystick: JoystickState,
  touchRunHeld: boolean,
): MovementInput {
  const keyboardMagnitude = Math.hypot(keyboard.moveX, keyboard.moveY);
  const joystickMagnitude = Math.hypot(joystick.x, joystick.y);
  const useJoystick = joystickMagnitude > keyboardMagnitude;

  return {
    moveX: useJoystick ? joystick.x : keyboard.moveX,
    moveY: useJoystick ? joystick.y : keyboard.moveY,
    running: keyboard.running || touchRunHeld,
  };
}

/** Atajo para el estado completo de entrada. */
export function selectMovementInput(state: KeyboardState & {
  joystick: JoystickState;
  touchRunHeld: boolean;
}): MovementInput {
  return combineMovementInput(keyboardAxes(state.pressedKeys), state.joystick, state.touchRunHeld);
}
