import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { translateNow } from '../i18n/useI18n';
import { useAnimations, useGLTF } from '@react-three/drei';
import {
  Color,
  Mesh,
  MeshStandardMaterial,
  type AnimationAction,
  type Group,
  type Texture,
} from 'three';
import { CHARACTER_CONFIG, MOVEMENT_CONFIG } from '../config/gameConfig';
import { useCharacterStore } from '../state/characterStore';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import type { ClipName } from './animationSelector';
import { applyRuntimeTransform, type PlayerRuntime } from './avatarRuntime';
import { getRecoloredOutfitTexture } from './outfitRecolor';

const LOCOMOTION: readonly ClipName[] = ['walk', 'run'];

/** Desfase de velocidad de animación: evita que los pies patinen o vayan demasiado rápido. */
function playbackRate(clip: ClipName, speed: number): number {
  if (clip === 'idle') return 1;
  const reference = clip === 'run' ? MOVEMENT_CONFIG.runSpeed : MOVEMENT_CONFIG.walkSpeed;
  return Math.min(1.5, Math.max(0.5, speed / reference));
}

/**
 * Crossfade entre dos clips. Entre walk y run sincroniza la fase para que
 * los pies no salten al cambiar.
 */
function crossFade(
  from: AnimationAction | null,
  fromClip: ClipName | null,
  to: AnimationAction,
  toClip: ClipName,
  duration: number,
): void {
  to.reset();
  if (from && fromClip && LOCOMOTION.includes(fromClip) && LOCOMOTION.includes(toClip)) {
    const fromDuration = from.getClip().duration;
    const toDuration = to.getClip().duration;
    if (fromDuration > 0) to.time = (from.time / fromDuration) * toDuration;
  }
  to.setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(duration).play();
  if (from && from !== to) from.fadeOut(duration);
}

const SKY_BLUE_CAPE_MATERIAL = new MeshStandardMaterial({
  color: new Color('#3eaee6'),
  roughness: 0.85,
  metalness: 0.0,
  flatShading: true,
});

interface AvatarProps {
  runtime: PlayerRuntime;
}

/**
 * Avatar cargado desde GLB. Usa los clips Idle / Walk / Run del modelo.
 * Si el modelo no carga, ErrorBoundary (en el padre) renderiza EmergencyAvatar.
 */
export function Avatar({ runtime }: AvatarProps) {
  const groupRef = useRef<Group>(null);
  const gltf = useGLTF(CHARACTER_CONFIG.modelUrl);
  const { actions } = useAnimations(gltf.animations, groupRef);

  const activeClipRef = useRef<ClipName | null>(null);
  const activeActionRef = useRef<AnimationAction | null>(null);
  const reportedMissingClipRef = useRef(false);

  const setCharacterStatus = useDiagnosticsStore((state) => state.setCharacterStatus);
  const addError = useDiagnosticsStore((state) => state.addError);
  const capeColor = useCharacterStore((s) => s.capeColor);
  const outfitTint = useCharacterStore((s) => s.outfitTint);
  const showCape = useCharacterStore((s) => s.showCape);

  useEffect(() => {
    const hidden = new Set(CHARACTER_CONFIG.hiddenMeshes);
    gltf.scene.traverse((obj) => {
      if (hidden.has(obj.name)) {
        obj.visible = false;
      } else if (obj instanceof Mesh) {
        if (obj.name === 'Rogue_Cape') {
          SKY_BLUE_CAPE_MATERIAL.color.set(capeColor);
          obj.material = SKY_BLUE_CAPE_MATERIAL;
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
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    setCharacterStatus('ready');
  }, [gltf.scene, setCharacterStatus, capeColor, outfitTint, showCape]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    applyRuntimeTransform(group, runtime, CHARACTER_CONFIG.yawOffset);

    if (activeClipRef.current !== runtime.clip) {
      const clipName = CHARACTER_CONFIG.clipNames[runtime.clip];
      const next = actions[clipName];

      if (!next) {
        if (!reportedMissingClipRef.current) {
          reportedMissingClipRef.current = true;
          addError('character', translateNow('error.missingAnimation', { clip: clipName }));
        }
        return;
      }

      crossFade(
        activeActionRef.current,
        activeClipRef.current,
        next,
        runtime.clip,
        CHARACTER_CONFIG.fadeDuration,
      );
      activeActionRef.current = next;
      activeClipRef.current = runtime.clip;
    }

    activeActionRef.current?.setEffectiveTimeScale(playbackRate(runtime.clip, runtime.speed));
  });

  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} scale={CHARACTER_CONFIG.scale} />
    </group>
  );
}

useGLTF.preload(CHARACTER_CONFIG.modelUrl);
