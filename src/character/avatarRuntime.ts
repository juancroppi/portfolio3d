import type { Object3D } from 'three';
import { CAMERA_CONFIG, WORLD_CONFIG } from '../config/gameConfig';
import { heightAt } from '../world/terrain';
import type { ClipName } from './animationSelector';

/**
 * Estado vivo del jugador. Se muta cada cuadro, por eso vive fuera de Zustand:
 * guardarlo en el store dispararía renders de React a 60 Hz.
 */
export interface PlayerRuntime {
  x: number;
  y: number;
  z: number;
  /** Orientación del avatar (rad). */
  yaw: number;
  /** Orientación horizontal de la cámara (rad). La actualiza stepPlayer. */
  cameraYaw: number;
  /** Inclinación vertical de la cámara (rad). La ajusta el mouse en PC. */
  cameraPitch: number;
  velX: number;
  velZ: number;
  speed: number;
  hasInput: boolean;
  running: boolean;
  blocked: boolean;
  clip: ClipName;
}

export function createPlayerRuntime(): PlayerRuntime {
  const { x, z } = WORLD_CONFIG.spawn;
  return {
    x,
    y: heightAt(x, z) + WORLD_CONFIG.groundOffset,
    z,
    yaw: 0,
    cameraYaw: 0,
    cameraPitch: CAMERA_CONFIG.defaultPitch,
    velX: 0,
    velZ: 0,
    speed: 0,
    hasInput: false,
    running: false,
    blocked: false,
    clip: 'idle',
  };
}

/** Copia la posición y la orientación del runtime a un objeto de la escena. */
export function applyRuntimeTransform(object: Object3D, runtime: PlayerRuntime, yawOffset: number): void {
  object.position.set(runtime.x, runtime.y, runtime.z);
  object.rotation.set(0, runtime.yaw + yawOffset, 0);
}
