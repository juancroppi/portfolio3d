import { useCallback } from 'react';
import { useLanguageStore, type Language } from './languageStore';
import { formatMessage, MESSAGES, type MessageKey } from './messages';

/**
 * Hook de traducción para componentes React. Se re-renderiza al cambiar de idioma.
 */
export function useI18n() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) =>
      formatMessage(MESSAGES[language][key], vars),
    [language],
  );

  return { language, setLanguage, t };
}

/**
 * Traducción puntual fuera de React (stores, errores de diagnóstico, hooks globales).
 * No se actualiza sola: se evalúa en el momento de la llamada.
 */
export function translateNow(key: MessageKey, vars?: Record<string, string | number>, language?: Language): string {
  const lang = language ?? useLanguageStore.getState().language;
  return formatMessage(MESSAGES[lang][key], vars);
}
