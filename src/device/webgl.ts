export interface WebGLCapability {
  supported: boolean;
  version: 1 | 2 | null;
  /** Renderer sin enmascarar, si el navegador lo permite. */
  renderer: string | null;
  /**
   * Motivo cuando no hay WebGL: `'no-context'` (se traduce en la interfaz)
   * o el mensaje de error original del navegador.
   */
  reason?: string;
}

/**
 * Comprueba si el navegador puede crear un contexto WebGL.
 * Crea un canvas temporal y libera el contexto antes de devolver el resultado.
 */
export function detectWebGL(): WebGLCapability {
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2') as WebGLRenderingContext | null;
    const gl = gl2 ?? (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return {
        supported: false,
        version: null,
        renderer: null,
        reason: 'no-context',
      };
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL))
      : null;

    gl.getExtension('WEBGL_lose_context')?.loseContext();

    return { supported: true, version: gl2 ? 2 : 1, renderer };
  } catch (error) {
    return {
      supported: false,
      version: null,
      renderer: null,
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}
