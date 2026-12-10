import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { CHARACTER_CONFIG } from '../config/gameConfig';
import { applyRuntimeTransform, type PlayerRuntime } from './avatarRuntime';

interface EmergencyAvatarProps {
  runtime: PlayerRuntime;
}

/**
 * Solución de emergencia: solo se muestra si el GLB no carga.
 * No es el personaje final. Mantiene el movimiento y la cámara funcionando.
 */
export function EmergencyAvatar({ runtime }: EmergencyAvatarProps) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (group) applyRuntimeTransform(group, runtime, CHARACTER_CONFIG.yawOffset);
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.3, 0.9, 4, 8]} />
        <meshStandardMaterial color="#e0643b" flatShading />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshStandardMaterial color="#f2c7a5" flatShading />
      </mesh>
    </group>
  );
}
