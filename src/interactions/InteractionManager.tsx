import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { PlayerRuntime } from '../character/avatarRuntime';
import { liveNavPose, useInteractionStore } from '../state/interactionStore';
import { InteractiveObject } from './InteractiveObject';
import { INTERACTIVE_OBJECTS } from './interactionRegistry';
import { selectNearestInteractable } from './proximity';

/** Intervalo entre chequeos de proximidad (s). ~12 Hz es inmediato y evita trabajo cada cuadro. */
const PROXIMITY_CHECK_INTERVAL = 0.08;

interface InteractionManagerProps {
  runtime: PlayerRuntime;
}

/**
 * Orquesta los objetos interactivos del mundo y la detección de proximidad.
 * Solo escribe en el store cuando cambia el objeto seleccionado (cero renders innecesarios).
 */
export function InteractionManager({ runtime }: InteractionManagerProps) {
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    liveNavPose.x = runtime.x;
    liveNavPose.z = runtime.z;
    liveNavPose.cameraYaw = runtime.cameraYaw;

    elapsedRef.current += delta;
    if (elapsedRef.current < PROXIMITY_CHECK_INTERVAL) return;
    elapsedRef.current = 0;

    const store = useInteractionStore.getState();
    if (store.openContentId !== null) return;

    const nearest = selectNearestInteractable(
      runtime.x,
      runtime.z,
      runtime.cameraYaw,
      INTERACTIVE_OBJECTS,
    );
    store.setActiveObject(nearest ? nearest.id : null);
  });

  return (
    <group name="interactive-objects">
      {INTERACTIVE_OBJECTS.map((def) => (
        <InteractiveObject key={def.id} def={def} />
      ))}
    </group>
  );
}
