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
import { resolveEffectiveQuality, useSettingsStore } from '../state/settingsStore';
import { CAMERA_COLLISION_CIRCLES, COLLISION_CIRCLES } from '../world/worldLayout';
import { SceneLighting } from '../world/SceneLighting';
import { World } from '../world/World';
import { WebGLFallback } from '../ui/WebGLFallback';
import { translateNow } from '../i18n/useI18n';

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
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);

  const effectiveQuality = resolveEffectiveQuality(graphicsQuality, touchLayout);
  const shadowsEnabled = effectiveQuality !== 'low';
  const dprRange: [number, number] =
    effectiveQuality === 'high'
      ? [1, touchLayout ? 1.75 : RENDER_CONFIG.desktopMaxPixelRatio]
      : effectiveQuality === 'medium'
        ? [0.9, touchLayout ? 1.1 : 1.2]
        : [RENDER_CONFIG.minPixelRatio, 1];

  return (
    <ErrorBoundary
      fallback={<WebGLFallback reason="engine" />}
      onError={(error) => addError('render', error.message)}
    >
      <Canvas
        dpr={dprRange}
        camera={{
          fov: CAMERA_CONFIG.fov,
          near: CAMERA_CONFIG.near,
          far: CAMERA_CONFIG.far,
          position: [0, 3, -7],
        }}
        gl={{ antialias: !touchLayout, powerPreference: 'high-performance', alpha: false }}
        shadows
      >
        <PerformanceMonitor>
          <AdaptiveDpr />
        </PerformanceMonitor>

        <SceneLighting
          shadowsEnabled={shadowsEnabled}
          shadowMapSize={effectiveQuality === 'medium' ? 256 : 1024}
        />
        <World />
        <InteractionManager runtime={runtime} />

        <PlayerController runtime={runtime} obstacles={COLLISION_CIRCLES} />

        <ErrorBoundary
          fallback={<EmergencyAvatar runtime={runtime} />}
          onError={(error) => {
            setCharacterStatus('fallback');
            addError('personaje', translateNow('error.modelLoad', { message: error.message }));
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
