import { create } from 'zustand';

export type AppView = 'welcome' | 'playing' | 'portfolio';

interface AppViewState {
  view: AppView;
  setView: (view: AppView) => void;
}

/**
 * Vista principal de la aplicación:
 * - 'welcome': pantalla de inicio con presentación de Juan Croppi y opciones.
 * - 'playing': mundo 3D interactivo.
 * - 'portfolio': vista clásica / detalle técnico con toda la información.
 */
export const useAppViewStore = create<AppViewState>()((set) => ({
  view: 'welcome',
  setView: (view) => set((state) => (state.view === view ? state : { view })),
}));
