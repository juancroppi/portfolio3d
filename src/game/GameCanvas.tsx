import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { CAMERA_CONFIG, RENDER_CONFIG } from '../config/gameConfig';
import { createPlayerRuntime } from '../character/avatarRuntime';
import { Avatar } from '../character/Avatar';
import { EmergencyAvatar } from '../character/EmergencyAvatar';
import { PlayerController } from '../controller/PlayerController';
import { FollowCamera } from '../camera/FollowCamera';
import { DiagnosticsProbe } from '../diagnostics/DiagnosticsProbe';
import { InteractionManager } from '../interactions/InteractionManager';
import { ErrorBoundary } from '../shared/ErrorBoundary';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { CAMERA_COLLISION_CIRCLES, COLLISION_CIRCLES } from '../world/worldLayout';
import { SceneLighting } from '../world/SceneLighting';
import { World } from '../world/World';
import { WebGLFallback } from '../ui/WebGLFallback';

/**
 * Escena 3D completa. Solo compone piezas: la lógica vive en controller/, camera/, etc.
 *
 * El orden de los hijos importa para useFrame: PlayerController va primero,
 * luego el avatar y la cámara leen el estado ya actualizado.
 */
export function GameCanvas() {
  const [runtime] = useState(createPlayerRuntime);
  const touchLayout = useDiagnosticsStore((s) => s.device.touchCapable);
  const addError = useDiagnosticsStore((s) => s.addError);
  const setCharacterStatus = useDiagnosticsStore((s) => s.setCharacterStatus);

  const maxPixelRatio = touchLayout ? RENDER_CONFIG.touchMaxPixelRatio : RENDER_CONFIG.desktopMaxPixelRatio;

  return (
    <ErrorBoundary
      fallback={<WebGLFallback reason="El motor 3D falló al inicializarse." />}
      onError={(error) => addError('render', error.message)}
    >
      <Canvas
        dpr={[RENDER_CONFIG.minPixelRatio, maxPixelRatio]}
        camera={{
          fov: CAMERA_CONFIG.fov,
          near: CAMERA_CONFIG.near,
          far: CAMERA_CONFIG.far,
          position: [0, 3, -7],
        }}
        gl={{ antialias: !touchLayout, powerPreference: 'high-performance', alpha: false }}
        shadows={!touchLayout}
      >
        <PerformanceMonitor>
          <AdaptiveDpr />
        </PerformanceMonitor>

        <SceneLighting shadowsEnabled={!touchLayout} />
        <World />
        <InteractionManager runtime={runtime} />

        <PlayerController runtime={runtime} obstacles={COLLISION_CIRCLES} />

        <ErrorBoundary
          fallback={<EmergencyAvatar runtime={runtime} />}
          onError={(error) => {
            setCharacterStatus('fallback');
            addError('personaje', `No se pudo cargar el modelo: ${error.message}`);
          }}
        >
          <Suspense fallback={null}>
            <Avatar runtime={runtime} />
          </Suspense>
        </ErrorBoundary>

        <FollowCamera runtime={runtime} obstacles={CAMERA_COLLISION_CIRCLES} touchLayout={touchLayout} />
        <DiagnosticsProbe runtime={runtime} />
      </Canvas>
    </ErrorBoundary>
  );
}
