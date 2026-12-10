import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CloudCluster {
  x: number;
  y: number;
  z: number;
  speed: number;
  puffs: Array<{ ox: number; oy: number; oz: number; sx: number; sy: number; sz: number }>;
}

interface BirdOrbit {
  cx: number;
  cz: number;
  radius: number;
  height: number;
  angularSpeed: number;
  phase: number;
  flapSpeed: number;
  scale: number;
}

const CLOUDS: CloudCluster[] = [
  // Frente (+Z): visibles desde la cámara normal sobre las colinas y montañas
  {
    x: -18,
    y: 13.5,
    z: 52,
    speed: 0.45,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 6.2, sy: 2.2, sz: 3.4 },
      { ox: -4.1, oy: -0.35, oz: 0.4, sx: 3.9, sy: 1.6, sz: 2.6 },
      { ox: 4.2, oy: -0.25, oz: -0.2, sx: 4.1, sy: 1.7, sz: 2.5 },
    ],
  },
  {
    x: 16,
    y: 14.5,
    z: 54,
    speed: 0.36,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 6.4, sy: 2.3, sz: 3.5 },
      { ox: -4.3, oy: -0.3, oz: 0.4, sx: 4.0, sy: 1.7, sz: 2.7 },
      { ox: 4.1, oy: -0.4, oz: 0.2, sx: 3.8, sy: 1.6, sz: 2.4 },
    ],
  },
  {
    x: 0,
    y: 21.0,
    z: 62,
    speed: 0.32,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 6.0, sy: 2.1, sz: 3.2 },
      { ox: 3.8, oy: -0.3, oz: 0.3, sx: 3.7, sy: 1.5, sz: 2.4 },
    ],
  },
  // Costados y atrás (-Z, ±X) para cubrir 360° al girar la cámara
  {
    x: -50,
    y: 15.0,
    z: 10,
    speed: 0.4,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 5.6, sy: 2.0, sz: 3.1 },
      { ox: 3.5, oy: -0.3, oz: 0.4, sx: 3.5, sy: 1.5, sz: 2.3 },
    ],
  },
  {
    x: 46,
    y: 15.0,
    z: -12,
    speed: 0.44,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 5.8, sy: 2.1, sz: 3.2 },
      { ox: -3.5, oy: -0.3, oz: -0.4, sx: 3.6, sy: 1.6, sz: 2.4 },
      { ox: 3.6, oy: -0.4, oz: 0.3, sx: 3.4, sy: 1.5, sz: 2.2 },
    ],
  },
  {
    x: -18,
    y: 15.5,
    z: -54,
    speed: 0.38,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 6.0, sy: 2.2, sz: 3.3 },
      { ox: -3.8, oy: -0.4, oz: 0.2, sx: 3.7, sy: 1.6, sz: 2.5 },
    ],
  },
  {
    x: 22,
    y: 16.5,
    z: -56,
    speed: 0.34,
    puffs: [
      { ox: 0, oy: 0, oz: 0, sx: 5.6, sy: 2.1, sz: 3.1 },
      { ox: 3.5, oy: -0.3, oz: -0.2, sx: 3.4, sy: 1.5, sz: 2.3 },
    ],
  },
];

const BIRDS: BirdOrbit[] = [
  // Bandada visible al frente (+Z) sobre el puente y el bosque
  { cx: -6, cz: 26, radius: 10, height: 8.2, angularSpeed: 0.34, phase: 1.1, flapSpeed: 7.4, scale: 1.25 },
  { cx: -4, cz: 25, radius: 11.2, height: 8.8, angularSpeed: 0.34, phase: 1.4, flapSpeed: 7.8, scale: 1.15 },
  { cx: -8, cz: 27, radius: 9.0, height: 7.7, angularSpeed: 0.34, phase: 1.7, flapSpeed: 7.1, scale: 1.1 },
  // Segunda pareja hacia la derecha (+X, +Z)
  { cx: 14, cz: 28, radius: 13, height: 9.4, angularSpeed: -0.26, phase: 1.2, flapSpeed: 6.8, scale: 1.25 },
  { cx: 16, cz: 26, radius: 14.5, height: 10.0, angularSpeed: -0.26, phase: 1.55, flapSpeed: 7.2, scale: 1.1 },
  // Ave solitaria sobre el lago (-Z)
  { cx: -14, cz: -18, radius: 16, height: 9.2, angularSpeed: 0.22, phase: 3.6, flapSpeed: 6.5, scale: 1.15 },
];

const CLOUD_WRAP_LIMIT = 80;

/**
 * Decoración ligera del cielo: nubes Low Poly (1 draw call) y bandadas de aves
 * animadas (2 draw calls) usando InstancedMesh para impacto mínimo en rendimiento.
 */
export function SkyLife() {
  const cloudMeshRef = useRef<THREE.InstancedMesh>(null);
  const leftWingRef = useRef<THREE.InstancedMesh>(null);
  const rightWingRef = useRef<THREE.InstancedMesh>(null);

  const totalPuffs = useMemo(
    () => CLOUDS.reduce((sum, cloud) => sum + cloud.puffs.length, 0),
    [],
  );

  const cloudGeo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const wingGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.72, 0.07, 0.24);
    // Desplaza el pivote hacia el cuerpo del ave para que el aleteo gire desde la raíz del ala
    geo.translate(0.36, 0, 0);
    return geo;
  }, []);

  const cloudMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#ffffff',
        emissiveIntensity: 0.35,
        roughness: 0.95,
        metalness: 0,
        flatShading: true,
        fog: false,
      }),
    [],
  );

  const birdMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1f2630',
        roughness: 0.85,
        metalness: 0,
        flatShading: true,
        fog: false,
      }),
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const wingDummy = useMemo(() => new THREE.Object3D(), []);
  const birdMatrix = useMemo(() => new THREE.Matrix4(), []);
  const wingLocalMatrix = useMemo(() => new THREE.Matrix4(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    const cloudMesh = cloudMeshRef.current;
    if (cloudMesh) {
      let idx = 0;
      for (const cloud of CLOUDS) {
        const span = CLOUD_WRAP_LIMIT * 2;
        const x = ((((cloud.x + t * cloud.speed + CLOUD_WRAP_LIMIT) % span) + span) % span) - CLOUD_WRAP_LIMIT;
        for (const puff of cloud.puffs) {
          dummy.position.set(x + puff.ox, cloud.y + puff.oy, cloud.z + puff.oz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(puff.sx, puff.sy, puff.sz);
          dummy.updateMatrix();
          cloudMesh.setMatrixAt(idx++, dummy.matrix);
        }
      }
      cloudMesh.instanceMatrix.needsUpdate = true;
    }

    const leftWings = leftWingRef.current;
    const rightWings = rightWingRef.current;
    if (leftWings && rightWings) {
      for (let i = 0; i < BIRDS.length; i++) {
        const b = BIRDS[i];
        const angle = b.phase + t * b.angularSpeed;
        const x = b.cx + Math.cos(angle) * b.radius;
        const z = b.cz + Math.sin(angle) * b.radius;
        const y = b.height + Math.sin(t * 1.4 + b.phase) * 0.45;

        // Dirección tangente al círculo
        const dirSign = b.angularSpeed >= 0 ? 1 : -1;
        const heading = Math.atan2(dirSign * -Math.sin(angle), dirSign * Math.cos(angle));
        const flap = Math.sin(t * b.flapSpeed + b.phase * 3) * 0.55;

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, heading, dirSign * -0.18);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        birdMatrix.copy(dummy.matrix);

        // Ala derecha
        wingDummy.position.set(0, 0, 0);
        wingDummy.rotation.set(0, 0, flap);
        wingDummy.scale.set(1, 1, 1);
        wingDummy.updateMatrix();
        wingLocalMatrix.multiplyMatrices(birdMatrix, wingDummy.matrix);
        rightWings.setMatrixAt(i, wingLocalMatrix);

        // Ala izquierda (espejada en X)
        wingDummy.position.set(0, 0, 0);
        wingDummy.rotation.set(0, Math.PI, flap);
        wingDummy.scale.set(1, 1, 1);
        wingDummy.updateMatrix();
        wingLocalMatrix.multiplyMatrices(birdMatrix, wingDummy.matrix);
        leftWings.setMatrixAt(i, wingLocalMatrix);
      }
      leftWings.instanceMatrix.needsUpdate = true;
      rightWings.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="sky-life">
      <instancedMesh
        ref={cloudMeshRef}
        args={[cloudGeo, cloudMat, totalPuffs]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={rightWingRef}
        args={[wingGeo, birdMat, BIRDS.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={leftWingRef}
        args={[wingGeo, birdMat, BIRDS.length]}
        frustumCulled={false}
      />
    </group>
  );
}
