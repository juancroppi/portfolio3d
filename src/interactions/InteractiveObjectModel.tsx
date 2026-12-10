import { Color, MeshStandardMaterial } from 'three';
import { NATURE_MATERIALS, STRUCTURE_MATERIALS } from '../world/palette';
import type { InteractiveModelType } from './interactionRegistry';

function mat(hex: string, roughness = 0.78, metalness = 0.08): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: new Color(hex),
    roughness,
    metalness,
    flatShading: true,
  });
}

const PROP_MATS = {
  metalDark: mat('#2b333d', 0.45, 0.35),
  metalLight: mat('#b9c4ce', 0.4, 0.4),
  screenGlow: new MeshStandardMaterial({
    color: new Color('#58c9f5'),
    emissive: new Color('#369ed6'),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    flatShading: true,
  }),
  bookCover: mat('#c44943', 0.82, 0.0),
  paper: mat('#f7f1e3', 0.9, 0.0),
  backpackMain: mat('#3a82c4', 0.85, 0.0),
  backpackStrap: mat('#8a5a32', 0.9, 0.0),
  chalkboard: mat('#264238', 0.9, 0.0),
  lens: mat('#1d2733', 0.25, 0.5),
  accentGold: mat('#f2c14e', 0.55, 0.2),
};

interface InteractiveObjectModelProps {
  modelType: InteractiveModelType;
}

/**
 * Modelos 3D Low Poly estilizados y reconocibles para cada categoría de objeto interactivo.
 * Comparten materiales para minimizar draw calls y mantener coherencia visual con el mundo.
 */
export function InteractiveObjectModel({ modelType }: InteractiveObjectModelProps) {
  switch (modelType) {
    case 'signpost':
      return (
        <group>
          <mesh position={[0, 0.85, 0]} material={STRUCTURE_MATERIALS.post} castShadow receiveShadow>
            <boxGeometry args={[0.16, 1.7, 0.16]} />
          </mesh>
          <mesh position={[0, 1.42, 0.08]} material={STRUCTURE_MATERIALS.plankLight} castShadow receiveShadow>
            <boxGeometry args={[1.25, 0.62, 0.1]} />
          </mesh>
          <mesh position={[0, 1.42, 0.14]} material={PROP_MATS.paper}>
            <boxGeometry args={[1.05, 0.44, 0.02]} />
          </mesh>
          <mesh position={[0, 1.76, 0.04]} material={STRUCTURE_MATERIALS.plankDark} castShadow>
            <boxGeometry args={[1.38, 0.1, 0.26]} />
          </mesh>
        </group>
      );

    case 'laptopDesk':
      return (
        <group>
          {/* Mesa rústica de madera */}
          <mesh position={[0, 0.78, 0]} material={STRUCTURE_MATERIALS.plankLight} castShadow receiveShadow>
            <boxGeometry args={[1.35, 0.1, 0.8]} />
          </mesh>
          {[
            [-0.56, -0.3],
            [0.56, -0.3],
            [-0.56, 0.3],
            [0.56, 0.3],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.38, lz]} material={STRUCTURE_MATERIALS.post} castShadow>
              <boxGeometry args={[0.1, 0.76, 0.1]} />
            </mesh>
          ))}
          {/* Computadora portátil */}
          <mesh position={[-0.08, 0.86, 0.04]} material={PROP_MATS.metalDark} castShadow>
            <boxGeometry args={[0.56, 0.04, 0.38]} />
          </mesh>
          <group position={[-0.08, 1.05, -0.14]} rotation-x={-0.25}>
            <mesh material={PROP_MATS.metalDark} castShadow>
              <boxGeometry args={[0.56, 0.38, 0.035]} />
            </mesh>
            <mesh position={[0, 0, 0.02]} material={PROP_MATS.screenGlow}>
              <boxGeometry args={[0.48, 0.3, 0.01]} />
            </mesh>
          </group>
          {/* Taza pequeña sobre la mesa */}
          <mesh position={[0.45, 0.9, 0.1]} material={PROP_MATS.bookCover} castShadow>
            <cylinderGeometry args={[0.06, 0.055, 0.12, 7]} />
          </mesh>
        </group>
      );

    case 'backpack':
      return (
        <group>
          {/* Base de madera baja */}
          <mesh position={[0, 0.08, 0]} material={NATURE_MATERIALS.woodBark} receiveShadow>
            <cylinderGeometry args={[0.52, 0.58, 0.16, 7]} />
          </mesh>
          {/* Cuerpo de la mochila */}
          <mesh position={[0, 0.56, 0]} material={PROP_MATS.backpackMain} castShadow receiveShadow>
            <boxGeometry args={[0.58, 0.72, 0.36]} />
          </mesh>
          {/* Solapa superior */}
          <mesh position={[0, 0.88, 0.03]} material={PROP_MATS.backpackStrap} castShadow>
            <boxGeometry args={[0.6, 0.16, 0.4]} />
          </mesh>
          {/* Bolsillo frontal */}
          <mesh position={[0, 0.44, 0.2]} material={PROP_MATS.backpackStrap} castShadow>
            <boxGeometry args={[0.42, 0.28, 0.1]} />
          </mesh>
          {/* Hebilla dorada */}
          <mesh position={[0, 0.78, 0.24]} material={PROP_MATS.accentGold}>
            <boxGeometry args={[0.1, 0.08, 0.04]} />
          </mesh>
        </group>
      );

    case 'bookStump':
      return (
        <group>
          {/* Tocón a modo de atril natural */}
          <mesh position={[0, 0.42, 0]} material={NATURE_MATERIALS.woodBark} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.52, 0.84, 8]} />
          </mesh>
          <mesh position={[0, 0.85, 0]} material={NATURE_MATERIALS.woodInner} receiveShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.04, 8]} />
          </mesh>
          {/* Libro abierto */}
          <group position={[0, 0.94, 0]} rotation-x={0.18}>
            <mesh position={[-0.18, 0, 0]} rotation-z={0.16} material={PROP_MATS.bookCover} castShadow>
              <boxGeometry args={[0.36, 0.04, 0.46]} />
            </mesh>
            <mesh position={[0.18, 0, 0]} rotation-z={-0.16} material={PROP_MATS.bookCover} castShadow>
              <boxGeometry args={[0.36, 0.04, 0.46]} />
            </mesh>
            <mesh position={[-0.16, 0.035, 0]} rotation-z={0.16} material={PROP_MATS.paper}>
              <boxGeometry args={[0.31, 0.04, 0.41]} />
            </mesh>
            <mesh position={[0.16, 0.035, 0]} rotation-z={-0.16} material={PROP_MATS.paper}>
              <boxGeometry args={[0.31, 0.04, 0.41]} />
            </mesh>
          </group>
        </group>
      );

    case 'dockPhone':
      return (
        <group>
          {/* Caja de madera sobre el muelle */}
          <mesh position={[0, 0.34, 0]} material={STRUCTURE_MATERIALS.plankDark} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.68, 0.68]} />
          </mesh>
          {/* Soporte inclinado + teléfono estilizado */}
          <group position={[0, 0.86, 0]} rotation-x={-0.3}>
            <mesh material={PROP_MATS.metalDark} castShadow>
              <boxGeometry args={[0.26, 0.44, 0.05]} />
            </mesh>
            <mesh position={[0, 0.01, 0.03]} material={PROP_MATS.screenGlow}>
              <boxGeometry args={[0.21, 0.35, 0.01]} />
            </mesh>
          </group>
        </group>
      );

    case 'board':
      return (
        <group>
          {/* Caballete / pizarra de arquitectura */}
          <mesh position={[-0.68, 0.88, 0]} material={STRUCTURE_MATERIALS.post} castShadow>
            <boxGeometry args={[0.12, 1.76, 0.12]} />
          </mesh>
          <mesh position={[0.68, 0.88, 0]} material={STRUCTURE_MATERIALS.post} castShadow>
            <boxGeometry args={[0.12, 1.76, 0.12]} />
          </mesh>
          {/* Marco de madera */}
          <mesh position={[0, 1.32, 0]} material={STRUCTURE_MATERIALS.plankLight} castShadow receiveShadow>
            <boxGeometry args={[1.56, 1.02, 0.1]} />
          </mesh>
          {/* Superficie de pizarra */}
          <mesh position={[0, 1.32, 0.06]} material={PROP_MATS.chalkboard}>
            <boxGeometry args={[1.38, 0.84, 0.02]} />
          </mesh>
          {/* Esquema estilizado dibujado en la pizarra */}
          <mesh position={[-0.32, 1.44, 0.08]} material={PROP_MATS.paper}>
            <boxGeometry args={[0.38, 0.16, 0.01]} />
          </mesh>
          <mesh position={[0.28, 1.24, 0.08]} material={PROP_MATS.screenGlow}>
            <boxGeometry args={[0.42, 0.2, 0.01]} />
          </mesh>
        </group>
      );

    case 'cameraTripod':
      return (
        <group>
          {/* Trípode de tres patas */}
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
            <group key={i} rotation-y={angle}>
              <mesh position={[0, 0.56, 0.18]} rotation-x={0.28} material={STRUCTURE_MATERIALS.post} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 1.2, 6]} />
              </mesh>
            </group>
          ))}
          {/* Cuerpo de la cámara fotográfica */}
          <group position={[0, 1.22, 0]}>
            <mesh material={PROP_MATS.metalDark} castShadow>
              <boxGeometry args={[0.46, 0.3, 0.28]} />
            </mesh>
            <mesh position={[0, 0.18, 0]} material={PROP_MATS.metalLight} castShadow>
              <boxGeometry args={[0.22, 0.09, 0.2]} />
            </mesh>
            {/* Lente */}
            <mesh position={[0, 0, 0.2]} rotation-x={Math.PI / 2} material={PROP_MATS.metalLight} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 0.18, 8]} />
            </mesh>
            <mesh position={[0, 0, 0.29]} rotation-x={Math.PI / 2} material={PROP_MATS.lens}>
              <cylinderGeometry args={[0.085, 0.085, 0.03, 8]} />
            </mesh>
          </group>
        </group>
      );
  }
}
