/**
 * ============================================================================
 * ARCHIVO CENTRAL DE TEXTOS Y DATOS DEL PORTFOLIO
 * ============================================================================
 * Editá este único archivo para actualizar textos tanto de la Vista Pro
 * (portfolio técnico) como de los 7 carteles interactivos de la Vista 3D.
 */

// ============================================================================
// GENERAL | Datos compartidos (Vista Pro + Vista 3D)
// ============================================================================
export const PROFILE_INFO = {
  /** Vista Pro | Cabecera (marca arriba a la izquierda) */
  brandHandle: 'juan.croppi',
  /** Vista Pro | Hero | Nombre principal (se tipea con animación) */
  fullName: 'Juan Ignacio Croppi',
  /** Vista Pro | Hero | Subtítulo / Rol arriba del nombre */
  role: 'Full-Stack Software Engineer (Backend Heavy)',
  /** Vista Pro | Hero | Descripción principal (se tipea con animación) */
  bio: 'Desarrollador Full-Stack (Backend Heavy) con experiencia en aplicaciones empresariales utilizando .NET, Node.js, React, Angular, PHP, MySQL y SQL Server. Enfocado en migraciones de sistemas, integraciones de APIs, bases de datos, agentes de IA e infraestructura.',
  /** Vista Pro | Hero | Línea de ubicación / estudio debajo de la bio */
  metaLine: 'Alta Gracia, Córdoba, Argentina · Ingeniería en Sistemas (UTN)',
  /** Ubicación reutilizada en Contacto */
  location: 'Alta Gracia, Córdoba, Argentina',
} as const;

// ============================================================================
// GENERAL | Contacto (Vista Pro | Sección Contacto + Vista 3D | Teléfono del Lago)
// ============================================================================
export const PROFILE_CONTACT = {
  /** Vista Pro | Sección Contacto | Texto introductorio */
  intro:
    'Disponible para consultas técnicas, proyectos y oportunidades laborales. Referencias laborales disponibles a solicitud.',
  email: 'juancroppi@hotmail.com',
  phone: '+54 9 (3547) 57-1068',
  linkedinLabel: 'linkedin.com/in/juan-croppi',
  linkedinUrl: 'https://www.linkedin.com/in/juan-croppi',
} as const;

// ============================================================================
// VISTA PRO | Sección Experiencia
// ============================================================================
export const PROFILE_EXPERIENCE = [
  {
    period: '02/2025 — 11/2026',
    role: 'Desarrollador Fullstack SSR',
    company: 'Innovus · Córdoba, Argentina',
    summary:
      'Desarrollo y mantenimiento de plataformas empresariales: gestión de nóminas bajo normativa de Costa Rica (Kuanta Payroll 360), coaching con agentes de IA (Reinventate), migración de Visual Fox a .NET Core 8 y Angular (Aipem SecCloud y Servicio Técnico), comercio exterior (Silchron), laboratorio veterinario (AcVet), e-commerce con facturación electrónica (DDI / CSR Repuestos) y flujos de WhatsApp con API de Meta (Omini - Bipi).',
    stack: '.NET Core 8 · Node.js · React · Angular · PHP · SQL Server · MySQL',
  },
  {
    period: '11/2022 — 02/2025',
    role: 'Desarrollador Fullstack Jr – Analista de Programación',
    company: 'Neps · Córdoba, Argentina',
    summary:
      'Diseño y desarrollo de sistemas de alto impacto: Turnero Web desde cero para +75.000 pacientes (SEP), sistema médico y administrativo conectado con Apross para 29 delegaciones (Monte Albán - SEP), gestión académica y facturación docente (IUCBC) y sistema de inventario y tareas municipales (Evolt).',
    stack: '.NET Core 8 · .NET Framework · Blazor · Entity Framework · JavaScript · MySQL',
  },
] as const;

// ============================================================================
// VISTA PRO | Sección Proyectos seleccionados
// ============================================================================
export const PROFILE_PROJECTS = [
  {
    name: 'Turnero WEB — SEP (+75.000 usuarios)',
    stack: '.NET Core 8 · JavaScript · Bootstrap · MySQL',
    description:
      'Sistema de turnos médicos online diseñado y programado desde cero siguiendo patrones de diseño para los afiliados del Sindicato de Empleados Públicos de Córdoba.',
  },
  {
    name: 'Aipem — SecCloud & Servicio Técnico',
    stack: '.NET Core 8 · Angular · SQL Server',
    description:
      'Migración integral desde Visual Fox a .NET Core 8 y Angular para gestión de puestos de vigilancia, objetivos, asistencia, programación y módulo de solicitudes de servicio técnico.',
  },
  {
    name: 'Reinventate (Plataforma de Agentes de IA)',
    stack: 'Node.js · React · Agentes de IA',
    description:
      'Plataforma web de coaching impulsada por agentes de IA que permite crear, configurar y comercializar agentes propios o contratar agentes de terceros.',
  },
  {
    name: 'Kuanta — Payroll 360',
    stack: 'Node.js · React',
    description:
      'Plataforma empresarial para la gestión de nóminas, liquidaciones y pagos mensuales a empleados bajo la normativa laboral de Costa Rica.',
  },
  {
    name: 'Monte Albán — SEP (29 delegaciones)',
    stack: '.NET Framework · Entity Framework · JavaScript · MySQL',
    description:
      'Sistema administrativo, de turnos, gestión médica, liquidaciones y atención al paciente integrado con Apross para 29 delegaciones provinciales.',
  },
  {
    name: 'Portfolio World (este sitio)',
    stack: 'React · TypeScript · Three.js · Vite',
    description:
      'Escenario 3D interactivo Low Poly con arquitectura modular, controles PC/táctiles y vista técnica alternativa.',
  },
] as const;

// ============================================================================
// VISTA PRO | Sección Educación
// ============================================================================
export const PROFILE_EDUCATION = [
  {
    period: '2022 — Actualidad',
    degree: 'Ingeniería en Sistemas de la Información',
    institution: 'Universidad Tecnológica Nacional (UTN) · Córdoba, Argentina',
  },
  {
    period: '2015 — 2021',
    degree: 'Tecnicatura en Informática Profesional y Personal',
    institution: 'Instituto Privado El Obraje · Córdoba, Argentina',
  },
] as const;

// ============================================================================
// VISTA PRO | Sección Stack técnico
// ============================================================================
export const PROFILE_STACK = [
  {
    label: 'Backend',
    items: '.NET Core 8, .NET Framework, Node.js, PHP, Laravel, Entity Framework, APIs REST',
  },
  {
    label: 'Frontend',
    items: 'React, Angular, Blazor, JavaScript, TypeScript, Bootstrap, Blade',
  },
  {
    label: 'Bases de datos',
    items: 'SQL Server, MySQL, modelado relacional, migraciones de sistemas legacy',
  },
  {
    label: 'Equipos & Otros',
    items: 'Git, GitHub, BitBucket, Jira, Trello, Slack, Agentes de IA, Infraestructura',
  },
  {
    label: 'Idiomas',
    items: 'Español (Nativo) · Inglés (Intermedio)',
  },
] as const;

// ============================================================================
// VISTA 3D | Carteles y objetos interactivos del mundo 3D
// ============================================================================
export interface WorldPanelSection {
  heading: string;
  body: string;
}

export interface WorldPanelContent {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  sectorLabel: string;
  summary: string;
  sections: readonly WorldPanelSection[];
  stageNote: string;
}

export const WORLD_3D_PANELS: Readonly<Record<string, WorldPanelContent>> = {
  // --------------------------------------------------------------------------
  // Vista 3D | Pradera central | Cartel de bienvenida (al inicio)
  // --------------------------------------------------------------------------
  'content-welcome': {
    id: 'content-welcome',
    /** Vista 3D | Cartel de bienvenida | Título */
    title: 'Cartel de bienvenida',
    /** Vista 3D | Cartel de bienvenida | Subtítulo */
    subtitle: `${PROFILE_INFO.fullName} · Full-Stack (Backend Heavy)`,
    categoryLabel: 'Introducción',
    sectorLabel: 'Pradera central',
    /** Vista 3D | Cartel de bienvenida | Resumen principal */
    summary: `Bienvenido a Portfolio World. Soy ${PROFILE_INFO.fullName}, desarrollador Full-Stack orientado a backend de ${PROFILE_INFO.location}.`,
    sections: [
      {
        heading: 'Perfil profesional',
        body: 'Experiencia en creación y mantenimiento de aplicaciones empresariales con .NET, Node.js, React, Angular, PHP, MySQL y SQL Server, abarcando migraciones, integraciones de APIs, agentes de IA e infraestructura.',
      },
      {
        heading: 'Cómo recorrer este mundo',
        body: 'Explorá los cinco sectores (Pradera, Bosque, Lago, Montañas y Mirador) para descubrir proyectos, stack técnico, experiencia laboral, arquitectura y medios de contacto.',
      },
    ],
    /** Vista 3D | Cartel de bienvenida | Nota al pie */
    stageNote: 'Tip: podés alternar entre el mundo 3D y la vista técnica clásica desde Ajustes.',
  },

  // --------------------------------------------------------------------------
  // Vista 3D | Pradera central | Mesa con Computadora portátil (Proyectos)
  // --------------------------------------------------------------------------
  'content-projects': {
    id: 'content-projects',
    /** Vista 3D | Computadora portátil | Título */
    title: 'Computadora portátil',
    subtitle: 'Proyectos destacados en producción',
    categoryLabel: 'Proyectos',
    sectorLabel: 'Pradera central',
    summary:
      'Selección de sistemas empresariales y plataformas web desarrolladas en Innovus y Neps.',
    sections: [
      {
        heading: 'Turnero WEB — SEP (+75.000 usuarios)',
        body: 'Sistema de turnos médicos online diseñado desde cero con patrones de diseño (.NET Core 8, JavaScript, Bootstrap, MySQL) para afiliados del SEP Córdoba.',
      },
      {
        heading: 'Aipem — SecCloud & Servicio Técnico',
        body: 'Migración completa desde Visual Fox a .NET Core 8, Angular y SQL Server para gestión de seguridad, vigilancia, asistencia y solicitudes de servicio técnico.',
      },
      {
        heading: 'Reinventate & Kuanta Payroll 360',
        body: 'Plataforma de coaching con agentes de IA configurables (Reinventate) y sistema de gestión de nóminas y liquidaciones bajo normativa de Costa Rica (Kuanta), ambos en React y Node.js.',
      },
    ],
    stageNote:
      'También trabajé en Silchron (comercio exterior), AcVet, DDI/CSR Repuestos (e-commerce + facturación electrónica) y Omini - Bipi (Meta WhatsApp API).',
  },

  // --------------------------------------------------------------------------
  // Vista 3D | Bosque (Claro Norte) | Mochila de exploración (Habilidades)
  // --------------------------------------------------------------------------
  'content-skills': {
    id: 'content-skills',
    /** Vista 3D | Mochila de exploración | Título */
    title: 'Mochila de exploración',
    subtitle: 'Stack tecnológico y herramientas',
    categoryLabel: 'Habilidades',
    sectorLabel: 'Bosque (Claro Norte)',
    summary:
      'Tecnologías, bases de datos y herramientas utilizadas día a día en entornos productivos.',
    sections: [
      {
        heading: 'Backend & Bases de datos',
        body: '.NET Core 8, .NET Framework, Entity Framework, Node.js, PHP, Laravel, SQL Server y MySQL.',
      },
      {
        heading: 'Frontend',
        body: 'React, Angular, Blazor, JavaScript, TypeScript, Bootstrap y Blade.',
      },
      {
        heading: 'Equipos & Idiomas',
        body: 'Git, GitHub, BitBucket, Jira, Trello y Slack. Idiomas: Español (nativo) e Inglés (intermedio).',
      },
    ],
    stageNote: 'Enfoque Backend Heavy con capacidad integral Full-Stack e infraestructura.',
  },

  // --------------------------------------------------------------------------
  // Vista 3D | Bosque (Claro Sur) | Libro de trayectoria (Experiencia y Educación)
  // --------------------------------------------------------------------------
  'content-about': {
    id: 'content-about',
    /** Vista 3D | Libro de trayectoria | Título */
    title: 'Libro de trayectoria',
    subtitle: 'Experiencia laboral y formación académica',
    categoryLabel: 'Trayectoria',
    sectorLabel: 'Bosque (Claro Sur)',
    summary:
      'Más de 3 años desarrollando software empresarial en equipos de ingeniería, combinando trabajo profesional y formación universitaria.',
    sections: [
      {
        heading: 'Innovus · Fullstack SSR (02/2025 – 11/2026)',
        body: 'Desarrollo de plataformas SaaS, migraciones de sistemas legacy a .NET Core 8, integración de APIs (Meta WhatsApp, facturación electrónica) y desarrollo de agentes de IA.',
      },
      {
        heading: 'Neps · Fullstack Jr / Analista (11/2022 – 02/2025)',
        body: 'Desarrollo de sistemas de gran escala para el SEP (29 delegaciones, conexión con Apross y Turnero Web para +75.000 usuarios), IUCBC y gestión municipal (Evolt).',
      },
      {
        heading: 'Educación',
        body: 'Ingeniería en Sistemas de la Información — UTN Córdoba (2022 – Actualidad). Tecnicatura en Informática Profesional y Personal — Instituto Privado El Obraje (2015 – 2021).',
      },
    ],
    stageNote: 'Referencias laborales de CEOs de Innovus y Neps disponibles a solicitud.',
  },

  // --------------------------------------------------------------------------
  // Vista 3D | Lago (Muelle) | Teléfono de contacto
  // --------------------------------------------------------------------------
  'content-contact': {
    id: 'content-contact',
    /** Vista 3D | Teléfono del muelle | Título */
    title: 'Teléfono de contacto',
    subtitle: 'Canales directos de comunicación',
    categoryLabel: 'Contacto',
    sectorLabel: 'Lago (Muelle)',
    summary:
      '¿Querés charlar sobre un proyecto, una posición backend/full-stack o colaborar? Estos son mis canales directos:',
    sections: [
      {
        heading: 'Email & Teléfono',
        body: `${PROFILE_CONTACT.email} · ${PROFILE_CONTACT.phone}`,
      },
      {
        heading: 'LinkedIn & Ubicación',
        body: `www.${PROFILE_CONTACT.linkedinLabel} · ${PROFILE_INFO.location}.`,
      },
    ],
    stageNote: 'En la vista técnica podés hacer clic directo en los enlaces de correo y LinkedIn.',
  },

  // --------------------------------------------------------------------------
  // Vista 3D | Montañas | Pizarra de arquitectura
  // --------------------------------------------------------------------------
  'content-architecture': {
    id: 'content-architecture',
    /** Vista 3D | Pizarra de las montañas | Título */
    title: 'Pizarra de arquitectura',
    subtitle: 'Diseño de sistemas, migraciones e integraciones',
    categoryLabel: 'Arquitectura',
    sectorLabel: 'Montañas',
    summary:
      'Experiencia resolviendo problemas reales de arquitectura, migración de plataformas legacy y escalabilidad.',
    sections: [
      {
        heading: 'Migraciones y diseño desde cero',
        body: 'Migración completa de sistemas en Visual Fox hacia .NET Core 8 + Angular + SQL Server (Aipem SecCloud) y diseño desde cero con patrones para +75.000 usuarios (Turnero Web SEP).',
      },
      {
        heading: 'Integraciones e IA',
        body: 'Integraciones con Apross, API de Meta WhatsApp, facturación electrónica, despliegue de infraestructura y desarrollo de plataformas con agentes de IA.',
      },
    ],
    stageNote: 'Este portfolio 3D está construido con React, TypeScript, Three.js (R3F) y Zustand.',
  },

  // --------------------------------------------------------------------------
  // Vista 3D | Mirador | Cámara panorámica (Resumen ejecutivo)
  // --------------------------------------------------------------------------
  'content-gallery': {
    id: 'content-gallery',
    /** Vista 3D | Cámara del mirador | Título */
    title: 'Cámara panorámica',
    subtitle: 'Mirador elevado · Resumen ejecutivo',
    categoryLabel: 'Resumen',
    sectorLabel: 'Mirador',
    summary: `Desde el punto más alto del mapa, un vistazo rápido al perfil profesional de ${PROFILE_INFO.fullName}.`,
    sections: [
      {
        heading: 'Resumen en una línea',
        body: 'Full-Stack Developer (Backend Heavy) · .NET Core 8, Node.js, React, Angular, SQL Server & MySQL · Estudiante de Ingeniería en Sistemas (UTN).',
      },
      {
        heading: 'Sobre Portfolio World',
        body: 'Diseñado como un recorrido interactivo Low Poly optimizado para escritorio y móvil, acompañado de una vista técnica directa estilo terminal.',
      },
    ],
    stageNote: '¡Gracias por recorrer todo el mapa hasta el Mirador!',
  },
};
