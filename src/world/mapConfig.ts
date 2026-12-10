/**
 * Configuración centralizada del mapa de Portfolio World (Tarea 002).
 *
 * Mundo continuo de 100 × 100 unidades (x, z en [-50, 50]) con cinco sectores
 * conectados por senderos:
 *   A. Pradera central   (centro, spawn en (0, 0), obelisco en (0, 16.5))
 *   B. Bosque            (oeste, x < -14)
 *   C. Lago y arroyo     (sureste / este, centro del lago en (26, -20))
 *   D. Montañas          (noreste, colinas transitables + picos perimetrales)
 *   E. Mirador           (norte elevado en (-4, 34), vista panorámica al sur)
 */

export type SectorId = 'pradera' | 'bosque' | 'lago' | 'montanas' | 'mirador';

export interface SectorDef {
  id: SectorId;
  name: string;
  center: { x: number; z: number };
  radius: number;
}

export const SECTORS: readonly SectorDef[] = [
  { id: 'pradera', name: 'Pradera central', center: { x: 0, z: 2 }, radius: 15 },
  { id: 'bosque', name: 'Bosque', center: { x: -28, z: -4 }, radius: 18 },
  { id: 'lago', name: 'Lago', center: { x: 26, z: -20 }, radius: 15 },
  { id: 'montanas', name: 'Montañas', center: { x: 28, z: 24 }, radius: 17 },
  { id: 'mirador', name: 'Mirador', center: { x: -4, z: 34 }, radius: 10 },
];

export interface HillDef {
  x: number;
  z: number;
  /** Radio de la base de la elevación. */
  radius: number;
  /** Altura en el centro (positiva = colina, negativa = depresión). */
  height: number;
  /** Meseta plana opcional en el centro (0..0.7 del radio). */
  plateau?: number;
}

/**
 * Elevaciones suaves del terreno. Todas usan perfil coseno (continuo, pendiente 0 en borde)
 * para garantizar que el personaje camine sin escalones ni pendientes extremas.
 */
export const HILLS: readonly HillDef[] = [
  // E. Mirador (meseta suave a ~4.4 m, pendiente máxima < 25°, accesible por ambos senderos)
  { x: -4, z: 34, radius: 19, height: 4.4, plateau: 0.22 },
  // Rampa natural que facilita la subida al mirador desde el oeste
  { x: -12, z: 26, radius: 14, height: 2.2, plateau: 0.15 },

  // D. Montañas (laderas transitables + cresta panorámica)
  { x: 28, z: 24, radius: 17, height: 3.8, plateau: 0.22 },
  { x: 16, z: 28, radius: 14, height: 3.0, plateau: 0.12 },
  // Cresta alta hacia la esquina noreste (borde escénico)
  { x: 42, z: 38, radius: 18, height: 8.5, plateau: 0.1 },
  { x: 44, z: 16, radius: 15, height: 5.5, plateau: 0.08 },
  { x: 22, z: 44, radius: 16, height: 7.2, plateau: 0.1 },
  { x: -24, z: 42, radius: 17, height: 5.8, plateau: 0.08 },

  // B. Bosque (ondulaciones suaves entre árboles)
  { x: -32, z: 14, radius: 15, height: 2.0 },
  { x: -36, z: -8, radius: 16, height: 1.8 },
  { x: -28, z: -28, radius: 14, height: 1.5 },
  { x: -16, z: -34, radius: 13, height: 1.1 },

  // Lomas suaves en los bordes sur y este
  { x: 4, z: -36, radius: 14, height: 1.3 },
  { x: 44, z: -36, radius: 15, height: 2.4 },
];

export interface BasinDef {
  x: number;
  z: number;
  rx: number;
  rz: number;
  depth: number;
}

/**
 * Cuencas del lago (múltiples lóbulos solapados para una silueta orgánica, no un círculo perfecto).
 */
export const LAKE_BASINS: readonly BasinDef[] = [
  { x: 26, z: -20, rx: 11.5, rz: 9.5, depth: 1.45 },
  { x: 33, z: -15, rx: 7.5, rz: 6.5, depth: 1.2 },
  { x: 21, z: -25, rx: 7.0, rz: 6.0, depth: 1.1 },
];

export interface Point2D {
  x: number;
  z: number;
}

/**
 * Curso de agua (arroyo) que nace en la ladera de las montañas y desemboca en el lago.
 */
export const STREAM_POINTS: readonly Point2D[] = [
  { x: 20, z: 18 },
  { x: 17, z: 14 },
  { x: 14.5, z: 10 },
  { x: 15.5, z: 5 },
  { x: 18.5, z: 0 },
  { x: 21.5, z: -5 },
  { x: 24.0, z: -11 },
];

export const STREAM_WIDTH = 2.3;
export const STREAM_DEPTH = 1.15;

export interface PathDef {
  id: string;
  width: number;
  points: readonly Point2D[];
}

/**
 * Red de senderos de tierra que conectan las cinco zonas sin interrupciones.
 */
export const PATHS: readonly PathDef[] = [
  // Pradera central -> Bosque (Claro Norte y Claro Sur)
  {
    id: 'pradera-bosque-norte',
    width: 2.4,
    points: [
      { x: 0, z: 0 },
      { x: -7, z: 2 },
      { x: -15, z: 4 },
      { x: -22, z: 6 },
      { x: -26, z: 6 },
    ],
  },
  {
    id: 'bosque-norte-sur',
    width: 2.1,
    points: [
      { x: -26, z: 6 },
      { x: -30, z: -2 },
      { x: -28, z: -10 },
      { x: -24, z: -16 },
    ],
  },
  {
    id: 'bosque-sur-pradera',
    width: 2.1,
    points: [
      { x: -24, z: -16 },
      { x: -16, z: -15 },
      { x: -8, z: -10 },
      { x: 0, z: 0 },
    ],
  },
  // Pradera central -> Lago y Muelle
  {
    id: 'pradera-lago',
    width: 2.4,
    points: [
      { x: 0, z: 0 },
      { x: 6, z: -5 },
      { x: 11, z: -12 },
      { x: 14.5, z: -18 },
    ],
  },
  // Sendero perimetral del lago (rodea la orilla sur y este hasta conectar con el este del puente)
  {
    id: 'lago-perimetro',
    width: 2.0,
    points: [
      { x: 14.5, z: -18 },
      { x: 12.5, z: -26 },
      { x: 18, z: -33 },
      { x: 28, z: -33 },
      { x: 38, z: -27 },
      { x: 42, z: -16 },
      { x: 38, z: -5 },
      { x: 32, z: 3 },
      { x: 25, z: 8 },
      { x: 19, z: 11 },
    ],
  },
  // Pradera central -> Puente sobre el arroyo -> Montañas (punto panorámico)
  {
    id: 'pradera-montanas',
    width: 2.4,
    points: [
      { x: 0, z: 0 },
      { x: 5, z: 6 },
      { x: 10.5, z: 9.5 },
      { x: 14.5, z: 10 },
      { x: 19, z: 11 },
      { x: 24, z: 16 },
      { x: 28, z: 24 },
    ],
  },
  // Montañas -> Mirador (cresta panorámica)
  {
    id: 'montanas-mirador',
    width: 2.2,
    points: [
      { x: 28, z: 24 },
      { x: 20, z: 28 },
      { x: 11, z: 30 },
      { x: 3, z: 32 },
      { x: -4, z: 34 },
    ],
  },
  // Pradera central -> Mirador (subida directa pasando junto al Obelisco)
  {
    id: 'pradera-mirador',
    width: 2.3,
    points: [
      { x: 0, z: 0 },
      { x: 0, z: 9 },
      { x: -4, z: 15 },
      { x: -10, z: 21 },
      { x: -12, z: 27 },
      { x: -9, z: 32 },
      { x: -4, z: 34 },
    ],
  },
];

/**
 * Estructuras transitables de madera: muelle, puente y mirador.
 * Sus dimensiones definen tanto el render 3D como la superficie caminable y las barandas.
 */
export const DOCK_CONFIG = {
  /** Centro del muelle en XZ. Se extiende a lo largo de +X hacia el interior del lago. */
  x: 18.0,
  z: -18.0,
  /** Longitud en X (desde x - length/2 en la orilla hasta x + length/2 sobre el agua). */
  length: 7.4,
  /** Ancho en Z. */
  width: 2.8,
  /** Altura de la superficie de tablones sobre el agua. */
  deckY: 0.25,
};

export const BRIDGE_CONFIG = {
  /** Centro del puente sobre el arroyo (alineado con el sendero pradera-montañas). */
  x: 14.6,
  z: 10.0,
  /** Rotación en Y (rad). 0 = puente orientado a lo largo del eje X. */
  rotationY: 0.14,
  /** Longitud total del puente (cruza el arroyo de orilla a orilla). */
  length: 6.4,
  /** Ancho transitable. */
  width: 2.8,
  /** Altura del tablero en el centro (arco suave). */
  deckY: 0.45,
};

export const MIRADOR_CONFIG = {
  /** Centro de la plataforma del mirador. */
  x: -4.0,
  z: 34.0,
  /** Ancho en X y profundidad en Z. */
  width: 6.4,
  depth: 5.2,
  /** Altura de los tablones de la plataforma. */
  deckY: 4.52,
};

export const LANDMARK_CONFIG = {
  /** Obelisco de referencia visual en la Pradera central (visible al arrancar). */
  x: 0,
  z: 16.5,
  collisionRadius: 1.05,
};

export interface MountainPeakDef {
  x: number;
  z: number;
  radius: number;
  height: number;
  rotation: number;
  snowLine: number;
}

/**
 * Picos montañosos Low Poly que enmarcan el horizonte norte y noreste.
 * Colocados en los bordes elevados del mapa para dar escala y profundidad sin estorbar caminos.
 */
export const MOUNTAIN_PEAKS: readonly MountainPeakDef[] = [
  { x: 44, z: 42, radius: 13, height: 15, rotation: 0.4, snowLine: 0.62 },
  { x: 31, z: 45, radius: 11, height: 12, rotation: 1.2, snowLine: 0.65 },
  { x: 46, z: 26, radius: 11, height: 11, rotation: 2.1, snowLine: 0.66 },
  { x: 14, z: 46, radius: 10, height: 9.5, rotation: 0.9, snowLine: 0.7 },
  { x: -24, z: 46, radius: 12, height: 10.5, rotation: 1.7, snowLine: 0.68 },
  { x: -39, z: 40, radius: 11, height: 9.0, rotation: 2.6, snowLine: 0.72 },
  { x: 47, z: 8, radius: 9, height: 7.5, rotation: 0.3, snowLine: 0.78 },
];

export interface InteractionSlotDef {
  id: string;
  sector: SectorId;
  x: number;
  z: number;
  /** Radio que debe permanecer libre de obstáculos y decoración. */
  clearRadius: number;
  /** Uso previsto para la Etapa 003 (solo documentación/diseño). */
  intendedProp: string;
}

/**
 * Espacios reservados para los objetos interactivos de la Etapa 003.
 * Ningún árbol, roca ni decoración puede ocupar estas zonas.
 */
export const INTERACTION_SLOTS: readonly InteractionSlotDef[] = [
  { id: 'slot-pradera-cartel', sector: 'pradera', x: 4.5, z: 4.5, clearRadius: 2.4, intendedProp: 'Cartel / pizarra de bienvenida' },
  { id: 'slot-pradera-pc', sector: 'pradera', x: -5.5, z: 3.0, clearRadius: 2.4, intendedProp: 'Computadora / perfil profesional' },
  { id: 'slot-bosque-camp', sector: 'bosque', x: -26.0, z: 6.0, clearRadius: 3.0, intendedProp: 'Mochila / proyectos de exploración' },
  { id: 'slot-bosque-libros', sector: 'bosque', x: -24.0, z: -16.0, clearRadius: 2.8, intendedProp: 'Libros / formación y experiencia' },
  { id: 'slot-lago-muelle', sector: 'lago', x: 20.0, z: -18.0, clearRadius: 1.6, intendedProp: 'Cámara / teléfono en el muelle' },
  { id: 'slot-lago-orilla', sector: 'lago', x: 24.0, z: -33.0, clearRadius: 2.5, intendedProp: 'Cartel / contacto junto al lago' },
  { id: 'slot-montana-vista', sector: 'montanas', x: 28.0, z: 24.0, clearRadius: 3.0, intendedProp: 'Pizarra / arquitectura y logros' },
  { id: 'slot-mirador-deck', sector: 'mirador', x: -4.0, z: 34.0, clearRadius: 2.2, intendedProp: 'Cámara / vista general del portfolio' },
];
