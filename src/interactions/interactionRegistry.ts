import type { SectorId } from '../world/mapConfig';

/**
 * Registro centralizado de objetos interactivos del mundo.
 *
 * Separa completamente:
 * - Configuración espacial y metadatos (este archivo).
 * - Modelo 3D visual (InteractiveObjectModel.tsx).
 * - Contenido del panel HTML (interactionContent.ts).
 * - Acción ejecutada (interactionStore.ts).
 *
 * Agregar un nuevo objeto interactivo en la Etapa 004 consiste únicamente en
 * registrar una entrada aquí y su contenido en interactionContent.ts.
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
  name: string;
  category: InteractiveCategory;
  shortDescription: string;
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
    name: 'Cartel de bienvenida',
    category: 'intro',
    shortDescription: 'Guía inicial del recorrido por Portfolio World',
    sector: 'pradera',
    position: { x: 4.5, z: 4.5 },
    rotationY: -0.65,
    interactionRange: 3.4,
    markerHeight: 2.25,
    modelType: 'signpost',
    action: { type: 'openModal', contentId: 'content-welcome' },
    contentId: 'content-welcome',
  },
  {
    id: 'obj-workstation-laptop',
    name: 'Computadora portátil',
    category: 'projects',
    shortDescription: 'Proyectos destacados y demos interactivas',
    sector: 'pradera',
    position: { x: -5.5, z: 3.0 },
    rotationY: 0.75,
    interactionRange: 3.4,
    markerHeight: 1.9,
    modelType: 'laptopDesk',
    action: { type: 'openModal', contentId: 'content-projects' },
    contentId: 'content-projects',
  },
  {
    id: 'obj-explorer-backpack',
    name: 'Mochila de exploración',
    category: 'skills',
    shortDescription: 'Tecnologías, herramientas y forma de trabajo',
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
    name: 'Libro de trayectoria',
    category: 'about',
    shortDescription: 'Experiencia profesional y formación',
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
    name: 'Teléfono de contacto',
    category: 'contact',
    shortDescription: 'Medios de contacto directo y redes',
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
    name: 'Pizarra de arquitectura',
    category: 'architecture',
    shortDescription: 'Diseño de sistemas y decisiones técnicas',
    sector: 'montanas',
    position: { x: 28.0, z: 24.0 },
    rotationY: -2.4,
    interactionRange: 3.6,
    markerHeight: 2.35,
    modelType: 'board',
    action: { type: 'openModal', contentId: 'content-architecture' },
    contentId: 'content-architecture',
  },
  {
    id: 'obj-mirador-camera',
    name: 'Cámara panorámica',
    category: 'gallery',
    shortDescription: 'Vista general y galería del portfolio',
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

export function getInteractiveObjectById(id: string | null): InteractiveObjectDef | null {
  if (!id) return null;
  return BY_ID.get(id) ?? null;
}
