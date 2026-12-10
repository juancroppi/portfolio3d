import { selectClip } from '../character/animationSelector';
import type { PlayerRuntime } from '../character/avatarRuntime';
import { followCameraYaw } from '../camera/cameraMath';
import { CAMERA_CONFIG, MOVEMENT_CONFIG, WORLD_CONFIG } from '../config/gameConfig';
import type { MovementInput } from '../input/inputMapping';
import { wrapAngle } from '../shared/angle';
import { heightAt } from '../world/terrain';
import type { CircleObstacle } from './collision';
import { cameraFollowsAvatar } from './movementFrame';
import { clampDelta, stepMovement } from './movement';

export interface PlayerEnvironment {
  obstacles: readonly CircleObstacle[];
  /** Límite absoluto del movimiento en X y Z. */
  limit: number;
}

export interface CameraLookInput {
  /** Desplazamiento horizontal del mouse en píxeles desde el cuadro anterior. */
  dx: number;
  /** Desplazamiento vertical del mouse en píxeles desde el cuadro anterior. */
  dy: number;
  /** Si el usuario controla la cámara manualmente con mouse (desactiva auto-alineación). */
  manualCamera: boolean;
  /** Sensibilidad del mouse en rad/px (opcional; por defecto CAMERA_CONFIG.mouseSensitivity). */
  sensitivity?: number;
}

const NO_LOOK: CameraLookInput = { dx: 0, dy: 0, manualCamera: false };

/**
 * Avanza un cuadro todo el estado del jugador: movimiento, altura, orientación de la cámara
 * y animación. Función pura: devuelve un estado nuevo.
 *
 * Es el único escritor del estado del jugador y de la orientación de la cámara.
 * La cámara solo lee lo que aquí se calcula.
 */
export function stepPlayer(
  state: PlayerRuntime,
  input: MovementInput,
  env: PlayerEnvironment,
  rawDelta: number,
  look: CameraLookInput = NO_LOOK,
): PlayerRuntime {
  const dt = clampDelta(rawDelta, MOVEMENT_CONFIG.maxStepSeconds);

  let nextCameraYaw = state.cameraYaw;
  let nextCameraPitch = state.cameraPitch;

  if (look.dx !== 0 || look.dy !== 0) {
    const sensitivity = look.sensitivity ?? CAMERA_CONFIG.mouseSensitivity;
    nextCameraYaw = wrapAngle(nextCameraYaw - look.dx * sensitivity);
    const rawPitch = nextCameraPitch + look.dy * sensitivity;
    nextCameraPitch = Math.max(CAMERA_CONFIG.minPitch, Math.min(CAMERA_CONFIG.maxPitch, rawPitch));
  }

  // La entrada se interpreta contra la cámara actual (ya actualizada con el mouse si hubo).
  const move = stepMovement(
    state,
    input,
    { cameraYaw: nextCameraYaw, obstacles: env.obstacles, limit: env.limit },
    dt,
  );

  // Si el usuario no está en modo cámara manual por mouse, la cámara sigue al avatar salvo al retroceder.
  if (!look.manualCamera && cameraFollowsAvatar(input)) {
    nextCameraYaw = followCameraYaw(nextCameraYaw, move.yaw, dt);
  }

  return {
    ...state,
    x: move.x,
    y: heightAt(move.x, move.z) + WORLD_CONFIG.groundOffset,
    z: move.z,
    velX: move.velX,
    velZ: move.velZ,
    yaw: move.yaw,
    speed: move.speed,
    hasInput: move.hasInput,
    running: input.running,
    blocked: move.blocked,
    cameraYaw: nextCameraYaw,
    cameraPitch: nextCameraPitch,
    clip: selectClip(
      { speed: move.speed, hasInput: move.hasInput, running: input.running },
      MOVEMENT_CONFIG.movingSpeedThreshold,
    ),
  };
}
