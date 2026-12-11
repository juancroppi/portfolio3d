import { create } from 'zustand';

export type Language = 'es' | 'en';

/** Opciones del selector de idioma. El nombre se muestra siempre en su propio idioma. */
export const LANGUAGE_OPTIONS: readonly { id: Language; label: string; ogLocale: string }[] = [
  { id: 'es', label: 'Español', ogLocale: 'es_AR' },
  { id: 'en', label: 'English', ogLocale: 'en_US' },
];

const STORAGE_KEY = 'portfolio-world.language';

function isLanguage(value: unknown): value is Language {
  return value === 'es' || value === 'en';
}

/**
 * Idioma inicial: el guardado por el usuario o, si no hay, el del navegador.
 * Español si el navegador está en español; inglés para cualquier otro idioma.
 */
function loadInitialLanguage(): Language {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isLanguage(saved)) return saved;
    }
  } catch {
    // Modo privado o almacenamiento bloqueado: se usa el idioma del navegador.
  }
  const browserLanguage = typeof navigator !== 'undefined' ? navigator.language : 'es';
  return browserLanguage.toLowerCase().startsWith('es') ? 'es' : 'en';
}

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageState>()((set) => ({
  language: loadInitialLanguage(),
  setLanguage: (language) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, language);
      }
    } catch {
      // Ignora errores de almacenamiento (modo privado / cuotas).
    }
    set({ language });
  },
}));
