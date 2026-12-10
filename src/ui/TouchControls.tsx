import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInputStore } from '../state/inputStore';
import { TouchJoystick } from './TouchJoystick';
import { TouchRunButton } from './TouchRunButton';
import styles from './TouchControls.module.css';

/**
 * Controles táctiles. Se muestran si el dispositivo parece táctil o si el
 * usuario ya tocó la pantalla en esta sesión.
 */
export function TouchControls() {
  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const touchUsed = useInputStore((s) => s.inputMode === 'touch');

  if (!touchCapable && !touchUsed) return null;

  return (
    <div className={styles.layer}>
      <div className={styles.leftCluster}>
        <TouchJoystick />
      </div>
      <div className={styles.rightCluster}>
        <TouchRunButton />
      </div>
    </div>
  );
}
