import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, type Group, MeshStandardMaterial } from 'three';
import { useInteractionStore } from '../state/interactionStore';
import { heightAt } from '../world/terrain';
import { InteractiveObjectModel } from './InteractiveObjectModel';
import type { InteractiveObjectDef } from './interactionRegistry';

const MARKER_IDLE = new MeshStandardMaterial({
  color: new Color('#ffe44d'),
  emissive: new Color('#ffb703'),
  emissiveIntensity: 0.75,
  roughness: 0.3,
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
 * Coloca el modelo sobre la altura exacta del terreno/estructura y muestra un
 * marcador flotante llamativo (diamante + aro giratorio) que cambia a verde al entrar en rango.
 */
export function InteractiveObject({ def }: InteractiveObjectProps) {
  const isActive = useInteractionStore((s) => s.activeObjectId === def.id);
  const markerRef = useRef<Group>(null);

  const groundY = useMemo(
    () => heightAt(def.position.x, def.position.z),
    [def.position.x, def.position.z],
  );

  useFrame(({ clock }) => {
    const marker = markerRef.current;
    if (!marker) return;
    const t = clock.elapsedTime;
    marker.position.y = def.markerHeight + 0.14 + Math.sin(t * 2.6 + def.position.x) * 0.12;
    marker.rotation.y = t * (isActive ? 2.4 : 1.2);
    const pulse = isActive ? 1.25 + Math.sin(t * 5) * 0.08 : 1.0 + Math.sin(t * 2.6) * 0.05;
    marker.scale.setScalar(pulse);
  });

  const markerMaterial = isActive ? MARKER_ACTIVE : MARKER_IDLE;

  return (
    <group
      name={def.id}
      position={[def.position.x, groundY, def.position.z]}
      rotation-y={def.rotationY}
    >
      <InteractiveObjectModel modelType={def.modelType} />

      {/* Marcador flotante llamativo: diamante dorado + aro orbital (pasa a verde en rango) */}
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
