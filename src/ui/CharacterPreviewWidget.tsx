import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  AnimationMixer,
  Color,
  Mesh,
  MeshStandardMaterial,
  type Group,
  type Texture,
} from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getRecoloredOutfitTexture } from '../character/outfitRecolor';
import { CHARACTER_CONFIG } from '../config/gameConfig';
import { useCharacterStore } from '../state/characterStore';

/**
 * Carga una instancia independiente del personaje real (`character.glb`) para el
 * canvas de vista previa, sin compartir recursos WebGL con el mundo principal.
 */
function RealCharacterPreview() {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const groupRef = useRef<Group>(null);
  const mixerRef = useRef<AnimationMixer | null>(null);

  const capeColor = useCharacterStore((s) => s.capeColor);
  const outfitTint = useCharacterStore((s) => s.outfitTint);
  const showCape = useCharacterStore((s) => s.showCape);

  const capeMat = useMemo(
    () =>
      new MeshStandardMaterial({
        color: new Color('#3eaee6'),
        roughness: 0.85,
        metalness: 0,
        flatShading: true,
      }),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(CHARACTER_CONFIG.modelUrl, (loaded) => {
      if (cancelled) return;
      const mixer = new AnimationMixer(loaded.scene);
      const idleClip = loaded.animations.find((c) => c.name === CHARACTER_CONFIG.clipNames.idle);
      if (idleClip) {
        mixer.clipAction(idleClip).play();
      }
      mixerRef.current = mixer;
      setGltf(loaded);
    });
    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!gltf) return;
    const hidden = new Set(CHARACTER_CONFIG.hiddenMeshes);
    capeMat.color.set(capeColor);

    gltf.scene.traverse((obj) => {
      if (hidden.has(obj.name)) {
        obj.visible = false;
      } else if (obj instanceof Mesh) {
        if (obj.name === 'Rogue_Cape') {
          obj.material = capeMat;
          obj.visible = showCape;
        } else if (obj.material instanceof MeshStandardMaterial) {
          if (!obj.material.userData.__origMap && obj.material.map) {
            obj.material.userData.__origMap = obj.material.map;
          }
          const origMap = obj.material.userData.__origMap as Texture | undefined;
          if (origMap) {
            obj.material.map =
              outfitTint === 'original' ? origMap : getRecoloredOutfitTexture(origMap, outfitTint);
            obj.material.needsUpdate = true;
          }
        }
      }
    });
  }, [gltf, capeColor, outfitTint, showCape, capeMat]);

  useFrame((_, delta) => {
    mixerRef.current?.update(delta);
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.65;
    }
  });

  if (!gltf) return null;

  return (
    <group ref={groupRef} position={[0, -0.92, 0]}>
      <primitive object={gltf.scene} scale={0.82} />
    </group>
  );
}

/**
 * Miniatura 3D en vivo del personaje real para la esquina inferior izquierda del menú.
 */
export function CharacterPreviewWidget() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 0.18, 3.45], fov: 36 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 4]} intensity={1.35} color="#fff4e0" />
      <directionalLight position={[-3, 2, -2]} intensity={0.45} color="#cfe9ff" />
      <RealCharacterPreview />
    </Canvas>
  );
}
