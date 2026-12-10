import { useMemo } from 'react';
import { InstancedGlb } from './InstancedGlb';
import { ROCK_INSTANCES, groupByVariant } from './worldLayout';

/**
 * Rocas y piedras naturales distribuidas en orillas del lago, montañas, bosque y pradera.
 */
export function Rocks() {
  const groups = useMemo(() => groupByVariant(ROCK_INSTANCES), []);

  return (
    <group name="rocks">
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
