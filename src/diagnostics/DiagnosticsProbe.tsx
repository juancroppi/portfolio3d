import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { translateNow } from '../i18n/useI18n';
import { RENDER_CONFIG } from '../config/gameConfig';
import type { PlayerRuntime } from '../character/avatarRuntime';
import { useDiagnosticsStore } from '../state/diagnosticsStore';

interface DiagnosticsProbeProps {
  runtime: PlayerRuntime;
}

/**
 * Recolecta métricas dentro del bucle de render.
 * Acumula en variables locales y solo escribe en el store cada `diagnosticsSampleSeconds`,
 * así el panel no provoca renders por cuadro.
 */
export function DiagnosticsProbe({ runtime }: DiagnosticsProbeProps) {
  const gl = useThree((state) => state.gl);
  const accumulator = useRef({ time: 0, frames: 0 });

  useEffect(() => {
    const context = gl.getContext() as WebGLRenderingContext;
    const debugExtension = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugExtension
      ? String(context.getParameter(debugExtension.UNMASKED_RENDERER_WEBGL))
      : 'no disponible';
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && context instanceof WebGL2RenderingContext;

    useDiagnosticsStore.getState().setRendererInfo(renderer, isWebGL2 ? 2 : 1);

    const canvas = gl.domElement;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      useDiagnosticsStore.getState().addError('webgl', translateNow('error.webglLost'));
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    return () => canvas.removeEventListener('webglcontextlost', onContextLost);
  }, [gl]);

  useFrame((state, delta) => {
    const acc = accumulator.current;
    acc.time += delta;
    acc.frames += 1;

    if (acc.time < RENDER_CONFIG.diagnosticsSampleSeconds) return;

    const store = useDiagnosticsStore.getState();
    store.updateRender({
      fps: acc.frames / acc.time,
      frameTimeMs: (acc.time / acc.frames) * 1000,
      pixelRatio: gl.getPixelRatio(),
      drawingBuffer: `${gl.domElement.width}x${gl.domElement.height}`,
      cssSize: `${state.size.width}x${state.size.height}`,
      // gl.info se reinicia en cada render; al leerlo antes del render actual, muestra el cuadro anterior.
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
    });
    store.updatePlayer({
      x: runtime.x,
      z: runtime.z,
      speed: runtime.speed,
      clip: runtime.clip,
      blocked: runtime.blocked,
    });

    acc.time = 0;
    acc.frames = 0;
  });

  return null;
}
