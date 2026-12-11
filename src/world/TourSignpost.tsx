import { useMemo } from 'react';
import { terrainHeightAt } from './terrain';

const SIGNPOST_POS = { x: -3.2, z: 8.6 };

/**
 * Poste indicador Low Poly de madera en el cruce central de la pradera.
 * Sus 4 flechas apuntan visualmente hacia Bosque (-X), Lago (+X/-Z), Montañas (+X/+Z) y Mirador (+Z).
 */
export function TourSignpost() {
  const groundY = useMemo(
    () => terrainHeightAt(SIGNPOST_POS.x, SIGNPOST_POS.z),
    [],
  );

  return (
    <group name="tour-signpost" position={[SIGNPOST_POS.x, groundY, SIGNPOST_POS.z]}>
      {/* Poste principal */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.095, 2.3, 6]} />
        <meshStandardMaterial color="#6b4423" roughness={0.95} flatShading />
      </mesh>

      {/* Base de piedritas */}
      <mesh position={[0, 0.08, 0]}>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#8a8f96" roughness={0.95} flatShading />
      </mesh>

      {/* Flecha 1: Bosque (-X) */}
      <group position={[0, 1.98, 0]} rotation-y={Math.PI}>
        <mesh position={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.76, 0.17, 0.05]} />
          <meshStandardMaterial color="#a67543" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.82, 0, 0]} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.12, 0.18, 4]} />
          <meshStandardMaterial color="#a67543" roughness={0.9} flatShading />
        </mesh>
      </group>

      {/* Flecha 2: Mirador (+Z) */}
      <group position={[0, 1.74, 0]} rotation-y={-Math.PI / 2}>
        <mesh position={[0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 0.16, 0.05]} />
          <meshStandardMaterial color="#b5834d" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.78, 0, 0]} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.115, 0.18, 4]} />
          <meshStandardMaterial color="#b5834d" roughness={0.9} flatShading />
        </mesh>
      </group>

      {/* Flecha 3: Montañas (+X, +Z) */}
      <group position={[0, 1.5, 0]} rotation-y={-0.65}>
        <mesh position={[0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 0.16, 0.05]} />
          <meshStandardMaterial color="#9a6b3d" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.78, 0, 0]} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.115, 0.18, 4]} />
          <meshStandardMaterial color="#9a6b3d" roughness={0.9} flatShading />
        </mesh>
      </group>

      {/* Flecha 4: Lago (+X, -Z) */}
      <group position={[0, 1.26, 0]} rotation-y={0.75}>
        <mesh position={[0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.7, 0.16, 0.05]} />
          <meshStandardMaterial color="#8c5f36" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.76, 0, 0]} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.115, 0.18, 4]} />
          <meshStandardMaterial color="#8c5f36" roughness={0.9} flatShading />
        </mesh>
      </group>
    </group>
  );
}
