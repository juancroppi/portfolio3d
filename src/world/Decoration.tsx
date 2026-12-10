import { useMemo } from 'react';
import { InstancedGlb } from './InstancedGlb';
import { LANDMARK_CONFIG } from './mapConfig';
import { STRUCTURE_MATERIALS } from './palette';
import { terrainHeightAt } from './terrain';
import { DECOR_INSTANCES, groupByVariant } from './worldLayout';

/**
 * Elementos decorativos e hitos visuales:
 * - Obelisco central con pedestal de piedra (punto de referencia visual en la Pradera).
 * - Columnas, fogata con brasas, troncos caídos, tocones y setas del bosque.
 */
export function Decoration() {
  const groups = useMemo(() => groupByVariant(DECOR_INSTANCES), []);
  const obeliskGroundY = useMemo(
    () => terrainHeightAt(LANDMARK_CONFIG.x, LANDMARK_CONFIG.z),
    [],
  );
  const campfireGroundY = useMemo(() => terrainHeightAt(-29.8, 7.2), []);

  return (
    <group name="decoration">
      {/* Pedestal escalonado bajo el Obelisco central */}
      <group position={[LANDMARK_CONFIG.x, obeliskGroundY, LANDMARK_CONFIG.z]}>
        <mesh position-y={0.1} material={STRUCTURE_MATERIALS.stonePlinth} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.65, 0.24, 8]} />
        </mesh>
        <mesh position-y={0.28} material={STRUCTURE_MATERIALS.stonePlinth} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.2, 0.18, 8]} />
        </mesh>
      </group>

      {/* Brasas cálidas dentro de la fogata del Claro Norte del Bosque */}
      <mesh position={[-29.8, campfireGroundY + 0.08, 7.2]} material={STRUCTURE_MATERIALS.ember}>
        <dodecahedronGeometry args={[0.24, 0]} />
      </mesh>

      {/* Modelos decorativos instanciados (Kenney Nature Kit CC0) */}
      {groups.map(([variant, instances]) => (
        <InstancedGlb
          key={variant}
          modelName={variant}
          instances={instances}
          castShadow={variant === 'statue_obelisk' || variant === 'statue_column'}
          receiveShadow
        />
      ))}
    </group>
  );
}
