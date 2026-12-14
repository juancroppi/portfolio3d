/**
 * Forma del contenido del portfolio. Cada idioma (`profileData.es.ts`, `profileData.en.ts`)
 * debe cumplir este contrato completo.
 */

export interface WorldPanelSection {
  heading: string;
  body: string;
}

/** Contenido de una ventana HTML de un objeto interactivo del mundo 3D. */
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

/** Nombre y descripción corta de un objeto interactivo (carteles, marcadores y prompt). */
export interface InteractiveObjectText {
  name: string;
  shortDescription: string;
}

export interface PortfolioContent {
  info: {
    brandHandle: string;
    fullName: string;
    role: string;
    bio: string;
    metaLine: string;
    location: string;
  };
  contact: {
    intro: string;
    email: string;
    phone: string;
    linkedinLabel: string;
    linkedinUrl: string;
  };
  experience: readonly {
    period: string;
    role: string;
    company: string;
    summary: string;
    stack: string;
  }[];
  projects: readonly {
    name: string;
    stack: string;
    description: string;
    /** Lugar / origen del desarrollo para agrupar en la vista Pro. */
    org: 'innovus' | 'neps' | 'independent';
  }[];
  education: readonly {
    period: string;
    degree: string;
    institution: string;
  }[];
  stack: readonly {
    label: string;
    items: string;
  }[];
  /** Ventanas HTML de la vista 3D, indexadas por contentId. */
  panels: Readonly<Record<string, WorldPanelContent>>;
  /** Textos de los objetos interactivos, indexados por id de objeto. */
  objects: Readonly<Record<string, InteractiveObjectText>>;
}
