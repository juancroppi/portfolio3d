import { create } from 'zustand';
import { readDeviceInfo, readOrientation, type DeviceInfo, type Orientation } from '../device/deviceInfo';
import type { ClipName } from '../character/animationSelector';

export type CharacterStatus = 'loading' | 'ready' | 'fallback';

export interface RenderMetrics {
  fps: number;
  frameTimeMs: number;
  pixelRatio: number;
  /** Tamaño real del buffer de dibujo (px). */
  drawingBuffer: string;
  /** Tamaño en CSS de la vista (px). */
  cssSize: string;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

export interface PlayerMetrics {
  x: number;
  z: number;
  speed: number;
  clip: ClipName;
  blocked: boolean;
}

export interface AppErrorEntry {
  id: number;
  source: string;
  message: string;
  time: string;
}

const MAX_ERRORS = 20;
let nextErrorId = 1;

const EMPTY_RENDER: RenderMetrics = {
  fps: 0,
  frameTimeMs: 0,
  pixelRatio: 1,
  drawingBuffer: '0x0',
  cssSize: '0x0',
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
};

const EMPTY_PLAYER: PlayerMetrics = { x: 0, z: 0, speed: 0, clip: 'idle', blocked: false };

interface DiagnosticsStoreState {
  panelOpen: boolean;
  device: DeviceInfo;
  orientation: Orientation;
  renderer: string;
  webglVersion: 1 | 2 | null;
  render: RenderMetrics;
  player: PlayerMetrics;
  characterStatus: CharacterStatus;
  errors: AppErrorEntry[];
  togglePanel: () => void;
  setPanelOpen: (open: boolean) => void;
  setOrientation: (orientation: Orientation) => void;
  setRendererInfo: (renderer: string, webglVersion: 1 | 2 | null) => void;
  updateRender: (metrics: RenderMetrics) => void;
  updatePlayer: (metrics: PlayerMetrics) => void;
  setCharacterStatus: (status: CharacterStatus) => void;
  addError: (source: string, message: string) => void;
}

/**
 * Métricas y errores para el panel de diagnóstico.
 * Se actualiza a ~2 Hz desde la escena, no por cuadro, para no afectar el rendimiento.
 */
export const useDiagnosticsStore = create<DiagnosticsStoreState>()((set) => {
  const device = readDeviceInfo();
  return {
  // En táctil arranca colapsado para no tapar el escenario ni los controles.
  panelOpen: false,
  device,
  orientation: readOrientation(),
  renderer: 'pendiente',
  webglVersion: null,
  render: EMPTY_RENDER,
  player: EMPTY_PLAYER,
  characterStatus: 'loading',
  errors: [],

  togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),

  setPanelOpen: (open) => set((state) => (state.panelOpen === open ? state : { panelOpen: open })),

  setOrientation: (orientation) => set({ orientation }),

  setRendererInfo: (renderer, webglVersion) => set({ renderer, webglVersion }),

  updateRender: (metrics) => set({ render: metrics }),

  updatePlayer: (metrics) => set({ player: metrics }),

  setCharacterStatus: (status) =>
    set((state) => (state.characterStatus === status ? state : { characterStatus: status })),

  addError: (source, message) =>
    set((state) => {
      if (state.errors.some((entry) => entry.source === source && entry.message === message)) return state;
      const entry: AppErrorEntry = {
        id: nextErrorId++,
        source,
        message,
        time: new Date().toLocaleTimeString(),
      };
      return { errors: [entry, ...state.errors].slice(0, MAX_ERRORS) };
    }),
  };
});
