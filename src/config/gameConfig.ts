/**
 * Configuración centralizada del prototipo (Tarea 001).
 * Movimiento, cámara, mundo, render y personaje se ajustan desde aquí,
 * no dentro de los componentes.
 */

/** Movimiento del avatar. Todas las tasas son respuestas exponenciales en 1/s. */
export const MOVEMENT_CONFIG = {
  /** Velocidad de caminar (unidades/s). */
  walkSpeed: 3,
  /** Velocidad de correr (unidades/s). */
  runSpeed: 6,
  /** Respuesta al acelerar. Mayor = arranque más rápido. */
  accelerationRate: 6,
  /** Respuesta al frenar. */
  decelerationRate: 9,
  /** Respuesta de la rotación progresiva del avatar. */
  turnRate: 10,
  /** Límite de dt por paso: evita saltos tras pausas o cambios de pestaña (s). */
  maxStepSeconds: 0.1,
  /** Velocidad mínima para considerar al avatar en movimiento (u/s). */
  movingSpeedThreshold: 0.2,
  /** Radio de colisión del avatar en el plano XZ. */
  characterRadius: 0.35,
};

/** Cámara en tercera persona. */
export const CAMERA_CONFIG = {
  fov: 50,
  near: 0.1,
  far: 420,
  /** Distancia horizontal y altura, en PC. */
  desktop: { distance: 6.5, height: 2.6 },
  /** Distancia horizontal y altura, en dispositivos táctiles. */
  touch: { distance: 7.5, height: 3.2 },
  /** Altura del punto observado sobre el suelo, respecto del avatar. */
  lookAtHeight: 1.3,
  /** Respuesta de la posición de la cámara (seguimiento amortiguado). */
  positionResponse: 5,
  /** Respuesta del punto observado. */
  focusResponse: 8,
  /** Qué tan rápido la cámara se alinea con la orientación del avatar. */
  headingResponse: 2,
  /** Margen con obstáculos para que la cámara no quede pegada a un tronco. */
  collisionPadding: 0.4,
  /** Distancia horizontal mínima de la cámara al avatar. */
  minDistance: 1.5,
  /** Altura mínima de la cámara sobre el terreno. */
  groundClearance: 0.3,
  /** Aumento de distancia cuando la pantalla es vertical (aspecto < 1). */
  portraitDistanceBoost: 0.6,
  /** Sensibilidad del mouse en PC (rad por píxel). */
  mouseSensitivity: 0.0024,
  /** Inclinación vertical inicial de la cámara (rad). */
  defaultPitch: 0.2,
  /** Límites de inclinación vertical con mouse (rad). */
  minPitch: -0.22,
  maxPitch: 0.72,
};

/** Mundo natural Low Poly (100 × 100 unidades). */
export const WORLD_CONFIG = {
  /** Mitad del lado del terreno. El terreno mide 2 * halfSize. */
  halfSize: 50,
  /** Celdas por lado del terreno (≈ 0.9 unidades por celda). */
  terrainSegments: 110,
  /** Altura de la superficie del agua (lago y arroyo). */
  waterLevel: -0.35,
  /** Separación del suelo para que los pies no se hundan en las caras del terreno. */
  groundOffset: 0.02,
  /** Posición inicial del avatar (Pradera central). */
  spawn: { x: 0, z: 0 },
};

/** Render y rendimiento. */
export const RENDER_CONFIG = {
  minPixelRatio: 1,
  desktopMaxPixelRatio: 2,
  touchMaxPixelRatio: 1.5,
  /** Intervalo de muestreo del panel de diagnóstico (s). Baja frecuencia a propósito. */
  diagnosticsSampleSeconds: 0.5,
};

/** Avatar y animaciones (KayKit Adventurers CC0: explorador Low Poly estilizado). */
export const CHARACTER_CONFIG = {
  /** URL del modelo. Ver ASSETS_LICENSES.md para fuente y licencia CC0. */
  modelUrl: `${import.meta.env.BASE_URL}models/character.glb`,
  /**
   * Corrección de orientación: el frente del modelo debe apuntar a +Z (la dirección de avance).
   * KayKit Adventurers ya mira hacia +Z por defecto.
   */
  yawOffset: 0,
  /** Escala uniforme del personaje para proporciones amigables respecto a árboles y estructuras. */
  scale: 0.88,
  /** Sub-mallas de armas del paquete original que se ocultan para estética exploradora pacífica. */
  hiddenMeshes: ['Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Knife', 'Throwable'] as readonly string[],
  /** Duración del crossfade entre animaciones (s). */
  fadeDuration: 0.25,
  /** Nombres de los clips dentro del GLB. */
  clipNames: {
    idle: 'Idle',
    walk: 'Walking_A',
    run: 'Running_A',
  } as Record<'idle' | 'walk' | 'run', string>,
};

/** Joystick virtual. */
export const JOYSTICK_CONFIG = {
  /** Diámetro de la base en px. */
  size: 140,
  /** Zona muerta relativa al radio (0..1). */
  deadzone: 0.12,
  /** Recorrido del knob relativo al radio (0..1). */
  knobTravel: 0.6,
};
