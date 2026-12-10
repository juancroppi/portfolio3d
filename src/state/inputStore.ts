import { create } from 'zustand';
import type { JoystickState } from '../input/inputMapping';

export type InputMode = 'keyboard' | 'touch';

const NO_JOYSTICK: JoystickState = { x: 0, y: 0 };

/**
 * Acumulador mutable de movimiento de mouse entre cuadros.
 * Vive fuera de Zustand para evitar re-renders de React a 120+ Hz en mousemove.
 */
const pendingMouseLook = { x: 0, y: 0 };

export function addMouseLookDelta(dx: number, dy: number): void {
  pendingMouseLook.x += dx;
  pendingMouseLook.y += dy;
}

export function consumeMouseLookDelta(): { dx: number; dy: number } {
  const dx = pendingMouseLook.x;
  const dy = pendingMouseLook.y;
  pendingMouseLook.x = 0;
  pendingMouseLook.y = 0;
  return { dx, dy };
}

interface InputStoreState {
  pressedKeys: ReadonlySet<string>;
  joystick: JoystickState;
  touchRunHeld: boolean;
  /** Último tipo de entrada usado. Activa o no la interfaz táctil. */
  inputMode: InputMode;
  /** Si el puntero está capturado (Pointer Lock) para rotar la cámara en PC. */
  pointerLocked: boolean;
  /** Si el usuario controla la cámara manualmente con mouse (desactiva auto-alineación). */
  manualCamera: boolean;
  setKey: (code: string, pressed: boolean) => void;
  setJoystick: (vector: JoystickState) => void;
  setTouchRun: (held: boolean) => void;
  setInputMode: (mode: InputMode) => void;
  setPointerLocked: (locked: boolean) => void;
  setManualCamera: (manual: boolean) => void;
  /** Suelta joystick y botón de correr (p. ej. al rotar la pantalla). */
  releaseTouchInput: () => void;
  /** Suelta todo. Se usa al perder el foco de la ventana para evitar teclas "pegadas". */
  releaseAll: () => void;
}

/**
 * Estado global de entrada (Zustand). Solo cambia con eventos de usuario,
 * no por cuadro, así que no provoca renders innecesarios.
 */
export const useInputStore = create<InputStoreState>()((set) => ({
  pressedKeys: new Set<string>(),
  joystick: NO_JOYSTICK,
  touchRunHeld: false,
  inputMode: 'keyboard',
  pointerLocked: false,
  manualCamera: false,

  setKey: (code, pressed) =>
    set((state) => {
      if (state.pressedKeys.has(code) === pressed) return state;
      const next = new Set(state.pressedKeys);
      if (pressed) next.add(code);
      else next.delete(code);
      return { pressedKeys: next, inputMode: pressed ? 'keyboard' : state.inputMode };
    }),

  setJoystick: (vector) => set({ joystick: vector }),

  setTouchRun: (held) => set((state) => (state.touchRunHeld === held ? state : { touchRunHeld: held })),

  setInputMode: (mode) =>
    set((state) => {
      if (state.inputMode === mode && (mode !== 'touch' || !state.manualCamera)) return state;
      return {
        inputMode: mode,
        manualCamera: mode === 'touch' ? false : state.manualCamera,
      };
    }),

  setPointerLocked: (locked) =>
    set((state) =>
      state.pointerLocked === locked && (!locked || state.manualCamera)
        ? state
        : { pointerLocked: locked, manualCamera: locked ? true : state.manualCamera },
    ),

  setManualCamera: (manual) =>
    set((state) => (state.manualCamera === manual ? state : { manualCamera: manual })),

  releaseTouchInput: () =>
    set((state) => {
      if (state.touchRunHeld === false && state.joystick.x === 0 && state.joystick.y === 0) return state;
      return { touchRunHeld: false, joystick: NO_JOYSTICK };
    }),

  releaseAll: () =>
    set((state) => {
      pendingMouseLook.x = 0;
      pendingMouseLook.y = 0;
      if (
        state.pressedKeys.size === 0 &&
        !state.touchRunHeld &&
        state.joystick.x === 0 &&
        state.joystick.y === 0 &&
        !state.pointerLocked
      ) {
        return state;
      }
      return {
        pressedKeys: new Set<string>(),
        touchRunHeld: false,
        joystick: NO_JOYSTICK,
        pointerLocked: false,
      };
    }),
}));
