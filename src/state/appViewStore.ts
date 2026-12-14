import { create } from 'zustand';

export type AppView = 'welcome' | 'playing' | 'portfolio';

const VIEW_KEY = 'portfolio-world.view';
const VALID_VIEWS: readonly AppView[] = ['welcome', 'playing', 'portfolio'];

function readStoredView(): AppView {
  if (typeof window === 'undefined' || !window.sessionStorage) return 'welcome';
  try {
    const raw = window.sessionStorage.getItem(VIEW_KEY);
    if (raw && (VALID_VIEWS as readonly string[]).includes(raw)) {
      return raw as AppView;
    }
  } catch {
    // sessionStorage puede fallar en modo privado estricto.
  }
  return 'welcome';
}

function persistView(view: AppView): void {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(VIEW_KEY, view);
  } catch {
    // Ignorar fallos de escritura.
  }
}

interface AppViewState {
  view: AppView;
  setView: (view: AppView) => void;
}

/**
 * Vista principal de la aplicación:
 * - 'welcome': pantalla de inicio con presentación de Juan Croppi y opciones.
 * - 'playing': mundo 3D interactivo.
 * - 'portfolio': vista clásica / detalle técnico con toda la información.
 *
 * Se guarda en sessionStorage para que un F5 restaure la misma vista (Pro, juego o menú).
 */
export const useAppViewStore = create<AppViewState>()((set) => ({
  view: readStoredView(),
  setView: (view) =>
    set((state) => {
      if (state.view === view) return state;
      persistView(view);
      return { view };
    }),
}));
