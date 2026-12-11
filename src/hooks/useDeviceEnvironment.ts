import { useEffect } from 'react';
import { readOrientation } from '../device/deviceInfo';
import { translateNow } from '../i18n/useI18n';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInputStore } from '../state/inputStore';

/**
 * Escucha cambios de orientación y errores globales.
 * Al rotar la pantalla suelta joystick y botón de correr, para no dejar un movimiento "atascado".
 */
export function useDeviceEnvironment(): void {
  useEffect(() => {
    const onOrientationMaybeChanged = () => {
      const next = readOrientation();
      const diagnostics = useDiagnosticsStore.getState();
      if (next !== diagnostics.orientation) {
        diagnostics.setOrientation(next);
        useInputStore.getState().releaseTouchInput();
      }
    };

    const onWindowError = (event: ErrorEvent) => {
      useDiagnosticsStore.getState().addError('window', event.message || translateNow('error.unknown'));
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason instanceof Error ? event.reason.message : String(event.reason);
      useDiagnosticsStore.getState().addError('promesa', reason);
    };

    window.addEventListener('resize', onOrientationMaybeChanged);
    window.addEventListener('orientationchange', onOrientationMaybeChanged);
    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    screen.orientation?.addEventListener('change', onOrientationMaybeChanged);

    return () => {
      window.removeEventListener('resize', onOrientationMaybeChanged);
      window.removeEventListener('orientationchange', onOrientationMaybeChanged);
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
      screen.orientation?.removeEventListener('change', onOrientationMaybeChanged);
    };
  }, []);
}
