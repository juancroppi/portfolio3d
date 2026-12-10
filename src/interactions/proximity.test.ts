import { beforeEach, describe, expect, it } from 'vitest';
import { WORLD_CONFIG } from '../config/gameConfig';
import { useInteractionStore } from '../state/interactionStore';
import { getInteractionContent } from './interactionContent';
import { INTERACTIVE_OBJECTS, type InteractiveObjectDef } from './interactionRegistry';
import { selectNearestInteractable } from './proximity';

describe('registro de objetos interactivos y contenidos', () => {
  it('todos los objetos tienen ID único, contenido válido y están distribuidos por los 5 sectores', () => {
    const ids = new Set(INTERACTIVE_OBJECTS.map((o) => o.id));
    expect(ids.size).toBe(INTERACTIVE_OBJECTS.length);

    const sectors = new Set(INTERACTIVE_OBJECTS.map((o) => o.sector));
    expect(sectors.size).toBe(5);

    for (const obj of INTERACTIVE_OBJECTS) {
      expect(Math.abs(obj.position.x)).toBeLessThan(WORLD_CONFIG.halfSize);
      expect(Math.abs(obj.position.z)).toBeLessThan(WORLD_CONFIG.halfSize);
      expect(obj.interactionRange).toBeGreaterThan(1.5);
      const content = getInteractionContent(obj.contentId);
      expect(content).not.toBeNull();
      expect(content?.title.length).toBeGreaterThan(0);
    }
  });
});

describe('selectNearestInteractable (proximidad y mirada)', () => {
  const objA: InteractiveObjectDef = {
    id: 'a',
    name: 'Objeto A',
    category: 'intro',
    shortDescription: 'A',
    sector: 'pradera',
    position: { x: 0, z: 3 },
    rotationY: 0,
    interactionRange: 3.5,
    markerHeight: 2,
    modelType: 'signpost',
    action: { type: 'openModal', contentId: 'content-welcome' },
    contentId: 'content-welcome',
  };

  const objB: InteractiveObjectDef = {
    ...objA,
    id: 'b',
    name: 'Objeto B',
    position: { x: 3, z: 0 },
  };

  it('devuelve null cuando no hay objetos dentro del rango', () => {
    expect(selectNearestInteractable(50, 50, 0, [objA, objB])).toBeNull();
  });

  it('selecciona el objeto en rango cuando el personaje mira hacia él', () => {
    // yaw = 0 mira hacia +Z, donde está objA a 3 u (< 3.5)
    expect(selectNearestInteractable(0, 0, 0, [objA])?.id).toBe('a');
    // yaw = π mira hacia -Z (de espaldas a objA a distancia media 3.1 u > VERY_CLOSE_DISTANCE)
    expect(selectNearestInteractable(0, -0.1, Math.PI, [objA])).toBeNull();
  });

  it('cuando está muy cerca (< 2.8 u), detecta el objeto aunque no esté exactamente enfrente', () => {
    expect(selectNearestInteractable(0, 1.0, Math.PI, [objA])?.id).toBe('a');
  });

  it('si hay varios objetos a igual distancia, prioriza aquel hacia el que se mira', () => {
    // Desde (0, 0), objA está en +Z (yaw 0) y objB en +X (yaw π/2)
    expect(selectNearestInteractable(0, 0, 0, [objA, objB])?.id).toBe('a');
    expect(selectNearestInteractable(0, 0, Math.PI / 2, [objA, objB])?.id).toBe('b');
  });
});

describe('useInteractionStore (activación y cierre de ventanas)', () => {
  beforeEach(() => {
    useInteractionStore.setState({ activeObjectId: null, openContentId: null });
  });

  it('activar un objeto abre su contenido y closeModal lo cierra', () => {
    const first = INTERACTIVE_OBJECTS[0];
    useInteractionStore.getState().setActiveObject(first.id);
    useInteractionStore.getState().activateCurrent();
    expect(useInteractionStore.getState().openContentId).toBe(first.contentId);

    useInteractionStore.getState().closeModal();
    expect(useInteractionStore.getState().openContentId).toBeNull();
  });

  it('openContentById permite abrir cualquier panel directamente (base para navegación rápida)', () => {
    useInteractionStore.getState().openContentById('content-gallery');
    expect(useInteractionStore.getState().openContentId).toBe('content-gallery');
  });
});
