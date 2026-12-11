/**
 * ============================================================================
 * PUNTO DE ACCESO AL CONTENIDO DEL PORTFOLIO (ES / EN)
 * ============================================================================
 * - Textos en español:  `profileData.es.ts`
 * - Textos en inglés:   `profileData.en.ts`
 * - Datos no traducibles (contacto, nombre, ubicación): `profileShared.ts`
 * - Textos de la interfaz (menús, HUD, errores): `src/i18n/messages.ts`
 *
 * Los componentes deben usar `usePortfolioContent()` o `getPortfolioContent(lang)`,
 * nunca importar los archivos de idioma directamente.
 */
import { useLanguageStore, type Language } from '../i18n/languageStore';
import { PROFILE_EN } from './profileData.en';
import { PROFILE_ES } from './profileData.es';
import type { InteractiveObjectText, PortfolioContent } from './profileTypes';

export type {
  InteractiveObjectText,
  PortfolioContent,
  WorldPanelContent,
  WorldPanelSection,
} from './profileTypes';

export const PORTFOLIO_CONTENT: Readonly<Record<Language, PortfolioContent>> = {
  es: PROFILE_ES,
  en: PROFILE_EN,
};

export function getPortfolioContent(language: Language): PortfolioContent {
  return PORTFOLIO_CONTENT[language];
}

export function getObjectText(objectId: string, language: Language): InteractiveObjectText | null {
  return PORTFOLIO_CONTENT[language].objects[objectId] ?? null;
}

/** Contenido del portfolio en el idioma activo. Se re-renderiza al cambiar de idioma. */
export function usePortfolioContent(): PortfolioContent {
  const language = useLanguageStore((s) => s.language);
  return PORTFOLIO_CONTENT[language];
}
