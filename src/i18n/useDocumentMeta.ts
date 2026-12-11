import { useEffect } from 'react';
import { LANGUAGE_OPTIONS, useLanguageStore } from './languageStore';
import { MESSAGES } from './messages';

/**
 * Sincroniza el idioma del documento y los metadatos (título, descripción, Open Graph y Twitter)
 * con el idioma activo. Las etiquetas base ya existen en `index.html` para rastreadores que no
 * ejecutan JavaScript (WhatsApp, LinkedIn, etc.); este hook solo las actualiza.
 */
export function useDocumentMeta(): void {
  const language = useLanguageStore((s) => s.language);

  useEffect(() => {
    const dict = MESSAGES[language];
    const title = dict['seo.title'];
    const description = dict['seo.description'];
    const alt = dict['seo.ogAlt'];
    const currentLocale = LANGUAGE_OPTIONS.find((o) => o.id === language)?.ogLocale ?? 'es_AR';
    const alternateLocale = LANGUAGE_OPTIONS.find((o) => o.id !== language)?.ogLocale ?? 'en_US';

    document.documentElement.lang = language;
    document.title = title;

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image:alt', alt);
    setMeta('property', 'og:locale', currentLocale);
    setMeta('property', 'og:locale:alternate', alternateLocale);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image:alt', alt);
  }, [language]);
}

function setMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}
