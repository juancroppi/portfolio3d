/**
 * Contenidos desacoplados para las ventanas de interacción del mundo 3D.
 * Datos reales basados en el CV de Juan Ignacio Croppi.
 */

export interface InteractionContentSection {
  heading: string;
  body: string;
}

export interface InteractionContentDef {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  sectorLabel: string;
  summary: string;
  sections: readonly InteractionContentSection[];
  stageNote: string;
}

export const INTERACTION_CONTENTS: Readonly<Record<string, InteractionContentDef>> = {
  'content-welcome': {
    id: 'content-welcome',
    title: 'Cartel de bienvenida',
    subtitle: 'Juan Ignacio Croppi · Full-Stack (Backend Heavy)',
    categoryLabel: 'Introducción',
    sectorLabel: 'Pradera central',
    summary:
      'Bienvenido a Portfolio World. Soy Juan Ignacio Croppi, desarrollador Full-Stack orientado a backend de Alta Gracia, Córdoba, Argentina.',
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
    stageNote: 'Tip: podés alternar entre el mundo 3D y la vista técnica clásica desde Ajustes.',
  },

  'content-projects': {
    id: 'content-projects',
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
    stageNote: 'También trabajé en Silchron (comercio exterior), AcVet, DDI/CSR Repuestos (e-commerce + facturación electrónica) y Omini - Bipi (Meta WhatsApp API).',
  },

  'content-skills': {
    id: 'content-skills',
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

  'content-about': {
    id: 'content-about',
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

  'content-contact': {
    id: 'content-contact',
    title: 'Teléfono de contacto',
    subtitle: 'Canales directos de comunicación',
    categoryLabel: 'Contacto',
    sectorLabel: 'Lago (Muelle)',
    summary:
      '¿Querés charlar sobre un proyecto, una posición backend/full-stack o colaborar? Estos son mis canales directos:',
    sections: [
      {
        heading: 'Email & Teléfono',
        body: 'juancroppi@hotmail.com · +54 9 (3547) 57-1068',
      },
      {
        heading: 'LinkedIn & Ubicación',
        body: 'www.linkedin.com/in/juan-croppi · Alta Gracia, Córdoba, Argentina.',
      },
    ],
    stageNote: 'En la vista técnica podés hacer clic directo en los enlaces de correo y LinkedIn.',
  },

  'content-architecture': {
    id: 'content-architecture',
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

  'content-gallery': {
    id: 'content-gallery',
    title: 'Cámara panorámica',
    subtitle: 'Mirador elevado · Resumen ejecutivo',
    categoryLabel: 'Resumen',
    sectorLabel: 'Mirador',
    summary:
      'Desde el punto más alto del mapa, un vistazo rápido al perfil profesional de Juan Ignacio Croppi.',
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

export function getInteractionContent(contentId: string): InteractionContentDef | null {
  return INTERACTION_CONTENTS[contentId] ?? null;
}
