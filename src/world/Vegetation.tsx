import { useMemo } from 'react';
import { InstancedGlb } from './InstancedGlb';
import { BUSH_INSTANCES, FLOWER_INSTANCES, GRASS_INSTANCES, groupByVariant } from './worldLayout';

/**
 * Vegetación baja del mundo: arbustos, flores de colores y mechones de pasto.
 * Todos instanciados por variante para mantener el número de draw calls mínimo.
 */
export function Vegetation() {
  const bushGroups = useMemo(() => groupByVariant(BUSH_INSTANCES), []);
  const flowerGroups = useMemo(() => groupByVariant(FLOWER_INSTANCES), []);
  const grassGroups = useMemo(() => groupByVariant(GRASS_INSTANCES), []);

  return (
    <group name="vegetation">
      {bushGroups.map(([variant, instances]) => (
        <InstancedGlb key={variant} modelName={variant} instances={instances} castShadow receiveShadow />
      ))}
      {flowerGroups.map(([variant, instances]) => (
        <InstancedGlb key={variant} modelName={variant} instances={instances} receiveShadow />
      ))}
      {grassGroups.map(([variant, instances]) => (
        <InstancedGlb key={variant} modelName={variant} instances={instances} receiveShadow />
      ))}
    </group>
  );
}
