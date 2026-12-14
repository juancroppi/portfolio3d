import { describe, expect, it } from 'vitest';
import { PORTFOLIO_CONTENT, getObjectText } from '../data/profileData';
import { INTERACTIVE_OBJECTS, SECTOR_LABEL_KEYS } from '../interactions/interactionRegistry';
import { LANGUAGE_OPTIONS } from './languageStore';
import { CAT_PHRASES, MESSAGES, formatMessage, type MessageKey } from './messages';

describe('mensajes de interfaz', () => {
  it('ambos idiomas tienen todas las claves con texto no vacío', () => {
    const esKeys = Object.keys(MESSAGES.es) as MessageKey[];
    for (const key of esKeys) {
      expect(MESSAGES.en[key], `falta traducción EN para ${key}`).toBeTruthy();
      expect(MESSAGES.es[key], `texto ES vacío para ${key}`).toBeTruthy();
    }
    expect(Object.keys(MESSAGES.en).sort()).toEqual(esKeys.slice().sort());
  });

  it('las etiquetas de sector existen en ambos idiomas', () => {
    for (const key of Object.values(SECTOR_LABEL_KEYS)) {
      expect(MESSAGES.es[key]).toBeTruthy();
      expect(MESSAGES.en[key]).toBeTruthy();
    }
  });

  it('los globos de los gatitos tienen la misma cantidad de frases en ambos idiomas', () => {
    expect(CAT_PHRASES.en.length).toBe(CAT_PHRASES.es.length);
  });

  it('formatMessage reemplaza variables y deja intactas las que no se pasan', () => {
    expect(formatMessage('Hola {name}', { name: 'Juan' })).toBe('Hola Juan');
    expect(formatMessage('Errores ({count})', { count: 3 })).toBe('Errores (3)');
    expect(formatMessage('Sin variables')).toBe('Sin variables');
    expect(formatMessage('Falta {x}', {})).toBe('Falta {x}');
  });

  it('hay exactamente dos idiomas seleccionables', () => {
    expect(LANGUAGE_OPTIONS.map((o) => o.id)).toEqual(['es', 'en']);
  });
});

describe('contenido del portfolio por idioma', () => {
  const es = PORTFOLIO_CONTENT.es;
  const en = PORTFOLIO_CONTENT.en;

  it('ambos idiomas tienen las mismas ventanas 3D y las mismas secciones de la Vista Pro', () => {
    expect(Object.keys(en.panels).sort()).toEqual(Object.keys(es.panels).sort());
    expect(en.experience.length).toBe(es.experience.length);
    expect(en.projects.length).toBe(es.projects.length);
    expect(en.education.length).toBe(es.education.length);
    expect(en.stack.length).toBe(es.stack.length);
  });

  it('cada proyecto tiene el mismo org en ambos idiomas', () => {
    expect(en.projects.map((p) => p.org)).toEqual(es.projects.map((p) => p.org));
  });

  it('cada ventana 3D tiene la misma cantidad de secciones en ambos idiomas', () => {
    for (const id of Object.keys(es.panels)) {
      expect(en.panels[id].sections.length, `secciones de ${id}`).toBe(es.panels[id].sections.length);
      expect(en.panels[id].title.length).toBeGreaterThan(0);
    }
  });

  it('cada objeto interactivo tiene nombre y descripción en ambos idiomas', () => {
    for (const obj of INTERACTIVE_OBJECTS) {
      expect(getObjectText(obj.id, 'es')?.name, `ES ${obj.id}`).toBeTruthy();
      expect(getObjectText(obj.id, 'en')?.name, `EN ${obj.id}`).toBeTruthy();
      expect(getObjectText(obj.id, 'en')?.shortDescription, `EN desc ${obj.id}`).toBeTruthy();
      expect(en.panels[obj.contentId]).toBeDefined();
    }
  });
});
