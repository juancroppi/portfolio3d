import { useEffect, useState } from 'react';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInteractionStore } from '../state/interactionStore';
import styles from './ControlsHint.module.css';

/** Ayuda de controles para PC + aviso intermitente de cámara con mouse. Se oculta en táctiles. */
export function ControlsHint() {
  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const modalOpen = useInteractionStore((s) => s.openContentId !== null);
  const [pointerLocked, setPointerLocked] = useState(
    () => typeof document !== 'undefined' && Boolean(document.pointerLockElement),
  );

  useEffect(() => {
    if (touchCapable) return;
    const onLockChange = () => {
      setPointerLocked(Boolean(document.pointerLockElement));
    };
    document.addEventListener('pointerlockchange', onLockChange);
    return () => document.removeEventListener('pointerlockchange', onLockChange);
  }, [touchCapable]);

  if (touchCapable) return null;

  return (
    <>
      {!modalOpen && (
        <p className={styles.mouseNotice} role="status" aria-live="polite">
          {pointerLocked
            ? 'Presioná ESC para liberar el cursor'
            : 'Clic para controlar la cámara con el mouse'}
        </p>
      )}
      <p className={styles.hint}>
        <strong>WASD</strong> / flechas: mover · <strong>Shift</strong>: correr ·{' '}
        <strong>E</strong>: interactuar
      </p>
    </>
  );
}
