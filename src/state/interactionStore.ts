import { create } from 'zustand';
import { getInteractiveObjectById } from '../interactions/interactionRegistry';
import { useInputStore } from './inputStore';

interface InteractionState {
  /** ID del objeto interactivo actualmente en rango y seleccionado (o null). */
  activeObjectId: string | null;
  /** ID del contenido HTML abierto actualmente en el modal (o null). */
  openContentId: string | null;
  setActiveObject: (id: string | null) => void;
  /** Ejecuta la acción del objeto actualmente seleccionado. */
  activateCurrent: () => void;
  /** Abre directamente un panel por contentId (preparado también para navegación rápida en Etapa 004). */
  openContentById: (contentId: string) => void;
  closeModal: () => void;
}

function exitPointerLockAndReleaseInputs(): void {
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try {
      document.exitPointerLock?.();
    } catch {
      // Ignora si el navegador bloquea exitPointerLock.
    }
  }
  useInputStore.getState().releaseAll();
}

/**
 * Estado global de interacciones y ventanas HTML (Zustand).
 * Solo notifica a React cuando cambia el objeto activo o se abre/cierra una ventana.
 */
export const useInteractionStore = create<InteractionState>()((set, get) => ({
  activeObjectId: null,
  openContentId: null,

  setActiveObject: (id) =>
    set((state) => (state.activeObjectId === id ? state : { activeObjectId: id })),

  activateCurrent: () => {
    const { activeObjectId, openContentId } = get();
    if (openContentId !== null || !activeObjectId) return;
    const obj = getInteractiveObjectById(activeObjectId);
    if (!obj) return;
    if (obj.action.type === 'openModal') {
      exitPointerLockAndReleaseInputs();
      set({ openContentId: obj.action.contentId });
    }
  },

  openContentById: (contentId) => {
    exitPointerLockAndReleaseInputs();
    set({ openContentId: contentId });
  },

  closeModal: () =>
    set((state) => (state.openContentId === null ? state : { openContentId: null })),
}));
