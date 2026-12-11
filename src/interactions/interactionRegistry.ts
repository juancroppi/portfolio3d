import type { SectorId } from '../world/mapConfig';
import type { MessageKey } from '../i18n/messages';

/**
 * Registro centralizado de objetos interactivos del mundo.
 *
 * Separa completamente:
 * - Configuración espacial y metadatos (este archivo).
 * - Modelo 3D visual (InteractiveObjectModel.tsx).
 * - Contenido traducible: nombre, descripción corta y ventana HTML (`src/data/`).
 * - Acción ejecutada (interactionStore.ts).
 *
 * Agregar un nuevo objeto interactivo consiste en registrar una entrada aquí
 * y su contenido en `profileData.es.ts` y `profileData.en.ts`.
 */

export type InteractiveModelType =
  | 'signpost'
  | 'laptopDesk'
  | 'backpack'
  | 'bookStump'
  | 'dockPhone'
  | 'board'
  | 'cameraTripod';

export type InteractiveCategory =
  | 'intro'
  | 'projects'
  | 'skills'
  | 'about'
  | 'contact'
  | 'architecture'
  | 'gallery';

export type InteractionAction = {
  type: 'openModal';
  contentId: string;
};

export interface InteractiveObjectDef {
  id: string;
  category: InteractiveCategory;
  sector: SectorId;
  position: { x: number; z: number };
  rotationY: number;
  /** Distancia máxima en unidades XZ para activar la indicación de interacción. */
  interactionRange: number;
  /** Altura sobre el suelo donde se coloca el marcador visual flotante. */
  markerHeight: number;
  modelType: InteractiveModelType;
  action: InteractionAction;
  contentId: string;
}

/**
 * Objetos distribuidos estratégicamente sobre los espacios reservados (INTERACTION_SLOTS)
 * en los cinco sectores de Portfolio World.
 */
export const INTERACTIVE_OBJECTS: readonly InteractiveObjectDef[] = [
  {
    id: 'obj-welcome-sign',
    category: 'intro',
    sector: 'pradera',
    position: { x: 2.0, z: 4.5 },
    rotationY: -2.5,
    interactionRange: 3.4,
    markerHeight: 2.25,
    modelType: 'signpost',
    action: { type: 'openModal', contentId: 'content-welcome' },
    contentId: 'content-welcome',
  },
  {
    id: 'obj-workstation-laptop',
    category: 'projects',
    sector: 'montanas',
    position: { x: 28.0, z: 24.0 },
    rotationY: -2.4,
    interactionRange: 3.4,
    markerHeight: 1.9,
    modelType: 'laptopDesk',
    action: { type: 'openModal', contentId: 'content-projects' },
    contentId: 'content-projects',
  },
  {
    id: 'obj-explorer-backpack',
    category: 'skills',
    sector: 'bosque',
    position: { x: -26.0, z: 6.0 },
    rotationY: 0.5,
    interactionRange: 3.3,
    markerHeight: 1.6,
    modelType: 'backpack',
    action: { type: 'openModal', contentId: 'content-skills' },
    contentId: 'content-skills',
  },
  {
    id: 'obj-forest-book',
    category: 'about',
    sector: 'bosque',
    position: { x: -24.0, z: -16.0 },
    rotationY: 0.9,
    interactionRange: 3.3,
    markerHeight: 1.75,
    modelType: 'bookStump',
    action: { type: 'openModal', contentId: 'content-about' },
    contentId: 'content-about',
  },
  {
    id: 'obj-dock-phone',
    category: 'contact',
    sector: 'lago',
    position: { x: 20.0, z: -18.0 },
    rotationY: -Math.PI / 2,
    interactionRange: 3.2,
    markerHeight: 1.75,
    modelType: 'dockPhone',
    action: { type: 'openModal', contentId: 'content-contact' },
    contentId: 'content-contact',
  },
  {
    id: 'obj-mountain-board',
    category: 'architecture',
    sector: 'lago',
    position: { x: 38.0, z: -29.0 },
    rotationY: -0.55,
    interactionRange: 3.6,
    markerHeight: 2.35,
    modelType: 'board',
    action: { type: 'openModal', contentId: 'content-architecture' },
    contentId: 'content-architecture',
  },
  {
    id: 'obj-mirador-camera',
    category: 'gallery',
    sector: 'mirador',
    position: { x: -4.0, z: 34.0 },
    rotationY: Math.PI,
    interactionRange: 3.3,
    markerHeight: 1.95,
    modelType: 'cameraTripod',
    action: { type: 'openModal', contentId: 'content-gallery' },
    contentId: 'content-gallery',
  },
];

const BY_ID = new Map(INTERACTIVE_OBJECTS.map((obj) => [obj.id, obj]));
const BY_CONTENT_ID = new Map(INTERACTIVE_OBJECTS.map((obj) => [obj.contentId, obj]));

/** Orden natural sugerido para recorrer el portfolio como una historia completa. */
export const TOUR_ORDER: readonly string[] = [
  'obj-welcome-sign',
  'obj-forest-book',
  'obj-explorer-backpack',
  'obj-workstation-laptop',
  'obj-mountain-board',
  'obj-dock-phone',
  'obj-mirador-camera',
];

/** Clave de traducción del nombre de cada sector del mapa. */
export const SECTOR_LABEL_KEYS: Readonly<Record<SectorId, MessageKey>> = {
  pradera: 'sector.pradera',
  bosque: 'sector.bosque',
  lago: 'sector.lago',
  montanas: 'sector.montanas',
  mirador: 'sector.mirador',
};

export function getInteractiveObjectById(id: string | null): InteractiveObjectDef | null {
  if (!id) return null;
  return BY_ID.get(id) ?? null;
}

export function getInteractiveObjectByContentId(contentId: string | null): InteractiveObjectDef | null {
  if (!contentId) return null;
  return BY_CONTENT_ID.get(contentId) ?? null;
}

export function getNextTourObject(visitedIds: readonly string[]): InteractiveObjectDef | null {
  const visited = new Set(visitedIds);
  for (const id of TOUR_ORDER) {
    if (!visited.has(id)) {
      return BY_ID.get(id) ?? null;
    }
  }
  return null;
}
