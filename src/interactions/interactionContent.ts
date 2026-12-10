import {
  WORLD_3D_PANELS,
  type WorldPanelContent,
  type WorldPanelSection,
} from '../data/profileData';

/**
 * Contenidos desacoplados para las ventanas de interacción del mundo 3D.
 * Todos los textos se editan desde `src/data/profileData.ts`.
 */
export type InteractionContentSection = WorldPanelSection;
export type InteractionContentDef = WorldPanelContent;

export const INTERACTION_CONTENTS: Readonly<Record<string, InteractionContentDef>> =
  WORLD_3D_PANELS;

export function getInteractionContent(contentId: string): InteractionContentDef | null {
  return INTERACTION_CONTENTS[contentId] ?? null;
}
