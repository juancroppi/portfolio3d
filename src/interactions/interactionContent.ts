import { getPortfolioContent, type WorldPanelContent } from '../data/profileData';
import type { Language } from '../i18n/languageStore';

/**
 * Contenidos desacoplados para las ventanas de interacción del mundo 3D.
 * Los textos viven en `src/data/profileData.es.ts` y `profileData.en.ts`.
 */
export type InteractionContentDef = WorldPanelContent;

export function getInteractionContent(contentId: string, language: Language): InteractionContentDef | null {
  return getPortfolioContent(language).panels[contentId] ?? null;
}
