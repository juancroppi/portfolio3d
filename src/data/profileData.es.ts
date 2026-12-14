/**
 * ============================================================================
 * CONTENIDO EN ESPAÑOL
 * ============================================================================
 * Editá este archivo para actualizar los textos en español de la Vista Pro
 * y de los 7 carteles interactivos de la Vista 3D.
 * Los datos de contacto e identidad compartidos están en `profileShared.ts`.
 * La versión en inglés está en `profileData.en.ts` y debe mantener la misma estructura.
 */
import { SHARED_PROFILE } from './profileShared';
import type { PortfolioContent } from './profileTypes';

const { fullName, location } = SHARED_PROFILE;

export const PROFILE_ES: PortfolioContent = {
  // ==========================================================================
  // GENERAL | Identidad (Vista Pro: cabecera, hero y línea de ubicación)
  // ==========================================================================
  info: {
    brandHandle: SHARED_PROFILE.brandHandle,
    fullName,
    role: 'Full-Stack Software Engineer (Backend Heavy)',
    bio: 'Desarrollador Full-Stack (Backend Heavy) con experiencia en aplicaciones empresariales utilizando .NET, Node.js, React, Angular, PHP, MySQL y SQL Server. Enfocado en migraciones de sistemas, integraciones de APIs, bases de datos, agentes de IA e infraestructura.',
    metaLine: 'Alta Gracia, Córdoba, Argentina · Ingeniería en Sistemas (UTN)',
    location,
  },

  // ==========================================================================
  // GENERAL | Contacto (Vista Pro | Sección Contacto + Vista 3D | Teléfono del muelle)
  // ==========================================================================
  contact: {
    intro:
      'Disponible para consultas técnicas, proyectos y oportunidades laborales. Referencias laborales disponibles a solicitud.',
    email: SHARED_PROFILE.email,
    phone: SHARED_PROFILE.phone,
    linkedinLabel: SHARED_PROFILE.linkedinLabel,
    linkedinUrl: SHARED_PROFILE.linkedinUrl,
  },

  // ==========================================================================
  // VISTA PRO | Sección Experiencia
  // ==========================================================================
  experience: [
    {
      period: '12/2026 — Actualidad',
      role: 'Desarrollador de software',
      company: 'Ministerio de Infraestructura y Servicios Públicos · Córdoba, Argentina',
      summary:
        'Desarrollo de software en el ámbito del Ministerio de Infraestructura y Servicios Públicos de la Provincia de Córdoba.',
      stack: '.NET · React · Python · SQL Server',
    },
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
  ],

  // ==========================================================================
  // VISTA PRO | Sección Proyectos seleccionados
  // ==========================================================================
  projects: [
    {
      name: 'Kuanta — Payroll 360',
      stack: 'Node.js · React',
      description:
        'Desarrollo de plataforma de gestión de nóminas, liquidaciones y pagos mensuales a empleados de empresas en general bajo normativa laboral de Costa Rica. Desarrollo fullstack con React y Node.js.',
      org: 'innovus',
    },
    {
      name: 'Reinventate',
      stack: 'Node.js · React · Agentes de IA',
      description:
        'Página web de coaching manejado por agentes de IA, donde podés crear, configurar y vender tu agente, o contratar el agente de otra persona. Desarrollo fullstack con React y Node.js.',
      org: 'innovus',
    },
    {
      name: 'Aipem — SecCloud',
      stack: '.NET Core 8 · Angular · SQL Server',
      description:
        'Migración completa e implementación de funcionalidades nuevas de un sistema de gestión de seguridad para empresas: control de puestos de vigilancia, objetivos, empleados y sus horas, programación y asistencia. Migrado desde Visual Fox a .NET Core 8 y Angular, con base de datos en SQL Server.',
      org: 'innovus',
    },
    {
      name: 'Aipem — Servicio Técnico',
      stack: '.NET Core 8 · Angular · SQL Server',
      description:
        'Diseño e implementación de un nuevo módulo de servicio técnico en el sistema de seguridad de Aipem, pensado para gestionar solicitudes de servicio técnico en clientes, objetivos y sucursales.',
      org: 'innovus',
    },
    {
      name: 'Silchron',
      stack: 'PHP · Angular · MySQL',
      description:
        'Mantenimiento de software de gestión de exportaciones e importaciones entre países como Chile, Argentina y Alemania.',
      org: 'innovus',
    },
    {
      name: 'Balestrini — AcVet',
      stack: 'Node.js · React · MySQL',
      description:
        'Desarrollo de sistema para la gestión de un laboratorio veterinario, con gestión de clientes, pacientes, tratamientos y resultados.',
      org: 'innovus',
    },
    {
      name: 'DDI / CSR Repuestos',
      stack: 'PHP · React · APIs · Facturación electrónica',
      description:
        'Adaptación de ecommerce a las especificaciones y necesidades particulares de 2 clientes del rubro de venta de repuestos del automotor y de camiones, gestionando conexiones con APIs externas e implementación de facturación electrónica.',
      org: 'innovus',
    },
    {
      name: 'Omini — Bipi',
      stack: 'PHP · Blade · Meta WhatsApp API',
      description:
        'Mejoras en sistema de gestión de mensajería empresarial con configuración de flujos de conversaciones y solicitudes, con conexión a la API de Meta WhatsApp.',
      org: 'innovus',
    },
    {
      name: 'IUCBC',
      stack: '.NET Framework · JavaScript · MySQL · Entity Framework',
      description:
        'Sistema de gestión y administración de docentes, alumnos y bitácoras. Desarrollo de sistema de horas docentes y facturación, con manejo de evaluaciones y calificaciones.',
      org: 'neps',
    },
    {
      name: 'Monte Albán — SEP (29 delegaciones)',
      stack: '.NET Framework · Entity Framework · JavaScript · MySQL',
      description:
        'Sistema de gestión administrativo, de turnos, de gestión de médicos y liquidaciones y de atención al paciente para el área médica del Sindicato de Empleados Públicos de la provincia de Córdoba (29 delegaciones), conectado con Apross.',
      org: 'neps',
    },
    {
      name: 'Turnero WEB — SEP (+75.000 usuarios)',
      stack: '.NET Core 8 · JavaScript · Bootstrap · MySQL',
      description:
        'Sistema para que los pacientes (+75.000 usuarios) puedan sacar sus turnos online, diseñado y programado desde cero siguiendo patrones de diseño.',
      org: 'neps',
    },
    {
      name: 'Evolt',
      stack: 'Blazor · .NET Core 8 · MySQL',
      description:
        'Sistema pensado para municipalidades, con el objetivo de dar soporte a la gestión de inventario, la organización de corralones y el reparto de tareas.',
      org: 'neps',
    },
    {
      name: '40/15 Pádel',
      stack: 'PHP · Angular · MySQL · WhatsApp Bot',
      description:
        'Sistema de gestión integral para un club de pádel: agenda de turnos, torneos, clases, profesores, costos y reservas. Incluye un bot automatizado de WhatsApp que responde a los clientes con turnos disponibles y les permite gestionar una reserva, cancelación o reprogramación sin necesidad de un humano detrás.',
      org: 'independent',
    },
    {
      name: 'Portfolio World (este sitio)',
      stack: 'React · TypeScript · Three.js · Vite',
      description:
        'Escenario 3D interactivo Low Poly con arquitectura modular, controles PC/táctiles, recorrido guiado, personalización del personaje y vista técnica alternativa del portfolio.',
      org: 'independent',
    },
  ],

  // ==========================================================================
  // VISTA PRO | Sección Educación
  // ==========================================================================
  education: [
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
  ],

  // ==========================================================================
  // VISTA PRO | Sección Stack técnico
  // ==========================================================================
  stack: [
    {
      label: 'Backend',
      items: '.NET Core 8, .NET Framework, Node.js, PHP, Laravel, Python, Entity Framework, APIs REST',
    },
    {
      label: 'Frontend',
      items: 'React, Angular, Blazor, JavaScript, TypeScript, CSS, Bootstrap, Blade',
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
  ],

  // ==========================================================================
  // VISTA 3D | Ventanas HTML de los carteles y objetos interactivos
  // ==========================================================================
  panels: {
    // Pradera central | Cartel de bienvenida (al inicio)
    'content-welcome': {
      id: 'content-welcome',
      title: 'Cartel de bienvenida',
      subtitle: `${fullName} · Full-Stack (Backend Heavy)`,
      categoryLabel: 'Introducción',
      sectorLabel: 'Pradera central',
      summary: `Bienvenido a Portfolio World. Soy ${fullName}, desarrollador Full-Stack orientado a backend de ${location}.`,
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

    // Lago (Bosquecito) | Mesa con Computadora portátil (Proyectos)
    'content-projects': {
      id: 'content-projects',
      title: 'Computadora portátil',
      subtitle: 'Proyectos destacados en producción',
      categoryLabel: 'Proyectos',
      sectorLabel: 'Lago (Bosquecito)',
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

    // Bosque (Claro Norte) | Mochila de exploración (Habilidades)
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

    // Bosque (Claro Sur) | Libro de trayectoria (Experiencia y Educación)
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
          heading: 'Ministerio de Infraestructura y Servicios Públicos · Desarrollador de software (12/2026 – Actualidad)',
          body: 'Desarrollo de software en el ámbito del Ministerio de Infraestructura y Servicios Públicos de la Provincia de Córdoba.',
        },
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

    // Lago (Muelle) | Teléfono de contacto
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
          body: `${SHARED_PROFILE.email} · ${SHARED_PROFILE.phone}`,
        },
        {
          heading: 'LinkedIn & Ubicación',
          body: `www.${SHARED_PROFILE.linkedinLabel} · ${location}.`,
        },
      ],
      stageNote: 'En la vista técnica podés hacer clic directo en los enlaces de correo y LinkedIn.',
    },

    // Montañas | Pizarra de arquitectura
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

    // Mirador | Cámara panorámica (Resumen ejecutivo)
    'content-gallery': {
      id: 'content-gallery',
      title: 'Cámara panorámica',
      subtitle: 'Mirador elevado · Resumen ejecutivo',
      categoryLabel: 'Resumen',
      sectorLabel: 'Mirador',
      summary: `Desde el punto más alto del mapa, un vistazo rápido al perfil profesional de ${fullName}.`,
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
  },

  // ==========================================================================
  // VISTA 3D | Nombre y descripción corta de cada objeto interactivo
  // ==========================================================================
  objects: {
    'obj-welcome-sign': {
      name: 'Cartel de bienvenida',
      shortDescription: 'Guía inicial del recorrido por Portfolio World',
    },
    'obj-workstation-laptop': {
      name: 'Computadora portátil',
      shortDescription: 'Proyectos destacados y demos interactivas',
    },
    'obj-explorer-backpack': {
      name: 'Mochila de exploración',
      shortDescription: 'Tecnologías, herramientas y forma de trabajo',
    },
    'obj-forest-book': {
      name: 'Libro de trayectoria',
      shortDescription: 'Experiencia profesional y formación',
    },
    'obj-dock-phone': {
      name: 'Teléfono de contacto',
      shortDescription: 'Medios de contacto directo y redes',
    },
    'obj-mountain-board': {
      name: 'Pizarra de arquitectura',
      shortDescription: 'Diseño de sistemas y decisiones técnicas',
    },
    'obj-mirador-camera': {
      name: 'Cámara panorámica',
      shortDescription: 'Vista general y galería del portfolio',
    },
  },
};
