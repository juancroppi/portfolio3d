/**
 * Contenidos desacoplados para las ventanas de interacción.
 *
 * En la Etapa 003 estos paneles son de prueba con estructura real.
 * En la Etapa 004 se podrá reemplazar o ampliar este catálogo sin tocar el núcleo
 * de proximidad, acciones ni componentes de interfaz.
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
    subtitle: 'Punto de inicio · Portfolio World',
    categoryLabel: 'Introducción',
    sectorLabel: 'Pradera central',
    summary:
      'Bienvenido a Portfolio World. Este espacio reúne información profesional distribuida a lo largo de cinco sectores naturales.',
    sections: [
      {
        heading: 'Cómo explorar',
        body: 'Recorré los senderos de la Pradera, el Bosque, el Lago, las Montañas y el Mirador. Al acercarte a un objeto interactivo aparecerá un aviso en pantalla para abrir su panel.',
      },
      {
        heading: 'Próxima etapa',
        body: 'En la Etapa 004 aquí se incorporará la presentación profesional definitiva y un menú de navegación rápida para saltar directamente a cada sección.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },

  'content-projects': {
    id: 'content-projects',
    title: 'Computadora portátil',
    subtitle: 'Espacio de trabajo · Proyectos destacados',
    categoryLabel: 'Proyectos',
    sectorLabel: 'Pradera central',
    summary:
      'Estación de trabajo destinada a presentar los proyectos principales de desarrollo de software, demos y repositorios.',
    sections: [
      {
        heading: 'Proyectos interactivos y web',
        body: 'Aquí se listarán los casos de estudio con arquitectura, tecnologías utilizadas, capturas y enlaces a código y demos en vivo.',
      },
      {
        heading: 'Experimentación técnica',
        body: 'Espacio reservado para prototipos, herramientas y proyectos personales destacados.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },

  'content-skills': {
    id: 'content-skills',
    title: 'Mochila de exploración',
    subtitle: 'Campamento del bosque · Stack y herramientas',
    categoryLabel: 'Habilidades',
    sectorLabel: 'Bosque (Claro Norte)',
    summary:
      'Equipamiento del explorador reservado para mostrar lenguajes, frameworks, herramientas de ingeniería y metodologías de trabajo.',
    sections: [
      {
        heading: 'Tecnologías principales',
        body: 'Espacio preparado para organizar habilidades por áreas: frontend, backend, arquitectura, gráficos 3D y testing.',
      },
      {
        heading: 'Forma de trabajo',
        body: 'Espacio reservado para buenas prácticas, calidad de código y flujos colaborativos.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },

  'content-about': {
    id: 'content-about',
    title: 'Libro de trayectoria',
    subtitle: 'Rincón tranquilo del bosque · Sobre mí y experiencia',
    categoryLabel: 'Trayectoria',
    sectorLabel: 'Bosque (Claro Sur)',
    summary:
      'Cuaderno de viaje destinado a contar la historia profesional, formación académica y experiencia laboral.',
    sections: [
      {
        heading: 'Experiencia profesional',
        body: 'Línea de tiempo con roles, responsabilidades e impacto en equipos de ingeniería.',
      },
      {
        heading: 'Formación y aprendizaje continuo',
        body: 'Estudios, certificaciones y áreas de interés técnico.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },

  'content-contact': {
    id: 'content-contact',
    title: 'Teléfono de contacto',
    subtitle: 'Muelle del lago · Canales de comunicación',
    categoryLabel: 'Contacto',
    sectorLabel: 'Lago (Muelle)',
    summary:
      'Punto tranquilo sobre el lago reservado para los medios de contacto directo, redes profesionales y descarga de CV.',
    sections: [
      {
        heading: 'Canales directos',
        body: 'Aquí se incorporarán correo electrónico, GitHub, LinkedIn y opciones rápidas para iniciar una conversación.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },

  'content-architecture': {
    id: 'content-architecture',
    title: 'Pizarra de arquitectura',
    subtitle: 'Punto panorámico · Diseño de sistemas y logros',
    categoryLabel: 'Arquitectura',
    sectorLabel: 'Montañas',
    summary:
      'Pizarra al aire libre reservada para explicar decisiones técnicas, diseño de sistemas y logros relevantes.',
    sections: [
      {
        heading: 'Cómo está construido este portfolio',
        body: 'Espacio preparado para detallar la arquitectura modular 3D, optimizaciones de rendimiento y decisiones de ingeniería.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },

  'content-gallery': {
    id: 'content-gallery',
    title: 'Cámara panorámica',
    subtitle: 'Mirador elevado · Vista general y galería',
    categoryLabel: 'Galería',
    sectorLabel: 'Mirador',
    summary:
      'Ubicada en el punto más alto del recorrido, esta cámara estará dedicada a capturas, intereses creativos y una vista resumida del portfolio.',
    sections: [
      {
        heading: 'Perspectiva general',
        body: 'Espacio reservado para destacar intereses, visuales de proyectos y resumen ejecutivo.',
      },
    ],
    stageNote: 'Panel de prueba (Etapa 003). El contenido definitivo se incorporará en la Etapa 004.',
  },
};

export function getInteractionContent(contentId: string): InteractionContentDef | null {
  return INTERACTION_CONTENTS[contentId] ?? null;
}
