import { useMemo } from 'react';
import { InstancedGlb } from './InstancedGlb';
import { TREE_INSTANCES, groupByVariant } from './worldLayout';

/**
 * Árboles del mundo agrupados por variedad (robles, pinos, árboles otoñales)
 * mediante InstancedMesh sobre los modelos CC0 de Kenney Nature Kit.
 */
export function Trees() {
  const groups = useMemo(() => groupByVariant(TREE_INSTANCES), []);

  return (
    <group name="trees">
      {groups.map(([variant, instances]) => (
        <InstancedGlb
          key={variant}
          modelName={variant}
          instances={instances}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
