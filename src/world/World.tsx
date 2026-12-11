import { Suspense } from 'react';
import { Bridges } from './Bridges';
import { Cats } from './Cats';
import { Decoration } from './Decoration';
import { Mirador } from './Mirador';
import { Mountains } from './Mountains';
import { Paths } from './Paths';
import { Rocks } from './Rocks';
import { SkyLife } from './SkyLife';
import { TerrainMesh } from './TerrainMesh';
import { TourSignpost } from './TourSignpost';
import { Trees } from './Trees';
import { Vegetation } from './Vegetation';
import { Water } from './Water';

/**
 * Mundo natural Low Poly de Portfolio World (100 × 100 unidades, 5 sectores conectados).
 * Compone módulos independientes; sin lógica de juego ni estado mutable.
 */
export function World() {
  return (
    <group name="portfolio-world">
      <TerrainMesh />
      {/* Plano lejano bajo el terreno para evitar ver el vacío en el horizonte. */}
      <mesh rotation-x={-Math.PI / 2} position-y={-2.4}>
        <planeGeometry args={[700, 700]} />
        <meshStandardMaterial color="#4b8d45" roughness={0.95} />
      </mesh>
      <Paths />
      <Water />
      <Mountains />
      <Bridges />
      <Mirador />
      <SkyLife />
      <Cats />
      <TourSignpost />
      <Suspense fallback={null}>
        <Trees />
        <Vegetation />
        <Rocks />
        <Decoration />
      </Suspense>
    </group>
  );
}
