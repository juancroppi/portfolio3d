import { useEffect, useMemo } from 'react';
import { buildTerrainGeometry } from './terrainGeometry';

/** Terreno Low Poly con caras planas y colores por bioma y senderos. */
export function TerrainMesh() {
  const geometry = useMemo(() => buildTerrainGeometry(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={0.95} metalness={0.0} />
    </mesh>
  );
}
