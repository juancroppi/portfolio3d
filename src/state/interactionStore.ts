import { create } from 'zustand';
import {
  getInteractiveObjectByContentId,
  getInteractiveObjectById,
} from '../interactions/interactionRegistry';
import { useInputStore } from './inputStore';

/** Posición y orientación en vivo del jugador para la brújula del HUD (sin re-renders de React). */
export const liveNavPose = { x: 0, z: 0, cameraYaw: 0 };

interface InteractionState {
  /** ID del objeto interactivo actualmente en rango y seleccionado (o null). */
  activeObjectId: string | null;
  /** ID del contenido HTML abierto actualmente en el modal (o null). */
  openContentId: string | null;
  /** IDs de objetos interactivos que el usuario ya abrió durante el recorrido. */
  visitedObjectIds: string[];
  setActiveObject: (id: string | null) => void;
  /** Ejecuta la acción del objeto actualmente seleccionado. */
  activateCurrent: () => void;
  /** Abre directamente un panel por contentId (preparado también para navegación rápida en Etapa 004). */
  openContentById: (contentId: string) => void;
  closeModal: () => void;
}

/** Si el usuario tenía Pointer Lock al abrir el modal, se reanuda al cerrarlo. */
let resumePointerLockAfterModal = false;

function exitPointerLockAndReleaseInputs(): void {
  resumePointerLockAfterModal =
    (typeof document !== 'undefined' && Boolean(document.pointerLockElement)) ||
    useInputStore.getState().pointerLocked;

  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try {
      document.exitPointerLock?.();
    } catch {
      // Ignora si el navegador bloquea exitPointerLock.
    }
  }
  useInputStore.getState().releaseAll();
}

function requestCanvasPointerLock(): void {
  if (typeof document === 'undefined') return;
  const canvas = document.querySelector('canvas');
  if (!canvas || typeof canvas.requestPointerLock !== 'function') return;
  try {
    const maybePromise = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
    maybePromise?.catch?.(() => {
      // El navegador puede rechazar el lock fuera de un gesto válido.
    });
  } catch {
    // Si falla, el usuario puede volver a capturar con un clic en el canvas.
  }
}

/**
 * Estado global de interacciones y ventanas HTML (Zustand).
 * Solo notifica a React cuando cambia el objeto activo o se abre/cierra una ventana.
 */
export const useInteractionStore = create<InteractionState>()((set, get) => ({
  activeObjectId: null,
  openContentId: null,
  visitedObjectIds: [],

  setActiveObject: (id) =>
    set((state) => (state.activeObjectId === id ? state : { activeObjectId: id })),

  activateCurrent: () => {
    const { activeObjectId, openContentId, visitedObjectIds } = get();
    if (openContentId !== null || !activeObjectId) return;
    const obj = getInteractiveObjectById(activeObjectId);
    if (!obj) return;
    if (obj.action.type === 'openModal') {
      exitPointerLockAndReleaseInputs();
      const nextVisited = visitedObjectIds.includes(obj.id)
        ? visitedObjectIds
        : [...visitedObjectIds, obj.id];
      set({ openContentId: obj.action.contentId, visitedObjectIds: nextVisited });
    }
  },

  openContentById: (contentId) => {
    exitPointerLockAndReleaseInputs();
    const obj = getInteractiveObjectByContentId(contentId);
    const { visitedObjectIds } = get();
    const nextVisited =
      obj && !visitedObjectIds.includes(obj.id)
        ? [...visitedObjectIds, obj.id]
        : visitedObjectIds;
    set({ openContentId: contentId, visitedObjectIds: nextVisited });
  },

  closeModal: () => {
    const { openContentId } = get();
    if (openContentId === null) return;
    set({ openContentId: null });

    // Reanuda el control de cámara con mouse si estaba activo al abrir el cartel.
    // Funciona bien con clic (cerrar / fondo). Con Escape algunos navegadores lo permiten.
    if (resumePointerLockAfterModal) {
      resumePointerLockAfterModal = false;
      requestCanvasPointerLock();
    }
  },
}));
