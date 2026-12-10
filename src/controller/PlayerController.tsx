import { useFrame } from '@react-three/fiber';
import type { PlayerRuntime } from '../character/avatarRuntime';
import { selectMovementInput } from '../input/inputMapping';
import { consumeMouseLookDelta, useInputStore } from '../state/inputStore';
import { useSettingsStore } from '../state/settingsStore';
import { MOVEMENT_LIMIT } from '../world/worldLayout';
import type { CircleObstacle } from './collision';
import { stepPlayer } from './playerStep';

interface PlayerControllerProps {
  runtime: PlayerRuntime;
  obstacles: readonly CircleObstacle[];
}

/**
 * Lee la entrada y avanza el estado del jugador un cuadro. No renderiza nada.
 *
 * Orden: debe montarse ANTES que el avatar y la cámara en la escena.
 * R3F ejecuta los callbacks de useFrame en el orden de suscripción, así el
 * avatar y la cámara leen el estado ya actualizado de este cuadro.
 *
 * La lógica está en stepPlayer (pura y probada). Aquí solo se aplica el resultado al runtime.
 */
export function PlayerController({ runtime, obstacles }: PlayerControllerProps) {
  useFrame((_, delta) => {
    const store = useInputStore.getState();
    const input = selectMovementInput(store);
    const { dx, dy } = consumeMouseLookDelta();
    const sensitivity = useSettingsStore.getState().mouseSensitivity;
    Object.assign(
      runtime,
      stepPlayer(
        runtime,
        input,
        { obstacles, limit: MOVEMENT_LIMIT },
        delta,
        { dx, dy, manualCamera: store.manualCamera, sensitivity },
      ),
    );
  });

  return null;
}
