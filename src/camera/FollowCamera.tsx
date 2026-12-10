import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Vector3 } from 'three';
import { CAMERA_CONFIG, MOVEMENT_CONFIG } from '../config/gameConfig';
import type { PlayerRuntime } from '../character/avatarRuntime';
import type { CircleObstacle } from '../controller/collision';
import { heightAt } from '../world/terrain';
import { behindDirection, clampHorizontalDistance, framingDistance } from './cameraMath';

interface FollowCameraProps {
  runtime: PlayerRuntime;
  obstacles: readonly CircleObstacle[];
  touchLayout: boolean;
}

const scratchTarget = new Vector3();

/**
 * Cámara en tercera persona con seguimiento amortiguado.
 * - Queda detrás del avatar según runtime.cameraYaw (lo calcula stepPlayer).
 * - Se acerca si hay un obstáculo entre ella y el avatar.
 * - Usa respuestas exponenciales en dt: el seguimiento no depende de la tasa de refresco.
 */
export function FollowCamera({ runtime, obstacles, touchLayout }: FollowCameraProps) {
  const focus = useRef(new Vector3());
  const desired = useRef(new Vector3());
  const initialized = useRef(false);

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(Math.max(delta, 0), MOVEMENT_CONFIG.maxStepSeconds);

    // La orientación de la cámara la calcula stepPlayer; aquí solo se coloca la cámara.
    const rig = touchLayout ? CAMERA_CONFIG.touch : CAMERA_CONFIG.desktop;
    const aspect = size.height > 0 ? size.width / size.height : 1;
    const distance = framingDistance(rig.distance, aspect, CAMERA_CONFIG.portraitDistanceBoost);

    const dir = behindDirection(runtime.cameraYaw);
    const horizontal = clampHorizontalDistance(
      runtime.x,
      runtime.z,
      dir.x,
      dir.z,
      distance,
      obstacles,
      CAMERA_CONFIG.collisionPadding,
      CAMERA_CONFIG.minDistance,
    );

    const targetX = runtime.x + dir.x * horizontal;
    const targetZ = runtime.z + dir.z * horizontal;
    // Altura base del rig ajustada suavemente según la inclinación vertical (mouse en PC).
    const pitchDelta = runtime.cameraPitch - CAMERA_CONFIG.defaultPitch;
    const pitchHeightOffset = Math.sin(pitchDelta) * horizontal;
    const targetY = Math.max(
      runtime.y + rig.height + pitchHeightOffset,
      heightAt(targetX, targetZ) + CAMERA_CONFIG.groundClearance,
    );

    // Al inclinar la cámara con el mouse, desplaza ligeramente el punto observado hacia arriba/abajo
    // para que la cruceta central apunte de forma natural hacia donde mira el usuario.
    const lookPitchOffset = -Math.sin(pitchDelta) * 2.2;
    scratchTarget.set(
      runtime.x,
      runtime.y + CAMERA_CONFIG.lookAtHeight + lookPitchOffset,
      runtime.z,
    );
    desired.current.set(targetX, targetY, targetZ);

    if (!initialized.current) {
      // Primer cuadro: colocar la cámara sin animación de entrada.
      focus.current.copy(scratchTarget);
      camera.position.copy(desired.current);
      initialized.current = true;
    } else {
      focus.current.lerp(scratchTarget, 1 - Math.exp(-CAMERA_CONFIG.focusResponse * dt));
      camera.position.lerp(desired.current, 1 - Math.exp(-CAMERA_CONFIG.positionResponse * dt));
    }

    camera.lookAt(focus.current);
  });

  return null;
}
