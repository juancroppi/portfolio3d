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
        const steps = Math.max(1, Math.floor(segLen / 3.4));
        for (let s = 0; s < steps; s++) {
          const t = (s + 0.35 + rand() * 0.3) / steps;
          const x = a.x + (b.x - a.x) * t + (rand() - 0.5) * 0.9;
          const z = a.z + (b.z - a.z) * t + (rand() - 0.5) * 0.9;
          if (isInWater(x, z) || isOnBridge(x, z, 0.8) || isOnDock(x, z, 0.8) || isOnMirador(x, z, 0.8)) {
            continue;
          }
          list.push({
            x,
            y: terrainHeightAt(x, z) + 0.015,
            z,
            rotY: rand() * Math.PI * 2,
            scaleX: 0.28 + rand() * 0.22,
            scaleZ: 0.22 + rand() * 0.18,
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
