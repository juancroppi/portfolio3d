import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, type Group, MeshStandardMaterial } from 'three';
import { useInteractionStore } from '../state/interactionStore';
import { heightAt } from '../world/terrain';
import { InteractiveObjectModel } from './InteractiveObjectModel';
import { getNextTourObject, type InteractiveObjectDef } from './interactionRegistry';

const MARKER_IDLE = new MeshStandardMaterial({
  color: new Color('#ffe44d'),
  emissive: new Color('#ffb703'),
  emissiveIntensity: 0.7,
  roughness: 0.3,
  flatShading: true,
});

const MARKER_NEXT = new MeshStandardMaterial({
  color: new Color('#fff380'),
  emissive: new Color('#ff9f1c'),
  emissiveIntensity: 1.15,
  roughness: 0.2,
  flatShading: true,
});

const MARKER_VISITED = new MeshStandardMaterial({
  color: new Color('#7dd3fc'),
  emissive: new Color('#0284c7'),
  emissiveIntensity: 0.35,
  roughness: 0.45,
  flatShading: true,
});

const MARKER_ACTIVE = new MeshStandardMaterial({
  color: new Color('#6effbe'),
  emissive: new Color('#1fd986'),
  emissiveIntensity: 0.95,
  roughness: 0.25,
  flatShading: true,
});

interface InteractiveObjectProps {
  def: InteractiveObjectDef;
}

/**
 * Representación 3D de un objeto interactivo en el mundo.
 * Diferencia visualmente el marcador flotante según estado:
 * - En rango: verde brillante
 * - Próxima parada sugerida del recorrido: dorado intenso con pulso más marcado
 * - Pendiente: dorado normal
 * - Ya visitado: celeste apagado y más compacto
 */
export function InteractiveObject({ def }: InteractiveObjectProps) {
  const isActive = useInteractionStore((s) => s.activeObjectId === def.id);
  const visitedObjectIds = useInteractionStore((s) => s.visitedObjectIds);
  const markerRef = useRef<Group>(null);

  const isVisited = visitedObjectIds.includes(def.id);
  const isNextRecommended = getNextTourObject(visitedObjectIds)?.id === def.id;

  const groundY = useMemo(
    () => heightAt(def.position.x, def.position.z),
    [def.position.x, def.position.z],
  );

  useFrame(({ clock }) => {
    const marker = markerRef.current;
    if (!marker) return;
    const t = clock.elapsedTime;
    const bobAmp = isNextRecommended ? 0.16 : isVisited ? 0.06 : 0.12;
    marker.position.y = def.markerHeight + 0.14 + Math.sin(t * 2.6 + def.position.x) * bobAmp;
    marker.rotation.y = t * (isActive ? 2.4 : isNextRecommended ? 1.8 : isVisited ? 0.7 : 1.2);

    const baseScale = isActive ? 1.25 : isNextRecommended ? 1.16 : isVisited ? 0.72 : 1.0;
    const pulseAmp = isActive ? 0.08 : isNextRecommended ? 0.09 : isVisited ? 0.02 : 0.05;
    marker.scale.setScalar(baseScale + Math.sin(t * (isNextRecommended ? 4.2 : 2.6)) * pulseAmp);
  });

  const markerMaterial = isActive
    ? MARKER_ACTIVE
    : isNextRecommended
      ? MARKER_NEXT
      : isVisited
        ? MARKER_VISITED
        : MARKER_IDLE;

  return (
    <group
      name={def.id}
      position={[def.position.x, groundY, def.position.z]}
      rotation-y={def.rotationY}
    >
      <InteractiveObjectModel modelType={def.modelType} />

      <group ref={markerRef} position-y={def.markerHeight + 0.14}>
        <mesh material={markerMaterial}>
          <octahedronGeometry args={[0.24, 0]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} material={markerMaterial}>
          <torusGeometry args={[0.34, 0.032, 6, 18]} />
        </mesh>
      </group>
    </group>
  );
}
