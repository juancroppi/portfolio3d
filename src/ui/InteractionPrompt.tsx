import { getInteractiveObjectById } from '../interactions/interactionRegistry';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInputStore } from '../state/inputStore';
import { useInteractionStore } from '../state/interactionStore';
import styles from './InteractionPrompt.module.css';

/**
 * Indicación contextual discreta cuando el personaje está cerca de un objeto interactivo.
 * En PC muestra la tecla [E] (y también permite clic); en táctil muestra un botón
 * ubicado en la zona inferior central sin tapar el joystick ni el botón de correr.
 */
export function InteractionPrompt() {
  const activeObjectId = useInteractionStore((s) => s.activeObjectId);
  const openContentId = useInteractionStore((s) => s.openContentId);
  const activateCurrent = useInteractionStore((s) => s.activateCurrent);
  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const inputMode = useInputStore((s) => s.inputMode);

  if (!activeObjectId || openContentId !== null) return null;

  const obj = getInteractiveObjectById(activeObjectId);
  if (!obj) return null;

  const isTouch = touchCapable || inputMode === 'touch';

  return (
    <div
      className={`${styles.container} ${isTouch ? styles.touchPosition : ''}`}
      role="status"
      aria-live="polite"
    >
      <button
        type="button"
        className={styles.card}
        onClick={activateCurrent}
        aria-label={`Interactuar con ${obj.name}`}
      >
        {!isTouch && <span className={styles.keycap}>E</span>}
        <span className={styles.text}>
          <strong className={styles.title}>{obj.name}</strong>
          <span className={styles.subtitle}>
            {isTouch ? 'Tocá para abrir' : obj.shortDescription}
          </span>
        </span>
        {isTouch && <span className={styles.touchBadge}>Abrir</span>}
      </button>
    </div>
  );
}
