import type { Language } from './languageStore';

/**
 * Textos de la interfaz (menús, ajustes, HUD, diagnóstico, errores y SEO).
 *
 * Reglas:
 * - Cada clave debe existir en `ES` y en `EN` (EN está tipado para forzarlo).
 * - Variables con llaves: `{name}`, reemplazadas por `formatMessage`.
 * - El contenido del CV y de los carteles 3D vive en `src/data/`, no aquí.
 */
const ES = {
  // Vista Pro: navegación y secciones
  'pro.nav.aria': 'Navegación',
  'pro.nav.experience': 'Experiencia',
  'pro.nav.projects': 'Proyectos',
  'pro.nav.education': 'Educación',
  'pro.nav.stack': 'Stack',
  'pro.nav.contact': 'Contacto',
  'pro.nav.home': 'Inicio',
  'pro.nav.mode3d': 'Modo 3D',
  'pro.section.experience': 'Experiencia',
  'pro.section.projects': 'Proyectos seleccionados',
  'pro.section.education': 'Educación',
  'pro.section.stack': 'Stack técnico',
  'pro.section.contact': 'Contacto',
  'pro.contact.email': 'Email',
  'pro.contact.phone': 'Teléfono',
  'pro.contact.linkedin': 'LinkedIn',
  'pro.contact.location': 'Ubicación',
  'pro.contact.github': 'GitHub',
  'pro.contact.whatsapp': 'WhatsApp',
  'pro.contact.sendEmail': 'Enviar email',
  'pro.contact.copyEmail': 'Copiar email',
  'pro.contact.emailCopied': '¡Email copiado!',
  'pro.cv.download': 'Descargar CV',

  // Menú inicial
  'welcome.eyebrow': 'Portfolio personal de',
  'welcome.tagline': 'Explorá el mundo o consultá el resumen técnico',
  'welcome.menu': 'Menú principal',
  'welcome.play': 'Jugar',
  'welcome.technical': 'Portfolio profesional',
  'welcome.settings': 'Ajustes',
  'welcome.deviceNotice': '★ Mejor experiencia en PC · también jugable en celular',
  'welcome.previewAria': 'Vista previa y personalización',
  'welcome.customize': 'Personalizar',
  'welcome.customizeAria': 'Personalizar personaje',

  // Ajustes (menú inicial y dentro del juego)
  'settings.label': 'Ajustes',
  'settings.sensitivity': 'Sensibilidad de cámara',
  'settings.sensLow': 'Baja',
  'settings.sensNormal': 'Normal',
  'settings.sensHigh': 'Alta',
  'settings.quality': 'Calidad gráfica',
  'settings.quality.low': 'Baja',
  'settings.quality.medium': 'Media',
  'settings.quality.high': 'Alta',
  'settings.qualityScale': 'Baja · Media · Alta',
  'settings.music': 'Música ambiental',
  'settings.musicSilent': 'Silencio',
  'settings.language': 'Idioma',
  'settings.reset': 'Restablecer',
  'settings.backHome': 'Volver al inicio',

  // Personalización del personaje
  'customize.capeColor': 'Color de capa',
  'customize.visible': 'Visible',
  'customize.outfitColor': 'Color de traje',
  'customize.live': 'En vivo',
  'customize.capeAria': 'Capa {color}',
  'customize.outfitAria': 'Traje {color}',

  // Nombres de colores (paletas de capa y traje)
  'color.sky': 'Celeste',
  'color.blue': 'Azul',
  'color.red': 'Rojo',
  'color.orange': 'Naranja',
  'color.gold': 'Dorado',
  'color.green': 'Verde',
  'color.violet': 'Violeta',
  'color.pink': 'Rosa',
  'color.white': 'Blanco',
  'color.black': 'Negro',
  'color.originalGreen': 'Verde original',

  // Diagnóstico
  'diag.toggle': 'Diagnóstico',
  'diag.panel': 'Panel de diagnóstico',
  'diag.performance': 'Rendimiento',
  'diag.device': 'Dispositivo',
  'diag.character': 'Personaje',
  'diag.errors': 'Errores ({count})',
  'diag.noErrors': 'Sin errores registrados.',
  'diag.row.cssView': 'Vista CSS',
  'diag.row.triangles': 'Triángulos',
  'diag.row.geometryTexture': 'Geometrías / texturas',
  'diag.row.unavailable': 'no disponible',
  'diag.row.touch': 'Táctil (heurística)',
  'diag.row.coarse': 'Puntero grueso',
  'diag.row.touchPoints': 'Puntos táctiles',
  'diag.row.orientation': 'Orientación',
  'diag.row.screen': 'Pantalla',
  'diag.row.coresRam': 'Núcleos / RAM',
  'diag.row.inputMode': 'Modo de entrada',
  'diag.row.model': 'Modelo',
  'diag.row.animation': 'Animación',
  'diag.row.position': 'Posición',
  'diag.row.speed': 'Velocidad',
  'diag.row.collision': 'Colisión',
  'diag.value.yes': 'sí',
  'diag.value.no': 'no',
  'diag.value.portrait': 'vertical',
  'diag.value.landscape': 'horizontal',
  'diag.value.contact': 'contacto',
  'diag.value.free': 'libre',

  // Prompt de interacción
  'interact.tapToOpen': 'Tocá para abrir',
  'interact.open': 'Abrir',
  'interact.aria': 'Interactuar con {name}',

  // Ventana de contenido
  'modal.close': 'Cerrar',
  'modal.closeAria': 'Cerrar ventana',
  'modal.escHint': 'Presioná Esc para volver al mundo',

  // Ayudas de controles
  'controls.rotate': 'Girá el teléfono a horizontal',
  'controls.releaseCursor': 'Presioná ESC para liberar el cursor',
  'controls.clickCamera': 'Clic para controlar la cámara con el mouse',
  'controls.keysArrows': 'flechas',
  'controls.keysMove': 'mover',
  'controls.keysRun': 'correr',
  'controls.keysInteract': 'interactuar',

  // Guía de recorrido (HUD)
  'tour.aria': 'Guía de recorrido',
  'tour.next': 'Siguiente:',
  'tour.complete': '¡Recorrido completo!',
  'tour.exploreFreely': 'Explorá libremente',
  'sector.pradera': 'Pradera',
  'sector.bosque': 'Bosque',
  'sector.lago': 'Lago',
  'sector.montanas': 'Montañas',
  'sector.mirador': 'Mirador',

  // Controles táctiles
  'touch.run': 'Correr',
  'touch.joystick': 'Joystick de desplazamiento',

  // Carga y pantalla alternativa sin WebGL
  'loader.loading': 'Cargando',
  'loader.subtitle': 'Preparando el mundo 3D…',
  'fallback.title': 'Portfolio World',
  'fallback.text': 'Tu navegador no pudo iniciar la experiencia 3D{reason}. Podés consultar las secciones de forma convencional:',
  'fallback.nav': 'Navegación alternativa',
  'fallback.section1': 'Presentación personal',
  'fallback.section2': 'Conocimientos y herramientas',
  'fallback.section3': 'Proyectos profesionales',
  'fallback.section4': 'Experiencia laboral',
  'fallback.section5': 'Formación y contacto',
  'fallback.reasonNoContext': 'El navegador no devolvió un contexto WebGL.',
  'fallback.reasonEngine': 'El motor 3D falló al inicializarse.',

  // Mensajes de error registrados en diagnóstico
  'error.modelLoad': 'No se pudo cargar el modelo: {message}',
  'error.missingAnimation': 'El modelo no tiene la animación "{clip}".',
  'error.webglLost': 'Se perdió el contexto WebGL.',
  'error.unknown': 'Error desconocido',

  // SEO y metadatos (título y descripción según idioma)
  'seo.title': 'Juan Croppi · Desarrollador Full-Stack | Portfolio World',
  'seo.description':
    'Portfolio interactivo en 3D de Juan Ignacio Croppi, desarrollador Full-Stack orientado a backend en Córdoba, Argentina. Explorá proyectos, experiencia, stack técnico y contacto.',
  'seo.ogAlt': 'Vista del mundo 3D de Portfolio World con el personaje de Juan Croppi',
} as const;

export type MessageKey = keyof typeof ES;

const EN: Record<MessageKey, string> = {
  'pro.nav.aria': 'Navigation',
  'pro.nav.experience': 'Experience',
  'pro.nav.projects': 'Projects',
  'pro.nav.education': 'Education',
  'pro.nav.stack': 'Stack',
  'pro.nav.contact': 'Contact',
  'pro.nav.home': 'Home',
  'pro.nav.mode3d': '3D mode',
  'pro.section.experience': 'Experience',
  'pro.section.projects': 'Selected projects',
  'pro.section.education': 'Education',
  'pro.section.stack': 'Technical stack',
  'pro.section.contact': 'Contact',
  'pro.contact.email': 'Email',
  'pro.contact.phone': 'Phone',
  'pro.contact.linkedin': 'LinkedIn',
  'pro.contact.location': 'Location',
  'pro.contact.github': 'GitHub',
  'pro.contact.whatsapp': 'WhatsApp',
  'pro.contact.sendEmail': 'Send email',
  'pro.contact.copyEmail': 'Copy email',
  'pro.contact.emailCopied': 'Email copied!',
  'pro.cv.download': 'Download CV',

  'welcome.eyebrow': 'Personal portfolio of',
  'welcome.tagline': 'Explore the world or check the technical summary',
  'welcome.menu': 'Main menu',
  'welcome.play': 'Play',
  'welcome.technical': 'Professional portfolio',
  'welcome.settings': 'Settings',
  'welcome.deviceNotice': '★ Best experience on PC · also playable on mobile',
  'welcome.previewAria': 'Preview and customization',
  'welcome.customize': 'Customize',
  'welcome.customizeAria': 'Customize character',

  'settings.label': 'Settings',
  'settings.sensitivity': 'Camera sensitivity',
  'settings.sensLow': 'Low',
  'settings.sensNormal': 'Normal',
  'settings.sensHigh': 'High',
  'settings.quality': 'Graphics quality',
  'settings.quality.low': 'Low',
  'settings.quality.medium': 'Medium',
  'settings.quality.high': 'High',
  'settings.qualityScale': 'Low · Medium · High',
  'settings.music': 'Ambient music',
  'settings.musicSilent': 'Silent',
  'settings.language': 'Language',
  'settings.reset': 'Reset',
  'settings.backHome': 'Back to start',

  'customize.capeColor': 'Cape color',
  'customize.visible': 'Visible',
  'customize.outfitColor': 'Outfit color',
  'customize.live': 'Live',
  'customize.capeAria': 'Cape {color}',
  'customize.outfitAria': 'Outfit {color}',

  'color.sky': 'Sky',
  'color.blue': 'Blue',
  'color.red': 'Red',
  'color.orange': 'Orange',
  'color.gold': 'Gold',
  'color.green': 'Green',
  'color.violet': 'Violet',
  'color.pink': 'Pink',
  'color.white': 'White',
  'color.black': 'Black',
  'color.originalGreen': 'Original green',

  'diag.toggle': 'Diagnostics',
  'diag.panel': 'Diagnostics panel',
  'diag.performance': 'Performance',
  'diag.device': 'Device',
  'diag.character': 'Character',
  'diag.errors': 'Errors ({count})',
  'diag.noErrors': 'No errors logged.',
  'diag.row.cssView': 'CSS view',
  'diag.row.triangles': 'Triangles',
  'diag.row.geometryTexture': 'Geometries / textures',
  'diag.row.unavailable': 'unavailable',
  'diag.row.touch': 'Touch (heuristic)',
  'diag.row.coarse': 'Coarse pointer',
  'diag.row.touchPoints': 'Touch points',
  'diag.row.orientation': 'Orientation',
  'diag.row.screen': 'Screen',
  'diag.row.coresRam': 'Cores / RAM',
  'diag.row.inputMode': 'Input mode',
  'diag.row.model': 'Model',
  'diag.row.animation': 'Animation',
  'diag.row.position': 'Position',
  'diag.row.speed': 'Speed',
  'diag.row.collision': 'Collision',
  'diag.value.yes': 'yes',
  'diag.value.no': 'no',
  'diag.value.portrait': 'portrait',
  'diag.value.landscape': 'landscape',
  'diag.value.contact': 'contact',
  'diag.value.free': 'free',

  'interact.tapToOpen': 'Tap to open',
  'interact.open': 'Open',
  'interact.aria': 'Interact with {name}',

  'modal.close': 'Close',
  'modal.closeAria': 'Close window',
  'modal.escHint': 'Press Esc to return to the world',

  'controls.rotate': 'Rotate your phone to landscape',
  'controls.releaseCursor': 'Press ESC to release the cursor',
  'controls.clickCamera': 'Click to control the camera with the mouse',
  'controls.keysArrows': 'arrows',
  'controls.keysMove': 'move',
  'controls.keysRun': 'run',
  'controls.keysInteract': 'interact',

  'tour.aria': 'Tour guide',
  'tour.next': 'Next:',
  'tour.complete': 'Tour complete!',
  'tour.exploreFreely': 'Explore freely',
  'sector.pradera': 'Meadow',
  'sector.bosque': 'Forest',
  'sector.lago': 'Lake',
  'sector.montanas': 'Mountains',
  'sector.mirador': 'Lookout',

  'touch.run': 'Run',
  'touch.joystick': 'Movement joystick',

  'loader.loading': 'Loading',
  'loader.subtitle': 'Preparing the 3D world…',
  'fallback.title': 'Portfolio World',
  'fallback.text': 'Your browser could not start the 3D experience{reason}. You can browse the sections in a conventional way:',
  'fallback.nav': 'Alternative navigation',
  'fallback.section1': 'Introduction',
  'fallback.section2': 'Skills and tools',
  'fallback.section3': 'Professional projects',
  'fallback.section4': 'Work experience',
  'fallback.section5': 'Education and contact',
  'fallback.reasonNoContext': 'The browser did not return a WebGL context.',
  'fallback.reasonEngine': 'The 3D engine failed to initialize.',

  'error.modelLoad': 'The model could not be loaded: {message}',
  'error.missingAnimation': 'The model has no animation "{clip}".',
  'error.webglLost': 'The WebGL context was lost.',
  'error.unknown': 'Unknown error',

  'seo.title': 'Juan Croppi · Full-Stack Developer | Portfolio World',
  'seo.description':
    'Interactive 3D portfolio of Juan Ignacio Croppi, a backend-focused Full-Stack developer from Córdoba, Argentina. Explore projects, experience, tech stack and contact.',
  'seo.ogAlt': "View of the Portfolio World 3D map with Juan Croppi's character",
};

export const MESSAGES: Record<Language, Record<MessageKey, string>> = { es: ES, en: EN };

/** Frases de los gatitos (globos de diálogo). Mismo orden en ambos idiomas. */
export const CAT_PHRASES: Record<Language, readonly string[]> = {
  es: [
    '¡Miau!',
    'Miau miau~',
    'Grrr...',
    'Prrr ♥',
    '¿Comida?',
    'Mrrrow~',
    'Dame mimos',
    '¡Miaaau!',
    'Ronroneo...',
    'Zzz...',
  ],
  en: [
    'Meow!',
    'Meow meow~',
    'Grrr...',
    'Purr ♥',
    'Food?',
    'Mrrrow~',
    'Cuddles!',
    'Meeeow!',
    'Purring...',
    'Zzz...',
  ],
};

/** Reemplaza `{variable}` en una plantilla de texto. */
export function formatMessage(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}
