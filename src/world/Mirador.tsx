import { useMemo } from 'react';
import { MIRADOR_CONFIG } from './mapConfig';
import { STRUCTURE_MATERIALS } from './palette';

/**
 * Plataforma elevada del Mirador con vista panorámica sobre la Pradera, el Bosque,
 * el Lago y las Montañas.
 *
 * Incluye tablones de madera, pilotes anclados a la colina y barandas en los bordes
 * norte y sur (dejando accesos abiertos por el oeste y el este para ambos senderos).
 */
export function Mirador() {
  const { x, z, width, depth, deckY } = MIRADOR_CONFIG;
  const halfW = width * 0.5;
  const halfD = depth * 0.5;
  const plankCount = 10;

  const planks = useMemo(
    () =>
      Array.from({ length: plankCount }, (_, i) => ({
        offsetZ: -halfD + ((i + 0.5) / plankCount) * depth,
        dark: i % 2 === 0,
      })),
    [depth, halfD],
  );

  const railPosts = useMemo(() => {
    const xs = [-halfW + 0.15, -halfW * 0.35, halfW * 0.35, halfW - 0.15];
    return xs;
  }, [halfW]);

  return (
    <group name="mirador" position={[x, 0, z]}>
      {/* Base de madera */}
      {planks.map((p, i) => (
        <mesh
          key={`m-plank-${i}`}
          position={[0, deckY - 0.06, p.offsetZ]}
          material={p.dark ? STRUCTURE_MATERIALS.plankLight : STRUCTURE_MATERIALS.plankDark}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, 0.12, depth / plankCount - 0.05]} />
        </mesh>
      ))}

      {/* Marco perimetral bajo la plataforma */}
      <mesh position={[0, deckY - 0.22, 0]} material={STRUCTURE_MATERIALS.post} receiveShadow>
        <boxGeometry args={[width - 0.2, 0.22, depth - 0.2]} />
      </mesh>

      {/* Pilotes robustos que anclan la plataforma en la ladera */}
      {[
        [-halfW + 0.3, -halfD + 0.3],
        [halfW - 0.3, -halfD + 0.3],
        [-halfW + 0.3, halfD - 0.3],
        [halfW - 0.3, halfD - 0.3],
      ].map(([px, pz], idx) => (
        <mesh
          key={`m-stilt-${idx}`}
          position={[px, deckY - 1.1, pz]}
          material={STRUCTURE_MATERIALS.post}
          castShadow
        >
          <cylinderGeometry args={[0.16, 0.18, 2.0, 7]} />
        </mesh>
      ))}

      {/* Barandas panorámicas (borde sur con vista al valle y borde norte) */}
      {[-1, 1].map((side) => {
        const rz = side * (halfD - 0.1);
        return (
          <group key={`m-rail-side-${side}`}>
            {railPosts.map((px, idx) => (
              <mesh
                key={`m-post-${idx}`}
                position={[px, deckY + 0.48, rz]}
                material={STRUCTURE_MATERIALS.post}
                castShadow
              >
                <boxGeometry args={[0.14, 1.0, 0.14]} />
              </mesh>
            ))}
            <mesh position={[0, deckY + 0.92, rz]} material={STRUCTURE_MATERIALS.rail} castShadow>
              <boxGeometry args={[width - 0.15, 0.1, 0.14]} />
            </mesh>
            <mesh position={[0, deckY + 0.48, rz]} material={STRUCTURE_MATERIALS.rail}>
              <boxGeometry args={[width - 0.2, 0.08, 0.09]} />
            </mesh>
          </group>
        );
      })}
      {/* Faroles cálidos en las esquinas panorámicas del mirador (hito visual desde la pradera) */}
      {[-halfW + 0.15, halfW - 0.15].map((px, idx) => (
        <group key={`m-lantern-${idx}`} position={[px, deckY + 1.08, -halfD + 0.1]}>
          <mesh material={STRUCTURE_MATERIALS.ember}>
            <octahedronGeometry args={[0.16, 0]} />
          </mesh>
          <mesh position-y={0.18} material={STRUCTURE_MATERIALS.post}>
            <coneGeometry args={[0.22, 0.16, 4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
