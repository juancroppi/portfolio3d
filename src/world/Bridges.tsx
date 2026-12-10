import { useMemo } from 'react';
import { BRIDGE_CONFIG, DOCK_CONFIG } from './mapConfig';
import { STRUCTURE_MATERIALS } from './palette';
import { bridgeDeckYAtLocalU } from './terrain';

/**
 * Puente de madera arqueado sobre el arroyo + muelle de madera en la orilla del lago.
 *
 * Ambos comparten los materiales de madera de `palette.ts` y coinciden exactamente con
 * las dimensiones usadas en `terrain.ts` y `worldLayout.ts` para caminabilidad y barandas.
 */
export function Bridges() {
  return (
    <group name="bridges-and-dock">
      <StreamBridge />
      <LakeDock />
    </group>
  );
}

function StreamBridge() {
  const { x, z, rotationY, length, width } = BRIDGE_CONFIG;
  const plankCount = 13;

  const planks = useMemo(() => {
    const items: Array<{ u: number; y: number; dark: boolean }> = [];
    for (let i = 0; i < plankCount; i++) {
      const t = (i + 0.5) / plankCount - 0.5;
      const u = t * length;
      items.push({ u, y: bridgeDeckYAtLocalU(u), dark: i % 2 === 0 });
    }
    return items;
  }, [length]);

  const postPositions = useMemo(() => {
    const list: Array<{ u: number; y: number }> = [];
    const halfL = length * 0.5 - 0.3;
    for (let i = 0; i < 4; i++) {
      const u = -halfL + (i / 3) * (halfL * 2);
      list.push({ u, y: bridgeDeckYAtLocalU(u) });
    }
    return list;
  }, [length]);

  const halfW = width * 0.5;

  return (
    <group position={[x, 0, z]} rotation-y={rotationY}>
      {/* Tablones del tablero siguiendo el arco suave */}
      {planks.map((p, i) => (
        <mesh
          key={`b-plank-${i}`}
          position={[p.u, p.y - 0.05, 0]}
          material={p.dark ? STRUCTURE_MATERIALS.plankLight : STRUCTURE_MATERIALS.plankDark}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[length / plankCount - 0.06, 0.12, width]} />
        </mesh>
      ))}

      {/* Largueros laterales bajo el tablero */}
      {[-halfW + 0.25, halfW - 0.25].map((v, idx) => (
        <mesh
          key={`b-beam-${idx}`}
          position={[0, BRIDGE_CONFIG.deckY * 0.55 - 0.14, v]}
          material={STRUCTURE_MATERIALS.post}
          castShadow
        >
          <boxGeometry args={[length + 0.2, 0.18, 0.18]} />
        </mesh>
      ))}

      {/* Postes y pasamanos de ambos lados */}
      {[-1, 1].map((side) => {
        const v = side * (halfW + 0.04);
        return (
          <group key={`b-side-${side}`}>
            {postPositions.map((p, idx) => (
              <mesh
                key={`b-post-${idx}`}
                position={[p.u, p.y + 0.42, v]}
                material={STRUCTURE_MATERIALS.post}
                castShadow
              >
                <boxGeometry args={[0.14, 1.05, 0.14]} />
              </mesh>
            ))}
            {/* Pasamanos superior */}
            <mesh
              position={[0, BRIDGE_CONFIG.deckY + 0.72, v]}
              material={STRUCTURE_MATERIALS.rail}
              castShadow
            >
              <boxGeometry args={[length - 0.4, 0.1, 0.12]} />
            </mesh>
            {/* Travesaño medio */}
            <mesh
              position={[0, BRIDGE_CONFIG.deckY + 0.36, v]}
              material={STRUCTURE_MATERIALS.rail}
            >
              <boxGeometry args={[length - 0.4, 0.07, 0.08]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function LakeDock() {
  const { x, z, length, width, deckY } = DOCK_CONFIG;
  const plankCount = 15;
  const halfL = length * 0.5;
  const halfW = width * 0.5;

  const planks = useMemo(
    () =>
      Array.from({ length: plankCount }, (_, i) => ({
        offsetX: -halfL + ((i + 0.5) / plankCount) * length,
        dark: i % 2 === 0,
      })),
    [halfL, length],
  );

  const pilings = useMemo(() => {
    const xs = [-halfL + 1.1, -0.8, 1.3, halfL - 0.25];
    const zs = [-halfW + 0.15, halfW - 0.15];
    return xs.flatMap((px) => zs.map((pz) => ({ px, pz })));
  }, [halfL, halfW]);

  return (
    <group position={[x, 0, z]}>
      {/* Tablones del muelle */}
      {planks.map((p, i) => (
        <mesh
          key={`d-plank-${i}`}
          position={[p.offsetX, deckY - 0.05, 0]}
          material={p.dark ? STRUCTURE_MATERIALS.plankLight : STRUCTURE_MATERIALS.plankDark}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[length / plankCount - 0.05, 0.11, width]} />
        </mesh>
      ))}

      {/* Vigas longitudinales */}
      {[-halfW + 0.28, halfW - 0.28].map((vz, idx) => (
        <mesh
          key={`d-beam-${idx}`}
          position={[0, deckY - 0.16, vz]}
          material={STRUCTURE_MATERIALS.post}
        >
          <boxGeometry args={[length, 0.14, 0.16]} />
        </mesh>
      ))}

      {/* Pilotes hundidos en el lecho del lago que sobresalen como bolardos */}
      {pilings.map((p, idx) => (
        <mesh
          key={`d-pile-${idx}`}
          position={[p.px, deckY - 0.55, p.pz]}
          material={STRUCTURE_MATERIALS.post}
          castShadow
        >
          <cylinderGeometry args={[0.11, 0.12, 2.2, 7]} />
        </mesh>
      ))}

      {/* Baranda baja en los laterales y al fondo del muelle */}
      {[-1, 1].map((side) => (
        <mesh
          key={`d-rail-${side}`}
          position={[0.45, deckY + 0.42, side * (halfW - 0.08)]}
          material={STRUCTURE_MATERIALS.rail}
          castShadow
        >
          <boxGeometry args={[length - 1.1, 0.09, 0.1]} />
        </mesh>
      ))}
      <mesh
        position={[halfL - 0.12, deckY + 0.42, 0]}
        material={STRUCTURE_MATERIALS.rail}
        castShadow
      >
        <boxGeometry args={[0.1, 0.09, width - 0.1]} />
      </mesh>
    </group>
  );
}
