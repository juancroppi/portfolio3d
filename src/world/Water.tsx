import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BufferAttribute,
  Color,
  type Group,
  type InstancedMesh,
  Object3D,
  PlaneGeometry,
} from 'three';
import { WORLD_CONFIG } from '../config/gameConfig';
import { createSeededRandom } from '../shared/random';
import { NATURE_MATERIALS } from './palette';
import { isInWater, isOnBridge, isOnDock, terrainHeightAt } from './terrain';

const SHALLOW_WATER = new Color('#5cd1d6');
const DEEP_WATER = new Color('#2488a8');
const dummy = new Object3D();

/**
 * Superficie de agua estilizada del lago y del arroyo, más nenúfares flotantes
 * (instanciados) que refuerzan la identidad acuática del lago sin costo alto en GPU.
 */
export function Water() {
  const surfaceRef = useRef<Group>(null);
  const padsRef = useRef<InstancedMesh>(null);
  const bloomsRef = useRef<InstancedMesh>(null);

  const geometry = useMemo(() => {
    // Cubre todo el área del lago y del arroyo (x: 10..44, z: -36..22).
    const width = 34;
    const depth = 58;
    const centerX = 27;
    const centerZ = -7;

    const plane = new PlaneGeometry(width, depth, 26, 40);
    plane.rotateX(-Math.PI / 2);
    plane.translate(centerX, 0, centerZ);

    const geom = plane.toNonIndexed();
    plane.dispose();
    geom.computeVertexNormals();

    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const rand = createSeededRandom(777);
    const color = new Color();

    for (let v = 0; v < pos.count; v += 3) {
      const cx = (pos.getX(v) + pos.getX(v + 1) + pos.getX(v + 2)) / 3;
      const cz = (pos.getZ(v) + pos.getZ(v + 1) + pos.getZ(v + 2)) / 3;
      const bedY = terrainHeightAt(cx, cz);
      const waterDepth = Math.max(0, WORLD_CONFIG.waterLevel - bedY);
      const t = Math.min(1, waterDepth / 1.15);

      color.copy(SHALLOW_WATER).lerp(DEEP_WATER, t);
      color.offsetHSL(0, 0, (rand() - 0.5) * 0.025);

      for (let c = 0; c < 3; c++) {
        const idx = (v + c) * 3;
        colors[idx] = color.r;
        colors[idx + 1] = color.g;
        colors[idx + 2] = color.b;
      }
    }

    geom.setAttribute('color', new BufferAttribute(colors, 3));
    return geom;
  }, []);

  // Nenúfares distribuidos en zonas tranquilas del lago (fuera del muelle y puente).
  const lilies = useMemo(() => {
    const rand = createSeededRandom(4402);
    const items: Array<{ x: number; z: number; scale: number; rot: number; hasBloom: boolean }> = [];
    let attempts = 0;
    while (items.length < 22 && attempts < 300) {
      attempts++;
      const x = 16 + rand() * 22;
      const z = -30 + rand() * 20;
      if (!isInWater(x, z)) continue;
      if (isOnDock(x, z, 1.4) || isOnBridge(x, z, 1.4)) continue;
      if (terrainHeightAt(x, z) > WORLD_CONFIG.waterLevel - 0.25) continue;
      items.push({
        x,
        z,
        scale: 0.36 + rand() * 0.26,
        rot: rand() * Math.PI * 2,
        hasBloom: rand() > 0.45,
      });
    }
    return items;
  }, []);

  const bloomLilies = useMemo(() => lilies.filter((l) => l.hasBloom), [lilies]);

  useLayoutEffect(() => {
    const pads = padsRef.current;
    if (pads) {
      lilies.forEach((l, i) => {
        dummy.position.set(l.x, 0.03, l.z);
        dummy.rotation.set(0, l.rot, 0);
        dummy.scale.set(l.scale, 1, l.scale);
        dummy.updateMatrix();
        pads.setMatrixAt(i, dummy.matrix);
      });
      pads.instanceMatrix.needsUpdate = true;
    }

    const blooms = bloomsRef.current;
    if (blooms) {
      bloomLilies.forEach((l, i) => {
        dummy.position.set(l.x, 0.09, l.z);
        dummy.rotation.set(0, l.rot, 0);
        dummy.scale.setScalar(l.scale * 0.42);
        dummy.updateMatrix();
        blooms.setMatrixAt(i, dummy.matrix);
      });
      blooms.instanceMatrix.needsUpdate = true;
    }
  }, [lilies, bloomLilies]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Vaivén vertical mínimo y muy liviano (solo modifica position.y de 1 grupo).
  useFrame(({ clock }) => {
    if (!surfaceRef.current) return;
    surfaceRef.current.position.y = WORLD_CONFIG.waterLevel + Math.sin(clock.elapsedTime * 1.1) * 0.025;
  });

  return (
    <group ref={surfaceRef} position-y={WORLD_CONFIG.waterLevel}>
      <mesh geometry={geometry} renderOrder={2} receiveShadow>
        <meshStandardMaterial
          vertexColors
          transparent
          opacity={0.58}
          depthWrite={false}
          roughness={0.22}
          metalness={0.06}
          flatShading
        />
      </mesh>

      {/* Hojas de nenúfar flotantes (1 draw call) */}
      <instancedMesh ref={padsRef} args={[undefined, undefined, lilies.length]} frustumCulled={false}>
        <cylinderGeometry args={[1, 1, 0.04, 7, 1, false, 0.3, Math.PI * 1.82]} />
        <primitive object={NATURE_MATERIALS.leafsGreen} attach="material" />
      </instancedMesh>

      {/* Flores de loto sobre algunos nenúfares (1 draw call) */}
      {bloomLilies.length > 0 && (
        <instancedMesh ref={bloomsRef} args={[undefined, undefined, bloomLilies.length]} frustumCulled={false}>
          <dodecahedronGeometry args={[0.55, 0]} />
          <primitive object={NATURE_MATERIALS.colorRed} attach="material" />
        </instancedMesh>
      )}
    </group>
  );
}
