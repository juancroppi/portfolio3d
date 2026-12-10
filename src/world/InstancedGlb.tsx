import { useGLTF } from '@react-three/drei';
import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  type BufferGeometry,
  type InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  Object3D,
} from 'three';
import { resolveNatureMaterial } from './palette';
import type { PropInstance } from './worldLayout';

interface SubMeshPart {
  geometry: BufferGeometry;
  material: Material;
  localMatrix: Matrix4;
}

interface InstancedGlbProps {
  /** Nombre del archivo GLB dentro de public/models/nature/ (sin .glb). */
  modelName: string;
  instances: readonly PropInstance[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

const dummy = new Object3D();
const finalMatrix = new Matrix4();

/**
 * Renderiza múltiples instancias de un modelo GLB usando InstancedMesh.
 *
 * Extrae las sub-mallas del GLB, reemplaza sus materiales por la paleta compartida
 * (coherencia visual + menos cambios de estado en GPU) y agrupa todas las instancias
 * en una sola llamada de dibujo por sub-malla.
 */
export function InstancedGlb({
  modelName,
  instances,
  castShadow = false,
  receiveShadow = false,
}: InstancedGlbProps) {
  const url = `${import.meta.env.BASE_URL}models/nature/${modelName}.glb`;
  const { scene } = useGLTF(url);

  const parts = useMemo<SubMeshPart[]>(() => {
    scene.updateMatrixWorld(true);
    const extracted: SubMeshPart[] = [];
    scene.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const srcMat = Array.isArray(child.material) ? child.material[0] : child.material;
      const matName = srcMat?.name ?? '';
      extracted.push({
        geometry: child.geometry,
        material: resolveNatureMaterial(matName),
        localMatrix: child.matrixWorld.clone(),
      });
    });
    return extracted;
  }, [scene]);

  if (instances.length === 0) return null;

  return (
    <group>
      {parts.map((part, index) => (
        <InstancedPart
          key={`${modelName}-${index}`}
          part={part}
          instances={instances}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </group>
  );
}

interface InstancedPartProps {
  part: SubMeshPart;
  instances: readonly PropInstance[];
  castShadow: boolean;
  receiveShadow: boolean;
}

function InstancedPart({ part, instances, castShadow, receiveShadow }: InstancedPartProps) {
  const ref = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;

    instances.forEach((inst, i) => {
      dummy.position.set(inst.x, inst.y, inst.z);
      dummy.rotation.set(0, inst.rotation, 0);
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      finalMatrix.multiplyMatrices(dummy.matrix, part.localMatrix);
      mesh.setMatrixAt(i, finalMatrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [instances, part]);

  return (
    <instancedMesh
      ref={ref}
      args={[part.geometry, part.material, instances.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    />
  );
}
