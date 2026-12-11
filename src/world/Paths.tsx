import { useLayoutEffect, useMemo, useRef } from 'react';
import { type InstancedMesh, Object3D } from 'three';
import { createSeededRandom } from '../shared/random';
import { PATHS } from './mapConfig';
import { STRUCTURE_MATERIALS } from './palette';
import { isInWater, isOnBridge, isOnDock, isOnMirador, terrainHeightAt } from './terrain';

interface SteppingStone {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scaleX: number;
  scaleZ: number;
}

const dummy = new Object3D();

/**
 * Pequeñas lajas de piedra planas incrustadas en el suelo a lo largo de los senderos
 * y encrucijadas. Aportan detalle táctil y guían la vista en una sola llamada de dibujo.
 */
export function Paths() {
  const ref = useRef<InstancedMesh>(null);

  const stones = useMemo<SteppingStone[]>(() => {
    const rand = createSeededRandom(9001);
    const list: SteppingStone[] = [];

    for (const path of PATHS) {
      for (let i = 0; i < path.points.length - 1; i++) {
        const a = path.points[i];
        const b = path.points[i + 1];
        const segLen = Math.hypot(b.x - a.x, b.z - a.z);
        if (segLen < 0.1) continue;
        // Normal perpendicular al segmento para ubicar las piedras en los bordes del camino
        const nx = -(b.z - a.z) / segLen;
        const nz = (b.x - a.x) / segLen;
        const edgeOffset = path.width * 0.58 + 0.35;
        const steps = Math.max(1, Math.floor(segLen / 7.5));
        for (let s = 0; s < steps; s++) {
          if (rand() < 0.35) continue;
          const t = (s + 0.3 + rand() * 0.4) / steps;
          const side = rand() < 0.5 ? 1 : -1;
          const dist = edgeOffset + rand() * 0.35;
          const x = a.x + (b.x - a.x) * t + nx * side * dist;
          const z = a.z + (b.z - a.z) * t + nz * side * dist;
          if (isInWater(x, z) || isOnBridge(x, z, 1.0) || isOnDock(x, z, 1.0) || isOnMirador(x, z, 1.0)) {
            continue;
          }
          list.push({
            x,
            y: terrainHeightAt(x, z) + 0.015,
            z,
            rotY: rand() * Math.PI * 2,
            scaleX: 0.24 + rand() * 0.18,
            scaleZ: 0.2 + rand() * 0.16,
          });
        }
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    stones.forEach((st, i) => {
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, st.rotY, 0);
      dummy.scale.set(st.scaleX, 0.06, st.scaleZ);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [stones]);

  if (stones.length === 0) return null;

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, stones.length]} receiveShadow frustumCulled={false}>
      <cylinderGeometry args={[1, 1.15, 1, 6]} />
      <primitive object={STRUCTURE_MATERIALS.stonePlinth} attach="material" />
    </instancedMesh>
  );
}
