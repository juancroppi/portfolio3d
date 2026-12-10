import { useEffect } from 'react';
import { HANDLED_KEYS } from '../input/inputMapping';
import { useAppViewStore } from '../state/appViewStore';
import { addMouseLookDelta, useInputStore } from '../state/inputStore';
import { useInteractionStore } from '../state/interactionStore';

/**
 * Conecta teclado, puntero táctil, cámara por mouse en PC (Pointer Lock o arrastre),
 * interacciones (E / Escape) y pérdida de foco con los stores globales.
 * Un solo lugar para los listeners globales: no hay lógica de juego aquí.
 */
export function useInputBindings(): void {
  useEffect(() => {
    const store = useInputStore.getState;
    const interactions = useInteractionStore.getState;
    const appView = useAppViewStore.getState;
    let draggingCanvas = false;

    const onKeyDown = (event: KeyboardEvent) => {
      if (appView().view !== 'playing') return;

      // Escape cierra la ventana de contenido abierta.
      if (event.code === 'Escape' && interactions().openContentId !== null) {
        event.preventDefault();
        interactions().closeModal();
        return;
      }

      // Con una ventana abierta se bloquean los controles de movimiento e interacción.
      if (interactions().openContentId !== null) return;

      // Tecla E activa el objeto interactivo seleccionado en PC.
      if (event.code === 'KeyE' && !event.repeat) {
        if (interactions().activeObjectId !== null) {
          event.preventDefault();
          interactions().activateCurrent();
        }
        return;
      }

      if (!HANDLED_KEYS.has(event.code)) return;
      event.preventDefault();
      store().setKey(event.code, true);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (!HANDLED_KEYS.has(event.code)) return;
      store().setKey(event.code, false);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (appView().view !== 'playing' || interactions().openContentId !== null) return;
      if (event.pointerType === 'touch') {
        store().setInputMode('touch');
        return;
      }
      if (event.pointerType === 'mouse' && event.target instanceof HTMLCanvasElement) {
        draggingCanvas = true;
        if (event.button === 0 && !document.pointerLockElement && event.target.requestPointerLock) {
          // Captura el cursor al hacer clic sobre el mundo 3D en PC (Esc libera el puntero).
          try {
            const maybePromise = event.target.requestPointerLock() as unknown as Promise<void> | undefined;
            maybePromise?.catch?.(() => {});
          } catch {
            // Si el navegador rechaza Pointer Lock, sigue funcionando el arrastre con mouse.
          }
        }
      }
    };

    const onPointerUp = () => {
      draggingCanvas = false;
    };

    const onMouseMove = (event: MouseEvent) => {
      const locked = Boolean(document.pointerLockElement);
      if (!locked && !draggingCanvas) return;
      if (event.movementX === 0 && event.movementY === 0) return;
      store().setManualCamera(true);
      addMouseLookDelta(event.movementX, event.movementY);
    };

    const onPointerLockChange = () => {
      store().setPointerLocked(Boolean(document.pointerLockElement));
    };

    // Al perder el foco no llegan los keyup: soltar todo evita teclas "pegadas".
    const releaseAll = () => {
      draggingCanvas = false;
      store().releaseAll();
    };
    const onVisibilityChange = () => {
      if (document.hidden) releaseAll();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);
}
